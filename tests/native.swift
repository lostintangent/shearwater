import AppKit
import CoreText

let styles = ["Regular", "Bold", "Italic", "BoldItalic"]
let readingStyles = styles + ["Emphasis", "EmphasisItalic"]
let families = ["Shearwater", "Shearwater Mono"]
for family in families {
    let post = family.replacingOccurrences(of: " ", with: "")
    for style in family == "Shearwater" ? readingStyles : styles {
        let path = "dist/\(post)-\(style).ttf"
        var error: Unmanaged<CFError>?
        if !CTFontManagerRegisterFontsForURL(URL(fileURLWithPath: path) as CFURL, .process, &error) {
            fatalError("\(String(describing: error?.takeRetainedValue()))")
        }
    }
}
// AppKit can cache the first list it returns. Register both families first.
let available = NSFontManager.shared.availableFontFamilies
for family in families {
    let post = family.replacingOccurrences(of: " ", with: "")
    precondition(available.contains(family), family)
    let descriptor = CTFontDescriptorCreateWithAttributes([kCTFontFamilyNameAttribute: family] as CFDictionary)
    for (index, style) in styles.enumerated() {
        var face = CTFontCreateWithFontDescriptor(descriptor, 13, nil)
        if index & 1 == 1 {
            face = CTFontCreateCopyWithSymbolicTraits(face, 0, nil, .traitBold, .traitBold)!
        }
        if index & 2 == 2 {
            face = CTFontCreateCopyWithSymbolicTraits(face, 0, nil, .traitItalic, .traitItalic)!
        }
        let fixed = family == "Shearwater Mono"
        let traits = CTFontGetSymbolicTraits(face)
        precondition(CTFontCopyFamilyName(face) as String == family)
        precondition(CTFontCopyPostScriptName(face) as String == post + "-" + style)
        precondition(traits.contains(.traitMonoSpace) == fixed)
        precondition(traits.contains(.traitBold) == (index & 1 == 1))
        precondition(traits.contains(.traitItalic) == (index & 2 == 2))
        print(CTFontCopyFamilyName(face), CTFontCopyPostScriptName(face), CTFontGetXHeight(face))
        if !fixed { continue }
        for size: CGFloat in [6, 11, 12, 13, 14, 16, 24, 96] {
            let font = CTFontCreateCopyWithAttributes(face, size, nil, nil)
            var text = Array("abcdefghijklmnopqrstuvwxyz0l│".utf16)
            var ids = [CGGlyph](repeating: 0, count: text.count)
            precondition(CTFontGetGlyphsForCharacters(font, &text, &ids, ids.count))
            var widths = [CGSize](repeating: .zero, count: ids.count)
            _ = CTFontGetAdvancesForGlyphs(font, .horizontal, &ids, &widths, ids.count)
            precondition(widths.allSatisfy { abs($0.width - size * 8 / 13) < 0.001 })
            if size == 13 {
                precondition(widths[26].width == 8)
                let box = CTFontGetBoundingRectsForGlyphs(font, .horizontal, &ids[28], nil, 1)
                precondition(box.width > 0)
                print("Mono advance", widths[26].width, "box stroke", box.width)
            }
        }
    }
}

// Paragraphs must retain their exact advance as Markdown emphasis resolves.
precondition(!available.contains("Shearwater Emphasis"))
let registered = NSFontManager.shared.availableMembers(ofFontFamily: "Shearwater") ?? []
precondition(Set(registered.compactMap { $0.first as? String }) == Set(readingStyles.map { "Shearwater-" + $0 }))
for (weight, name) in [(NSFont.Weight.regular, "Regular"), (.medium, "Emphasis"), (.bold, "Bold")] {
    let descriptor = CTFontDescriptorCreateWithAttributes([
        kCTFontFamilyNameAttribute: "Shearwater",
        kCTFontTraitsAttribute: [kCTFontWeightTrait: weight.rawValue],
    ] as CFDictionary)
    let face = CTFontCreateWithFontDescriptor(descriptor, 16, nil)
    precondition(CTFontCopyPostScriptName(face) as String == "Shearwater-" + name)
}
var lengths = [Double]()
for style in readingStyles {
    let font = CTFontCreateWithName("Shearwater-\(style)" as CFString, 16, nil)
    let traits = CTFontGetSymbolicTraits(font)
    precondition(CTFontCopyFamilyName(font) as String == "Shearwater")
    precondition(CTFontCopyPostScriptName(font) as String == "Shearwater-" + style)
    precondition(traits.contains(.traitItalic) == style.contains("Italic"))
    // Core Text can set the bold flag on intermediate weights. Test
    // the numeric weight and which face is returned by a real request.
    let weight = (CTFontCopyTraits(font) as NSDictionary)[kCTFontWeightTrait] as! CGFloat
    if style.hasPrefix("Emphasis") {
        precondition(weight > NSFont.Weight.regular.rawValue && weight < NSFont.Weight.bold.rawValue)
        if style == "Emphasis" {
            let italic = CTFontCreateCopyWithSymbolicTraits(font, 0, nil, .traitItalic, .traitItalic)!
            precondition(CTFontCopyPostScriptName(italic) as String == "Shearwater-EmphasisItalic")
        }
    } else {
        precondition(traits.contains(.traitBold) == style.contains("Bold"))
    }
    let mono = CTFontCreateWithName("ShearwaterMono-Regular" as CFString, 16, nil)
    precondition(CTFontGetXHeight(font) == CTFontGetXHeight(mono))
    precondition(CTFontGetAscent(font) == CTFontGetAscent(mono))
    let label = NSAttributedString(string: "Only 121 of 124 tests ran. Production is still on build 1108.",
                                   attributes: [.font: font])
    let line = CTLineCreateWithAttributedString(label)
    lengths.append(CTLineGetTypographicBounds(line, nil, nil, nil))
}
precondition(lengths.allSatisfy { abs($0 - lengths[0]) < 0.001 })
print("Shearwater widths in points at 16 pt", lengths)

// Requested OpenType features must produce real glyph changes in Core Text.
// Use a fresh descriptor for each set so no traits leak between runs.
for style in readingStyles {
    func shape(_ tags:[String], _ text: String = "one green room") -> ([CGGlyph], Double) {
        let settings = tags.map { tag in
            [kCTFontOpenTypeFeatureTag: tag, kCTFontOpenTypeFeatureValue: 1] as [CFString:Any]
        }
        let descriptor = CTFontDescriptorCreateWithAttributes([
            kCTFontNameAttribute:"Shearwater-" + style,
            kCTFontFeatureSettingsAttribute:settings
        ] as CFDictionary)
        let f = CTFontCreateWithFontDescriptor(descriptor, 17, nil)
        precondition(CTFontCopyPostScriptName(f) as String == "Shearwater-" + style)
        let label = NSAttributedString(string:text, attributes:[.font:f])
        let line = CTLineCreateWithAttributedString(label)
        var glyphs = [CGGlyph]()
        for run in CTLineGetGlyphRuns(line) as! [CTRun] {
            var buffer = [CGGlyph](repeating:0,count:CTRunGetGlyphCount(run))
            CTRunGetGlyphs(run, CFRangeMake(0,0), &buffer)
            glyphs.append(contentsOf:buffer)
        }
        return (glyphs,CTLineGetTypographicBounds(line, nil, nil, nil))
    }
    let digits = "0123456789"
    let (standard, numberWidth) = shape([], digits)
    let (feather, featherWidth) = shape(["zero"], digits)
    let (aligned, alignedWidth) = shape(["tnum"], digits)
    let (marked, markedWidth) = shape(["tnum", "zero"], digits)
    let (reverse, _) = shape(["zero", "tnum"], digits)
    precondition(standard.count == digits.count && aligned.count == digits.count)
    precondition(feather[0] != standard[0] && feather.dropFirst() == standard.dropFirst())
    precondition(marked[0] != aligned[0] && marked.dropFirst() == aligned.dropFirst())
    precondition(marked == reverse && numberWidth < alignedWidth)
    precondition(abs(numberWidth - featherWidth) < 0.001 && abs(markedWidth - alignedWidth) < 0.001)
    for digit in digits {
        let (_, width) = shape(["tnum"], String(digit))
        precondition(abs(width - 17.0 * 8 / 13) < 0.001)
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
for post in ["Shearwater", "ShearwaterMono"] {
    for style in post == "Shearwater" ? readingStyles : styles {
        let face = CTFontCreateWithName("\(post)-\(style)" as CFString, 13, nil)
        var chars = Array(signs.utf16) + Array(UInt16(0x2800)...UInt16(0x28ff))
        var ids = [CGGlyph](repeating: 0, count: chars.count)
        precondition(CTFontGetGlyphsForCharacters(face, &chars, &ids, chars.count))
        precondition(ids.allSatisfy { $0 != 0 })
        var advances = [CGSize](repeating: .zero, count: ids.count)
        _ = CTFontGetAdvancesForGlyphs(face, .horizontal, &ids, &advances, ids.count)
        precondition(advances.allSatisfy { $0.width == 8 })
    }
}
print("Developer signs and Braille resolved in all ten faces")
