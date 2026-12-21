import Cocoa
let svg = try String(contentsOfFile:"dist/shrine/art/crown.svg",encoding:.utf8).replacingOccurrences(of:"width=\"256\" height=\"256\"",with:"width=\"1024\" height=\"1024\"",options:[],range:nil)
let art = NSImage(data:Data(svg.replacingOccurrences(of:"<rect width=\"1024\" height=\"1024\"",with:"<rect width=\"256\" height=\"256\"").utf8))!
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
