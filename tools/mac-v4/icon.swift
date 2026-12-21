import Cocoa
let star = try String(contentsOfFile:"dist/v4/ui/star.svg",encoding:.utf8)
let emblem = star[star.range(of:"<defs>")!.lowerBound..<star.range(of:"</svg>")!.lowerBound]
let svg = """
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 80 80">
<defs><radialGradient id="sky"><stop stop-color="#51336a"/><stop offset="1" stop-color="#11142b"/></radialGradient></defs>
<rect width="80" height="80" rx="17" fill="url(#sky)"/>
<rect x="2" y="2" width="76" height="76" rx="15" fill="none" stroke="#d9ae61" stroke-width=".8"/>
<g transform="translate(5 5) scale(1.09375)">
\(emblem.replacingOccurrences(of:"use href",with:"use xlink:href"))
</g></svg>
"""
let art = NSImage(data:Data(svg.utf8))!
for size in [16,32,128,256,512] {
    for scale in [1,2] {
        let n = size*scale
        let bitmap = NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:n,pixelsHigh:n,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep:bitmap)
        let pad = CGFloat(n)*0.09
        art.draw(in:NSMakeRect(pad,pad,CGFloat(n)-2*pad,CGFloat(n)-2*pad))
        NSGraphicsContext.restoreGraphicsState()
        let filename = "icon_\(size)x\(size)" + (scale == 2 ? "@2x" : "") + ".png"
        try bitmap.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:CommandLine.arguments[1]+"/"+filename))
    }
}
