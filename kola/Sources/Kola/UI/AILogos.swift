import SwiftUI

// MARK: - OpenAI Logo (the interlocking knot)

struct OpenAILogo: View {
    var size: CGFloat = 14

    var body: some View {
        Canvas { context, canvasSize in
            let scale = canvasSize.width / 24.0
            let svgPath = "M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.998 5.998 0 0 0-3.998 2.9 6.042 6.042 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"
            let parsed = SVGPathParser.parse(svgPath, scale: scale)
            context.fill(parsed, with: .color(.white.opacity(0.6)))
        }
        .frame(width: size, height: size)
    }
}

// MARK: - Gemini Logo (4-point star with gradient)

struct GeminiLogo: View {
    var size: CGFloat = 14

    var body: some View {
        Canvas { context, canvasSize in
            let w = canvasSize.width
            let h = canvasSize.height
            let cx = w / 2
            let cy = h / 2
            let tipInset = w * 0.08

            var path = Path()
            path.move(to: CGPoint(x: cx, y: 0))
            path.addCurve(
                to: CGPoint(x: 0, y: cy),
                control1: CGPoint(x: cx - tipInset, y: cy - tipInset),
                control2: CGPoint(x: tipInset, y: cy - tipInset)
            )
            path.addCurve(
                to: CGPoint(x: cx, y: h),
                control1: CGPoint(x: tipInset, y: cy + tipInset),
                control2: CGPoint(x: cx - tipInset, y: cy + tipInset)
            )
            path.addCurve(
                to: CGPoint(x: w, y: cy),
                control1: CGPoint(x: cx + tipInset, y: cy + tipInset),
                control2: CGPoint(x: w - tipInset, y: cy + tipInset)
            )
            path.addCurve(
                to: CGPoint(x: cx, y: 0),
                control1: CGPoint(x: w - tipInset, y: cy - tipInset),
                control2: CGPoint(x: cx + tipInset, y: cy - tipInset)
            )
            path.closeSubpath()

            let gradient = Gradient(colors: [
                Color(red: 0.26, green: 0.52, blue: 0.96),
                Color(red: 0.53, green: 0.48, blue: 0.90),
                Color(red: 0.85, green: 0.40, blue: 0.44),
            ])
            context.fill(path, with: .linearGradient(
                gradient,
                startPoint: CGPoint(x: 0, y: 0),
                endPoint: CGPoint(x: w, y: h)
            ))
        }
        .frame(width: size, height: size)
    }
}

// MARK: - Claude / Anthropic Logo (starburst)

struct ClaudeLogo: View {
    var size: CGFloat = 14

    private let claudeOrange = Color(red: 0.83, green: 0.50, blue: 0.36)

    var body: some View {
        Canvas { context, canvasSize in
            let c = CGPoint(x: canvasSize.width / 2, y: canvasSize.height / 2)
            let outer = canvasSize.width * 0.46
            let inner = canvasSize.width * 0.12
            let rayW = canvasSize.width * 0.12

            for i in 0..<8 {
                let angle = (Double(i) / 8.0) * .pi * 2 - .pi / 2
                let sx = c.x + cos(angle) * inner
                let sy = c.y + sin(angle) * inner
                let ex = c.x + cos(angle) * outer
                let ey = c.y + sin(angle) * outer

                var ray = Path()
                ray.move(to: CGPoint(x: sx, y: sy))
                ray.addLine(to: CGPoint(x: ex, y: ey))
                context.stroke(ray, with: .color(claudeOrange), style: StrokeStyle(lineWidth: rayW, lineCap: .round))
            }

            let dotR = canvasSize.width * 0.1
            let dot = Path(ellipseIn: CGRect(x: c.x - dotR, y: c.y - dotR, width: dotR * 2, height: dotR * 2))
            context.fill(dot, with: .color(claudeOrange))
        }
        .frame(width: size, height: size)
    }
}

// MARK: - SVG Path Parser

enum SVGPathParser {
    static func parse(_ d: String, scale: CGFloat) -> Path {
        var path = Path()
        var tokens = tokenize(d)
        var idx = 0
        var currentCommand: Character = "M"
        var current = CGPoint.zero
        var subpathStart = CGPoint.zero
        var lastC2 = CGPoint.zero

        func peekIsNumber() -> Bool {
            guard idx < tokens.count else { return false }
            let t = tokens[idx]
            return t.first?.isNumber == true || t.first == "-" || t.first == "+" || t.first == "."
        }

        func nextNum() -> CGFloat? {
            guard idx < tokens.count else { return nil }
            let t = tokens[idx]
            guard let v = Double(t) else { return nil }
            idx += 1
            return CGFloat(v) * scale
        }

        func nextPt() -> CGPoint? {
            guard let x = nextNum(), let y = nextNum() else { return nil }
            return CGPoint(x: x, y: y)
        }

        while idx < tokens.count {
            let token = tokens[idx]
            if token.count == 1, let ch = token.first, "MmZzLlHhVvCcSsQqTtAa".contains(ch) {
                currentCommand = ch
                idx += 1
                if ch == "Z" || ch == "z" {
                    path.closeSubpath()
                    current = subpathStart
                    continue
                }
            }

            switch currentCommand {
            case "M":
                guard let pt = nextPt() else { idx += 1; continue }
                path.move(to: pt)
                current = pt
                subpathStart = pt
                currentCommand = "L"
            case "m":
                guard let d = nextPt() else { idx += 1; continue }
                let pt = CGPoint(x: current.x + d.x, y: current.y + d.y)
                path.move(to: pt)
                current = pt
                subpathStart = pt
                currentCommand = "l"
            case "L":
                guard let pt = nextPt() else { idx += 1; continue }
                path.addLine(to: pt)
                current = pt
            case "l":
                guard let d = nextPt() else { idx += 1; continue }
                let pt = CGPoint(x: current.x + d.x, y: current.y + d.y)
                path.addLine(to: pt)
                current = pt
            case "H":
                guard let x = nextNum() else { idx += 1; continue }
                let pt = CGPoint(x: x, y: current.y)
                path.addLine(to: pt)
                current = pt
            case "h":
                guard let dx = nextNum() else { idx += 1; continue }
                let pt = CGPoint(x: current.x + dx, y: current.y)
                path.addLine(to: pt)
                current = pt
            case "V":
                guard let y = nextNum() else { idx += 1; continue }
                let pt = CGPoint(x: current.x, y: y)
                path.addLine(to: pt)
                current = pt
            case "v":
                guard let dy = nextNum() else { idx += 1; continue }
                let pt = CGPoint(x: current.x, y: current.y + dy)
                path.addLine(to: pt)
                current = pt
            case "C":
                guard let c1 = nextPt(), let c2 = nextPt(), let end = nextPt() else { idx += 1; continue }
                path.addCurve(to: end, control1: c1, control2: c2)
                lastC2 = c2
                current = end
            case "c":
                guard let dc1 = nextPt(), let dc2 = nextPt(), let dEnd = nextPt() else { idx += 1; continue }
                let c1 = CGPoint(x: current.x + dc1.x, y: current.y + dc1.y)
                let c2 = CGPoint(x: current.x + dc2.x, y: current.y + dc2.y)
                let end = CGPoint(x: current.x + dEnd.x, y: current.y + dEnd.y)
                path.addCurve(to: end, control1: c1, control2: c2)
                lastC2 = c2
                current = end
            case "S":
                guard let c2 = nextPt(), let end = nextPt() else { idx += 1; continue }
                let c1 = CGPoint(x: 2 * current.x - lastC2.x, y: 2 * current.y - lastC2.y)
                path.addCurve(to: end, control1: c1, control2: c2)
                lastC2 = c2
                current = end
            case "s":
                guard let dc2 = nextPt(), let dEnd = nextPt() else { idx += 1; continue }
                let c1 = CGPoint(x: 2 * current.x - lastC2.x, y: 2 * current.y - lastC2.y)
                let c2 = CGPoint(x: current.x + dc2.x, y: current.y + dc2.y)
                let end = CGPoint(x: current.x + dEnd.x, y: current.y + dEnd.y)
                path.addCurve(to: end, control1: c1, control2: c2)
                lastC2 = c2
                current = end
            case "Q":
                guard let c = nextPt(), let end = nextPt() else { idx += 1; continue }
                path.addQuadCurve(to: end, control: c)
                lastC2 = c
                current = end
            case "q":
                guard let dc = nextPt(), let dEnd = nextPt() else { idx += 1; continue }
                let c = CGPoint(x: current.x + dc.x, y: current.y + dc.y)
                let end = CGPoint(x: current.x + dEnd.x, y: current.y + dEnd.y)
                path.addQuadCurve(to: end, control: c)
                lastC2 = c
                current = end
            case "A", "a":
                // Arc: rx ry rotation large-arc sweep x y
                guard let _ = nextNum(), let _ = nextNum(), let _ = nextNum(),
                      let _ = nextNum(), let _ = nextNum(), let ex = nextNum(), let ey = nextNum()
                else { idx += 1; continue }
                let end: CGPoint
                if currentCommand == "a" {
                    end = CGPoint(x: current.x + ex, y: current.y + ey)
                } else {
                    end = CGPoint(x: ex, y: ey)
                }
                path.addLine(to: end)
                current = end
            default:
                idx += 1
            }
        }
        return path
    }

    private static func tokenize(_ d: String) -> [String] {
        var tokens: [String] = []
        var current = ""
        let chars = Array(d)
        var i = 0

        while i < chars.count {
            let ch = chars[i]

            if "MmZzLlHhVvCcSsQqTtAa".contains(ch) {
                if !current.isEmpty { tokens.append(current); current = "" }
                tokens.append(String(ch))
                i += 1
                continue
            }

            if ch == " " || ch == "," || ch == "\t" || ch == "\n" || ch == "\r" {
                if !current.isEmpty { tokens.append(current); current = "" }
                i += 1
                continue
            }

            if ch == "-" && !current.isEmpty && current.last != "e" && current.last != "E" {
                tokens.append(current)
                current = String(ch)
                i += 1
                continue
            }

            if ch == "." && current.contains(".") {
                tokens.append(current)
                current = String(ch)
                i += 1
                continue
            }

            current.append(ch)
            i += 1
        }
        if !current.isEmpty { tokens.append(current) }
        return tokens
    }
}
