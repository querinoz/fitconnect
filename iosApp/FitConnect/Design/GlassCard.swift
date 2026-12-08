import SwiftUI

struct GlassCard<Content: View>: View {
    var accent: EosAccent = .voltline
    var padding: CGFloat = 18
    @ViewBuilder var content: Content
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency

    init(accent: EosAccent = .voltline, padding: CGFloat = 18, @ViewBuilder content: () -> Content) {
        self.accent = accent
        self.padding = padding
        self.content = content()
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: 24, style: .continuous)
        VStack(alignment: .leading, spacing: 14) {
            content
        }
        .padding(padding)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background {
            ZStack {
                if !reduceTransparency {
                    shape.fill(.ultraThinMaterial)
                }
                shape.fill(EosColors.floor.opacity(reduceTransparency ? 1 : 0.78))
            }
        }
        .overlay(shape.stroke(Color.white.opacity(0.16), lineWidth: 1))
        .overlay(alignment: .top) {
            shape.stroke(accent.color.opacity(0.45), lineWidth: 1)
                .mask(
                    LinearGradient(colors: [accent.color, .clear], startPoint: .top, endPoint: .center)
                )
        }
        .shadow(color: accent.color.opacity(reduceTransparency ? 0 : 0.16), radius: 24, x: 0, y: 10)
    }
}
