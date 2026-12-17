import AppKit
import Metal
@testable import Thrush
@testable import ThrushCore

@main struct AtlasProof {
    @MainActor static func main() async throws {
        for file in try FileManager.default.contentsOfDirectory(atPath: "dist") where file.hasSuffix(".ttf") {
            precondition(CTFontManagerRegisterFontsForURL(URL(fileURLWithPath: "dist/"+file) as CFURL,.process,nil))
        }
        guard let device=MTLCreateSystemDefaultDevice() else {fatalError("Need a Metal device")}
        print("Metal",device.name)
        let pipeline=try await ShaderPipelines.shared.pipeline(for: device)
        let esc="\u{1b}["
        let ascii=String((33...126).map {Character(Unicode.Scalar($0)!)})
        let corpus=["0","1","3","1;3"].map {esc+$0+"m"+ascii+esc+"0m"}.joined(separator:"\r\n")
        let editor=[
            "\(esc)30;46;1m NORMAL \(esc)0;36m\u{e0b0}\(esc)0m   Review.swift   ⑂ main",
            "",
            "  7 │ \(esc)3m// Compare what actually shipped.\(esc)0m",
            "  8 │ \(esc)36;1mfunc\(esc)0m matches(_ id: String) -> Bool {",
            "  9 │     \(esc)36mlet\(esc)0m ref = \(esc)33m\"O1l-01I\"\(esc)0m",
            " 10 │     \(esc)36;1mreturn\(esc)0m id == \(esc)1;4mref\(esc)0m",
            " 11 │ }",
            "",
            "  │ l1I|i │ 0Oo  │ []{} │ _-−+ │ != == =>",
            "  │ café  │ cafe\u{301} │ 雪   │ 🪽   │ \(esc)1mBold\(esc)0;3m Italic\(esc)1m Both\(esc)0m",
            "",
            "  Review.swift  \(esc)7m10:18\(esc)0m   UTF-8    LF    Swift"
        ].joined(separator:"\r\n")
        for example in [false,true] {
            for scale in [1.0,2.0] {
                for (family,size) in [(nil as String?,13.0),("Shearwater Mono",13.0),(nil,12.0),("Shearwater Micro",12.0)] {
                    let m=GridMetrics(scale:scale,fontFamily:family,pointSize:size)
                    let renderer=try MetalRenderer(device:device,pipeline:pipeline)
                    let grid=Terminal.Size(columns:example ? 58:94,rows:example ? 13:4)
                    var term=Terminal(size:grid)
                    _=term.write((esc+"?25l"+(example ? editor : corpus)).utf8)
                    let snap=term.snapshot()
                    var rows=RowBuilder()
                    let (width,height)=m.canvas(for:grid)
                    let desc=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.bgra8Unorm,width:width,height:height,mipmapped:false)
                    desc.usage = .renderTarget
                    desc.storageMode = .shared
                    let texture=device.makeTexture(descriptor:desc)!
                    let pass=MTLRenderPassDescriptor()
                    let a=pass.colorAttachments[0]!
                    a.texture=texture
                    a.loadAction = .clear
                    a.clearColor=MTLClearColor(red:0.06,green:0.11,blue:0.16,alpha:1)
                    a.storeAction = .store
                    var first:[UInt8]=[]
                    for iteration in 0...1 {
                        let frame=rows.frame(snap.rows,of:snap,cursorRow:snap.cursorRow,width:width,height:height,metrics:m,theme:.dark,showsCursor:false)
                        let (cmd,uploads)=try renderer.encode(frame,keys:rows.key,metrics:m,fontFamily:family,pass:pass)
                        cmd.commit()
                        await cmd.completed()
                        precondition(cmd.status == .completed)
                        var pixels=[UInt8](repeating:0,count:width*height*4)
                        texture.getBytes(&pixels,bytesPerRow:width*4,from:MTLRegionMake2D(0,0,width,height),mipmapLevel:0)
                        if iteration==0 {
                            first=pixels
                            let dims=frame.glyphs.map{rows.key($0).width(in:m)}
                            let bytes=dims.reduce(0,+)*4*m.rowHeightPixels
                            let staging=dims.map{($0*4+255)/256*256}.reduce(0,+)*m.rowHeightPixels
                            print(example ? "editor":"ascii",family ?? "System",Int(size),Int(scale),m.advancePixels,m.baselinePixels,uploads,bytes,staging)
                            if !example {precondition(uploads==376)}
                            if example {
                                let provider=CGDataProvider(data:Data(pixels) as CFData)!
                                let bitmap=CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
                                let im=CGImage(width:width,height:height,bitsPerComponent:8,bitsPerPixel:32,bytesPerRow:width*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGBitmapInfo(rawValue:bitmap),provider:provider,decode:nil,shouldInterpolate:false,intent:.defaultIntent)!
                                let data=NSBitmapImageRep(cgImage:im).representation(using:.png,properties:[:])!
                                try data.write(to:URL(fileURLWithPath:"build/\(family ?? "System")-\(Int(size))-\(Int(scale))x.png"))
                            }
                        } else {precondition(uploads==0 && first==pixels)}
                    }
                }
            }
        }
    }
}
