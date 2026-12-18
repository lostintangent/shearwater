import AppKit
import CoreText

let styles = ["Regular", "Bold", "Italic", "BoldItalic"]
for post in ["ShearwaterMicro","ShearwaterMono"] {
    for style in styles {
        let path = "dist/\(post)-\(style).ttf"
        var error: Unmanaged<CFError>?
        if !CTFontManagerRegisterFontsForURL(URL(fileURLWithPath: path) as CFURL, .process, &error) {
            fatalError("\(String(describing: error?.takeRetainedValue()))")
        }
    }
}
for micro in [false,true] {
    let family = micro ? "Shearwater Micro" : "Shearwater Mono"
    let post=family.replacingOccurrences(of:" ",with:"")
    let pointSize:CGFloat=micro ? 12:13
    let cell:CGFloat=micro ? 7:8
    let desc = CTFontDescriptorCreateWithAttributes([kCTFontFamilyNameAttribute:family] as CFDictionary)
    func face(_ size: CGFloat, _ index: Int) -> CTFont {
        var f = CTFontCreateWithFontDescriptor(desc, size, nil)
        if index & 1 == 1 { f = CTFontCreateCopyWithSymbolicTraits(f, 0, nil, .traitBold, .traitBold)! }
        if index & 2 == 2 { f = CTFontCreateCopyWithSymbolicTraits(f, 0, nil, .traitItalic, .traitItalic)! }
        return f
    }
    let list = NSFontManager.shared.availableFontFamilies
    precondition(list.contains(family))
    for index in styles.indices {
        let f=face(pointSize,index)
        let traits=CTFontGetSymbolicTraits(f)
        print(CTFontCopyPostScriptName(f),traits.contains(.traitMonoSpace), CTFontGetAscent(f),CTFontGetDescent(f),CTFontGetXHeight(f),CTFontGetUnderlinePosition(f),CTFontGetUnderlineThickness(f))
        precondition(CTFontCopyPostScriptName(f) as String == post+"-"+styles[index])
        precondition(traits.contains(.traitMonoSpace))
        for size in [6, 11, 12, 13, 14, 16, 24, 96] {
            let font=face(CGFloat(size),index)
            var text=Array("abcdefghijklmnopqrstuvwxyz0l│".utf16)
            var ids=Array(repeating:CGGlyph(0),count:text.count)
            precondition(CTFontGetGlyphsForCharacters(font,&text,&ids,ids.count))
            var widths=Array(repeating:CGSize.zero,count:ids.count)
            _=CTFontGetAdvancesForGlyphs(font,.horizontal,&ids,&widths,ids.count)
            precondition(widths.allSatisfy { abs($0.width-CGFloat(size)*cell/pointSize) < 0.001 })
            if CGFloat(size)==pointSize {precondition(widths[26].width==cell);print("advance",widths[26].width, "l top",CTFontGetBoundingRectsForGlyphs(font,.horizontal,&ids[27],nil,1).maxY, "box stroke",CTFontGetBoundingRectsForGlyphs(font,.horizontal,&ids[28],nil,1).width)}
        }
    }
}

// Paragraphs must retain their exact advance as Markdown emphasis resolves.
let family = "Shearwater Text"
var lengths = [Double]()
for (index, style) in styles.enumerated() {
    let path = "dist/ShearwaterText-\(style).ttf"
    precondition(CTFontManagerRegisterFontsForURL(URL(fileURLWithPath: path) as CFURL, .process, nil))
    let font = CTFontCreateWithName("ShearwaterText-\(style)" as CFString, 16, nil)
    let traits = CTFontGetSymbolicTraits(font)
    precondition(CTFontCopyFamilyName(font) as String == family)
    precondition(!traits.contains(.traitMonoSpace))
    precondition(traits.contains(.traitBold) == (index & 1 == 1))
    precondition(traits.contains(.traitItalic) == (index & 2 == 2))
    let mono = CTFontCreateWithName("ShearwaterMono-\(style)" as CFString, 16, nil)
    precondition(CTFontGetXHeight(font) == CTFontGetXHeight(mono))
    precondition(CTFontGetAscent(font) == CTFontGetAscent(mono))
    let label = NSAttributedString(string: "Only 121 of 124 tests ran. Production is still on build 1108.",
                                   attributes: [.font: font])
    let line = CTLineCreateWithAttributedString(label)
    lengths.append(CTLineGetTypographicBounds(line, nil, nil, nil))
}
precondition(lengths.allSatisfy { abs($0 - lengths[0]) < 0.001 })
print("Text widths in points at 16 pt", lengths)

// Requested OpenType features must produce real glyph changes in Core Text.
// Use a fresh descriptor for each set so no traits leak between runs.
for style in styles {
    func shape(_ tags:[String]) -> ([CGGlyph], Double) {
        let settings = tags.map { tag in
            [kCTFontOpenTypeFeatureTag: tag, kCTFontOpenTypeFeatureValue: 1] as [CFString:Any]
        }
        let descriptor = CTFontDescriptorCreateWithAttributes([
            kCTFontNameAttribute:"ShearwaterText-" + style,
            kCTFontFeatureSettingsAttribute:settings
        ] as CFDictionary)
        let f = CTFontCreateWithFontDescriptor(descriptor, 17, nil)
        precondition(CTFontCopyPostScriptName(f) as String == "ShearwaterText-" + style)
        let label = NSAttributedString(string:"one green room", attributes:[.font:f])
        let line = CTLineCreateWithAttributedString(label)
        var glyphs = [CGGlyph]()
        for run in CTLineGetGlyphRuns(line) as! [CTRun] {
            var buffer = [CGGlyph](repeating:0,count:CTRunGetGlyphCount(run))
            CTRunGetGlyphs(run, CFRangeMake(0,0), &buffer)
            glyphs.append(contentsOf:buffer)
        }
        return (glyphs,CTLineGetTypographicBounds(line, nil, nil, nil))
    }
    let (plain,base) = shape([])
    var signatures = Set<[CGGlyph]>()
    for tag in ["ss04","ss05","ss06","ss08","ss09","ss10"] {
        let (full,w) = shape([tag])
        let (starts,u) = shape([tag,"ss07"])
        precondition(full.count == plain.count && starts.count == plain.count)
        precondition(abs(w-base) < 0.001 && abs(u-base) < 0.001)
        precondition(full != starts && starts != plain)
        for i in plain.indices {
            precondition(starts[i] == ([0,4,10].contains(i) ? full[i] : plain[i]), "Wrong initial in \(style) \(tag) at \(i)")
        }
        signatures.insert(full)
    }
    precondition(signatures.count == 6)
    print("Three voices, both settings, full and initials", style, base)
}

// Resolve the actual keyboard, shell and status signs in each face.
// Verify the whole Braille range, including its deliberately empty pattern.
let signs = "⌘⇧⌥⌃⌫⌦⏎⎋⇥⇪↗↳↺⎿❯▶⏺✔✘⚠⚑✻✦⁂❦⌁◧◨▤❐✎◐◷╭╮╰╯░⑂"
for cut in ["Text", "Mono", "Micro"] {
    for style in styles {
        let size: CGFloat = cut == "Micro" ? 12 : 13
        let face = CTFontCreateWithName("Shearwater\(cut)-\(style)" as CFString, size, nil)
        var chars = Array(signs.utf16) + Array(UInt16(0x2800)...UInt16(0x28ff))
        var ids = [CGGlyph](repeating: 0, count: chars.count)
        precondition(CTFontGetGlyphsForCharacters(face, &chars, &ids, chars.count))
        precondition(ids.allSatisfy { $0 != 0 })
        var advances = [CGSize](repeating: .zero, count: ids.count)
        _ = CTFontGetAdvancesForGlyphs(face, .horizontal, &ids, &advances, ids.count)
        precondition(advances.allSatisfy { $0.width == (cut == "Micro" ? 7 : 8) })
    }
}
print("Developer signs and Braille resolved in all twelve faces")
