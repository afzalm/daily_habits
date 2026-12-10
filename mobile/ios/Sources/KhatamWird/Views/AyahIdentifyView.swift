import SwiftUI

public struct AyahIdentifyView: View {
    @EnvironmentObject private var store: KhatamStore
    @EnvironmentObject private var identify: AyahIdentifyManager

    public var onSelectPage: (Int) -> Void

    public init(onSelectPage: @escaping (Int) -> Void) {
        self.onSelectPage = onSelectPage
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 4) {
                    Label("Ayah Identify / Voice Search", systemImage: "mic.fill")
                        .font(.headline)
                        .foregroundStyle(HumTheme.ink)
                    Text("Recite or play any ayah aloud to find the top 5 matches and open that Mushaf page.")
                        .font(.caption)
                        .foregroundStyle(HumTheme.muted)
                }

                Spacer()

                if identify.status == .idle || identify.status == .error {
                    Button {
                        identify.startListening(store: store)
                    } label: {
                        Label("Listen", systemImage: "mic.fill")
                            .font(.caption.weight(.semibold))
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(HumTheme.mintDeep)
                } else {
                    Button {
                        identify.stopListening()
                    } label: {
                        Label(identify.status == .loading ? "Cancel" : "Stop", systemImage: "stop.fill")
                            .font(.caption.weight(.semibold))
                    }
                    .buttonStyle(.bordered)
                }
            }

            if identify.status == .loading {
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text(identify.loadStageLabel)
                            .font(.caption)
                            .foregroundStyle(HumTheme.muted)
                        Spacer()
                        Text("\(Int(identify.loadFraction * 100))%")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(HumTheme.mintDeep)
                    }
                    ProgressView(value: max(0.08, identify.loadFraction))
                        .tint(HumTheme.mintDeep)
                }
            } else if identify.status == .listening {
                let normalized = Double(min(1, max(0.05, (identify.levelDb + 60) / 60)))
                VStack(alignment: .leading, spacing: 4) {
                    Text(identify.isSpeaking ? "Hearing recitation… identifying ayah" : "Listening… recite or play an ayah")
                        .font(.caption.weight(.medium))
                        .foregroundStyle(HumTheme.mintDeep)
                    ProgressView(value: normalized)
                        .tint(HumTheme.mintDeep)
                }
            }

            if let err = identify.errorMessage, !err.isEmpty {
                Text(err)
                    .font(.caption)
                    .foregroundStyle(.red)
            }

            if !identify.matches.isEmpty {
                HStack {
                    Text("TOP \(identify.matches.count) \(identify.matches.count == 1 ? "MATCH" : "MATCHES")")
                        .font(.caption2.weight(.bold))
                        .foregroundStyle(HumTheme.muted)
                    Spacer()
                    if identify.status != .listening {
                        Button("Clear") {
                            identify.clearMatches()
                        }
                        .font(.caption)
                    }
                }

                VStack(spacing: 8) {
                    ForEach(Array(identify.matches.enumerated()), id: \.element.id) { idx, match in
                        Button {
                            identify.stopListening()
                            onSelectPage(match.page)
                        } label: {
                            VStack(alignment: .trailing, spacing: 6) {
                                HStack {
                                    Text("#\(idx + 1) · \(match.surahName) · Ayah \(match.ayah)")
                                        .font(.caption.weight(.semibold))
                                        .foregroundStyle(HumTheme.ink)
                                    Spacer()
                                    Text("Page \(match.page) · \(Int(match.confidence * 100))%")
                                        .font(.caption2.weight(.semibold))
                                        .foregroundStyle(HumTheme.mintDeep)
                                }
                                if !match.arabicText.isEmpty {
                                    Text(match.arabicText)
                                        .font(.system(size: 19))
                                        .foregroundStyle(HumTheme.ink)
                                        .multilineTextAlignment(.trailing)
                                        .lineLimit(2)
                                        .frame(maxWidth: .infinity, alignment: .trailing)
                                }
                            }
                            .padding(10)
                            .background(idx == 0 ? HumTheme.mint.opacity(0.16) : HumTheme.paper)
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                            .overlay(
                                RoundedRectangle(cornerRadius: 10)
                                    .stroke(idx == 0 ? HumTheme.mintDeep : HumTheme.rule, lineWidth: 1)
                            )
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .padding()
        .background(HumTheme.card)
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(HumTheme.rule, lineWidth: 1))
    }
}
