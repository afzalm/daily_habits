import SwiftUI

public struct GlobalAudioBarView: View {
    @EnvironmentObject private var audio: AudioManager

    public init() {}

    public var body: some View {
        if audio.playingId != nil {
            HStack(spacing: 12) {
                Circle()
                    .fill(HumTheme.mintDeep)
                    .frame(width: 10, height: 10)
                VStack(alignment: .leading, spacing: 2) {
                    Text(audio.playingTitle)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(HumTheme.ink)
                        .lineLimit(1)
                    if audio.isPlayingAll {
                        Text("Play All · Repeat \(audio.currentRepeat) of \(audio.currentTarget)")
                            .font(.caption)
                            .foregroundStyle(HumTheme.muted)
                    } else {
                        Text("Playing Adhkār")
                            .font(.caption)
                            .foregroundStyle(HumTheme.muted)
                    }
                }
                Spacer()
                Button("Stop") {
                    audio.stop(preserveCheckpoint: true)
                }
                .buttonStyle(.borderedProminent)
                .tint(HumTheme.accent)
                .foregroundStyle(HumTheme.ink)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(HumTheme.card)
            .overlay(
                RoundedRectangle(cornerRadius: 16)
                    .stroke(HumTheme.accentDeep, lineWidth: 2)
            )
            .clipShape(RoundedRectangle(cornerRadius: 16))
            .shadow(color: Color.black.opacity(0.08), radius: 8, y: 4)
            .padding(.horizontal, 12)
            .padding(.bottom, 6)
        }
    }
}
