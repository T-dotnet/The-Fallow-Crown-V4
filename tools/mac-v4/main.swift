import Cocoa
import WebKit
import Network
import UniformTypeIdentifiers

let title = "The Fallow Crown V4"
let test = CommandLine.arguments.contains("--smoke")
let port: UInt16 = test ? 18084 : 18083
let origin = "http://127.0.0.1:\(port)"
let root = Bundle.main.resourceURL!.appendingPathComponent("dist").resolvingSymlinksInPath()
let queue = DispatchQueue(label: "game.assets", attributes: .concurrent)

func serve(_ connection: NWConnection, _ previous: Data = Data()) {
    connection.receive(minimumIncompleteLength: 1, maximumLength: 16384) { bytes, _, done, error in
        guard let bytes, error == nil, previous.count + bytes.count <= 32768 else { connection.cancel(); return }
        let input = previous + bytes
        guard let end = input.range(of: Data("\r\n\r\n".utf8)) else {
            if done { connection.cancel() } else { serve(connection, input) }
            return
        }
        let lines = String(decoding: input[..<end.lowerBound], as: UTF8.self).components(separatedBy:"\r\n")
        let request = lines[0].split(separator:" ")
        func reply(_ status:String, _ data:Data = Data(), _ mime:String = "text/plain", _ extra:String = "") {
            if test && status.hasPrefix("4") { print(status,lines[0]) }
            let header = "HTTP/1.1 \(status)\r\nContent-Type: \(mime)\r\nContent-Length: \(data.count)\r\nAccept-Ranges: bytes\r\nCache-Control: no-cache\r\nConnection: close\r\n\(extra)\r\n"
            var packet = Data(header.utf8)
            if request.first != "HEAD" { packet.append(data) }
            connection.send(content:packet, contentContext:.finalMessage, isComplete:true, completion:.contentProcessed { error in if let error, test {print(error,lines[0])} })
        }
        guard request.count == 3, ["GET","HEAD"].contains(String(request[0])),
              lines.contains(where: {$0.lowercased() == "host: 127.0.0.1:\(port)"}),
              let path = String(request[1]).components(separatedBy:"?")[0].removingPercentEncoding,
              !path.contains("\0"), !path.split(separator:"/").contains("..") else {reply("400 Bad Request");return}
        var url = root.appendingPathComponent(path)
        if url.hasDirectoryPath || (try? url.resourceValues(forKeys:[.isDirectoryKey]).isDirectory) == true {
            url.appendPathComponent("index.html")
        } else if url.pathExtension.isEmpty { url.appendPathExtension("html") }
        guard url.resolvingSymlinksInPath().path.hasPrefix(root.path + "/"),
              let data = try? Data(contentsOf:url, options:.mappedIfSafe) else {reply("404 Not Found");return}
        let ext = url.pathExtension
        let mime = ["js":"text/javascript","mjs":"text/javascript","woff2":"font/woff2","vtt":"text/vtt","webp":"image/webp","css":"text/css","svg":"image/svg+xml"][ext] ?? UTType(filenameExtension:ext)?.preferredMIMEType ?? "application/octet-stream"
        if let range = lines.first(where:{$0.lowercased().hasPrefix("range: bytes=")}) {
            let parts = range.dropFirst(13).split(separator:"-",omittingEmptySubsequences:false)
            guard parts.count == 2, let start = Int(parts[0]), start >= 0, start < data.count else {reply("416 Range Not Satisfiable");return}
            let last = min(Int(parts[1]) ?? data.count-1,data.count-1)
            guard last >= start else {reply("416 Range Not Satisfiable");return}
            reply("206 Partial Content",data.subdata(in:start..<(last+1)),mime,"Content-Range: bytes \(start)-\(last)/\(data.count)\r\n")
        } else { reply("200 OK", data, mime) }
    }
}

class Game: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    var window:NSWindow!
    var view:WKWebView!
    var listener:NWListener!
    func applicationDidFinishLaunching(_ note:Notification) {
        let menu = NSMenu()
        let appMenu = NSMenu()
        menu.addItem(withTitle:title, action:nil,keyEquivalent:"").submenu = appMenu
        appMenu.addItem(withTitle:"Hide "+title,action:#selector(NSApplication.hide(_:)),keyEquivalent:"h")
        appMenu.addItem(withTitle:"Quit "+title,action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let game = NSMenu()
        menu.addItem(withTitle:"Game",action:nil,keyEquivalent:"").submenu = game
        game.addItem(withTitle:"Main Menu",action:#selector(home),keyEquivalent:"1").target = self
        game.addItem(withTitle:"Back",action:#selector(back),keyEquivalent:"[").target = self
        game.addItem(withTitle:"Reload",action:#selector(reload),keyEquivalent:"r").target = self
        game.addItem(withTitle:"Enter Full Screen",action:#selector(NSWindow.toggleFullScreen(_:)),keyEquivalent:"f").keyEquivalentModifierMask = [.control,.command]
        game.addItem(withTitle:"Close Window",action:#selector(NSWindow.performClose(_:)),keyEquivalent:"w")
        NSApp.mainMenu = menu
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.isElementFullscreenEnabled = true
        if test {
            config.websiteDataStore = .nonPersistent()
            config.userContentController.addUserScript(WKUserScript(source:"window.issues=[];console.error=(...args)=>issues.push(args.map(e=>String(e)+' '+e?.stack).join(' '));addEventListener('error',e=>issues.push(e.message||e.target.src),true)",injectionTime:.atDocumentStart,forMainFrameOnly:true))
        }
        let size = NSScreen.main!.visibleFrame.size
        view = WKWebView(frame:NSMakeRect(0,0,min(1360,size.width-40),min(850,size.height-60)),configuration:config)
        view.navigationDelegate = self
        view.underPageBackgroundColor = NSColor(red:0.04,green:0.09,blue:0.13,alpha:1)
        window = NSWindow(contentRect:view.frame,styleMask:[.titled,.closable,.resizable,.miniaturizable],backing:.buffered,defer:false)
        window.title = title
        window.isReleasedWhenClosed = false
        window.contentView = view
        window.minSize = NSMakeSize(640,440)
        window.center()
        if !test { window.setFrameAutosaveName("GameWindow") }
        window.collectionBehavior.insert(.fullScreenPrimary)
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
        DispatchQueue.main.async { [self] in
            if !window.styleMask.contains(.fullScreen) {
                window.toggleFullScreen(nil)
            }
        }
        let params = NWParameters.tcp
        params.requiredLocalEndpoint = .hostPort(host:"127.0.0.1",port:NWEndpoint.Port(rawValue:port)!)
        params.allowLocalEndpointReuse = true
        do { listener = try NWListener(using:params) } catch { fail(error);return }
        listener.newConnectionHandler = { c in
            c.start(queue:queue)
            serve(c)
            queue.asyncAfter(deadline:.now()+30) { [weak c] in c?.cancel() }
        }
        listener.stateUpdateHandler = { state in
            DispatchQueue.main.async {
                switch state {
                case .ready: self.home()
                case .failed(let error): self.fail(error)
                default: break
                }
            }
        }
        listener.start(queue:queue)
        if test { DispatchQueue.main.asyncAfter(deadline:.now()+50) { exit(2) } }
    }
    func fail(_ error:Error) {
        if test { print(error);exit(1) }
        NSAlert(error:error).runModal()
        NSApp.terminate(nil)
    }
    @objc func home() { view.load(URLRequest(url:URL(string:origin+"/v4/")!)) }
    @objc func back() { view.goBack() }
    @objc func reload() { view.reload() }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool {true}
    func webView(_ webView:WKWebView, decidePolicyFor action:WKNavigationAction, decisionHandler:@escaping(WKNavigationActionPolicy)->Void) {
        decisionHandler(action.request.url?.absoluteString.hasPrefix(origin+"/") == true ? .allow : .cancel)
    }
    func webViewWebContentProcessDidTerminate(_ webView:WKWebView) {webView.reload()}
    func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!) {
        guard test else {return}
        let menu = webView.url?.path == "/v4" || webView.url?.path == "/v4/"
        DispatchQueue.main.asyncAfter(deadline:.now()+(menu ? 2 : 10)) {
            webView.evaluateJavaScript("JSON.stringify(issues).slice(0,1000)+document.documentElement.dataset.illumination+' '+document.body.innerText.slice(0,450)+' canvas='+document.querySelectorAll('canvas').length") { result,error in
                let text = result as? String ?? String(describing:error)
                print(text)
                if menu && text.localizedCaseInsensitiveContains("New game") {
                    webView.load(URLRequest(url:URL(string:origin+"/v4/first/?journey=1")!))
                } else {exit(text.contains("Round 1") && !text.contains("canvas=0") ? 0 : 1)}
            }
        }
    }
}
let app = NSApplication.shared
let delegate = Game()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
