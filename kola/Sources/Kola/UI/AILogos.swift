import SwiftUI

struct OpenAILogo: View {
    var size: CGFloat = 14

    var body: some View {
        Canvas { context, s in
            let scale = s.width / 24.0
            var path = Path()
            path.addPath(Path { p in
                p.move(to: CGPoint(x: 22.282 * scale, y: 9.821 * scale))
                p.addCurve(
                    to: CGPoint(x: 21.766 * scale, y: 4.911 * scale),
                    control1: CGPoint(x: 22.8 * scale, y: 8.1 * scale),
                    control2: CGPoint(x: 22.6 * scale, y: 6.3 * scale)
                )
            })
            // Use the real OpenAI SVG path for crisp rendering
            let svgPath = "M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.998 5.998 0 0 0-3.998 2.9 6.042 6.042 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"
            let parsed = parseSVGPath(svgPath, scale: scale)
            context.fill(parsed, with: .color(.white.opacity(0.6)))
        }
        .frame(width: size, height: size)
    }
}

struct GeminiLogo: View {
    var size: CGFloat = 14

    var body: some View {
        Canvas { context, s in
            let w = s.width
            let h = s.height
            let cx = w / 2
            let cy = h / 2

            var path = Path()
            path.move(to: CGPoint(x: cx, y: 0))
            path.addQuadCurve(
                to: CGPoint(x: 0, y: cy),
                control: CGPoint(x: cx, y: cy)
            )
            path.addQuadCurve(
                to: CGPoint(x: cx, y: h),
                control: CGPoint(x: cx, y: cy)
            )
            path.addQuadCurve(
                to: CGPoint(x: w, y: cy),
                control: CGPoint(x: cx, y: cy)
            )
            path.addQuadCurve(
                to: CGPoint(x: cx, y: 0),
                control: CGPoint(x: cx, y: cy)
            )
            path.closeSubpath()

            let gradient = Gradient(colors: [
                Color(red: 0.26, green: 0.52, blue: 0.96),
                Color(red: 0.61, green: 0.45, blue: 0.80),
                Color(red: 0.85, green: 0.40, blue: 0.44),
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

struct ClaudeLogo: View {
    var size: CGFloat = 14

    private let claudeOrange = Color(red: 0.83, green: 0.50, blue: 0.36)

    var body: some View {
        Canvas { context, s in
            let c = CGPoint(x: s.width / 2, y: s.height / 2)
            let outer = s.width * 0.44
            let inner = s.width * 0.14
            let rayW = s.width * 0.09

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

            let dotR = s.width * 0.08
            let dot = Path(ellipseIn: CGRect(x: c.x - dotR, y: c.y - dotR, width: dotR * 2, height: dotR * 2))
            context.fill(dot, with: .color(claudeOrange))
        }
        .frame(width: size, height: size)
    }
}

private func parseSVGPath(_ d: String, scale: CGFloat) -> Path {
    var path = Path()
    let scanner = Scanner(string: d)
    scanner.charactersToBeSkipped = CharacterSet.whitespaces.union(CharacterSet(charactersIn: ","))

    var currentCommand: Character = "M"
    var currentPoint = CGPoint.zero
    var subpathStart = CGPoint.zero
    var lastControl = CGPoint.zero

    func nextNumber() -> CGFloat? {
        var sign: CGFloat = 1
        if scanner.scanString("-") != nil {
            sign = -1
        } else {
            _ = scanner.scanString("+")
        }
        if var val = scanner.scanDouble() {
            return CGFloat(val) * scale * sign
        }
        return nil
    }

    func nextPoint() -> CGPoint? {
        guard let x = nextNumber(), let y = nextNumber() else { return nil }
        return CGPoint(x: x, y: y)
    }

    while !scanner.isAtEnd {
        if let cmd = scanner.scanCharacter(), "MmZzLlHhVvCcSsQqTtAa".contains(cmd) {
            currentCommand = cmd
        }

        switch currentCommand {
        case "M":
            guard let pt = nextPoint() else { break }
            path.move(to: pt)
            currentPoint = pt
            subpathStart = pt
            currentCommand = "L"
        case "m":
            guard let pt = nextPoint() else { break }
            let abs = CGPoint(x: currentPoint.x + pt.x, y: currentPoint.y + pt.y)
            path.move(to: abs)
            currentPoint = abs
            subpathStart = abs
            currentCommand = "l"
        case "L":
            guard let pt = nextPoint() else { break }
            path.addLine(to: pt)
            currentPoint = pt
        case "l":
            guard let pt = nextPoint() else { break }
            let abs = CGPoint(x: currentPoint.x + pt.x, y: currentPoint.y + pt.y)
            path.addLine(to: abs)
            currentPoint = abs
        case "H":
            guard let x = nextNumber() else { break }
            let pt = CGPoint(x: x, y: currentPoint.y)
            path.addLine(to: pt)
            currentPoint = pt
        case "h":
            guard let dx = nextNumber() else { break }
            let pt = CGPoint(x: currentPoint.x + dx, y: currentPoint.y)
            path.addLine(to: pt)
            currentPoint = pt
        case "V":
            guard let y = nextNumber() else { break }
            let pt = CGPoint(x: currentPoint.x, y: y)
            path.addLine(to: pt)
            currentPoint = pt
        case "v":
            guard let dy = nextNumber() else { break }
            let pt = CGPoint(x: currentPoint.x, y: currentPoint.y + dy)
            path.addLine(to: pt)
            currentPoint = pt
        case "C":
            guard let c1 = nextPoint(), let c2 = nextPoint(), let end = nextPoint() else { break }
            path.addCurve(to: end, control1: c1, control2: c2)
            lastControl = c2
            currentPoint = end
        case "c":
            guard let c1 = nextPoint(), let c2 = nextPoint(), let end = nextPoint() else { break }
            let absC1 = CGPoint(x: currentPoint.x + c1.x, y: currentPoint.y + c1.y)
            let absC2 = CGPoint(x: currentPoint.x + c2.x, y: currentPoint.y + c2.y)
            let absEnd = CGPoint(x: currentPoint.x + end.x, y: currentPoint.y + end.y)
            path.addCurve(to: absEnd, control1: absC1, control2: absC2)
            lastControl = absC2
            currentPoint = absEnd
        case "S":
            guard let c2 = nextPoint(), let end = nextPoint() else { break }
            let c1 = CGPoint(x: 2 * currentPoint.x - lastControl.x, y: 2 * currentPoint.y - lastControl.y)
            path.addCurve(to: end, control1: c1, control2: c2)
            lastControl = c2
            currentPoint = end
        case "s":
            guard let c2 = nextPoint(), let end = nextPoint() else { break }
            let c1 = CGPoint(x: 2 * currentPoint.x - lastControl.x, y: 2 * currentPoint.y - lastControl.y)
            let absC2 = CGPoint(x: currentPoint.x + c2.x, y: currentPoint.y + c2.y)
            let absEnd = CGPoint(x: currentPoint.x + end.x, y: currentPoint.y + end.y)
            path.addCurve(to: absEnd, control1: c1, control2: absC2)
            lastControl = absC2
            currentPoint = absEnd
        case "Q":
            guard let c = nextPoint(), let end = nextPoint() else { break }
            path.addQuadCurve(to: end, control: c)
            lastControl = c
            currentPoint = end
        case "q":
            guard let c = nextPoint(), let end = nextPoint() else { break }
            let absC = CGPoint(x: currentPoint.x + c.x, y: currentPoint.y + c.y)
            let absEnd = CGPoint(x: currentPoint.x + end.x, y: currentPoint.y + end.y)
            path.addQuadCurve(to: absEnd, control: absC)
            lastControl = absC
            currentPoint = absEnd
        case "Z", "z":
            path.closeSubpath()
            currentPoint = subpathStart
        case "a", "A":
            // Skip arc parameters (not used in OpenAI logo but handle gracefully)
            for _ in 0..<7 { _ = nextNumber() }
        default:
            break
        }
    }
    return path
}
