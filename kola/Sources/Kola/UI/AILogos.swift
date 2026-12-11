import SwiftUI

struct ClaudeLogo: View {
    var size: CGFloat = 14

    private let claudeOrange = Color(red: 0.85, green: 0.47, blue: 0.34)

    var body: some View {
        Canvas { context, s in
            let c = CGPoint(x: s.width / 2, y: s.height / 2)
            let inner = s.width * 0.12
            let outer = s.width * 0.44
            let tipR = s.width * 0.09
            let rayW = s.width * 0.1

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

                let tip = Path(ellipseIn: CGRect(x: ex - tipR, y: ey - tipR, width: tipR * 2, height: tipR * 2))
                context.fill(tip, with: .color(claudeOrange))
            }

            let dotR = s.width * 0.1
            let dot = Path(ellipseIn: CGRect(x: c.x - dotR, y: c.y - dotR, width: dotR * 2, height: dotR * 2))
            context.fill(dot, with: .color(claudeOrange))
        }
        .frame(width: size, height: size)
    }
}

struct OpenAILogo: View {
    var size: CGFloat = 14

    var body: some View {
        Canvas { context, s in
            let c = CGPoint(x: s.width / 2, y: s.height / 2)
            let r = s.width * 0.36
            let lineW = s.width * 0.09
            let n = 6

            for i in 0..<n {
                let a1 = (Double(i) / Double(n)) * .pi * 2 - .pi / 2
                let a2 = (Double((i + 2) % n) / Double(n)) * .pi * 2 - .pi / 2

                let p1 = CGPoint(x: c.x + cos(a1) * r, y: c.y + sin(a1) * r)
                let p2 = CGPoint(x: c.x + cos(a2) * r, y: c.y + sin(a2) * r)

                var path = Path()
                path.move(to: p1)
                path.addLine(to: p2)
                context.stroke(path, with: .color(.white.opacity(0.5)), style: StrokeStyle(lineWidth: lineW, lineCap: .round))
            }
        }
        .frame(width: size, height: size)
    }
}
