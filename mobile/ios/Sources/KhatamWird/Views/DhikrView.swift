import SwiftUI

public struct DhikrView: View {
    @EnvironmentObject private var store: KhatamStore
    @EnvironmentObject private var audio: AudioManager
    @State private var activeTab: DhikrCategory = .morning
    @State private var searchQuery = ""

    public init() {}

    private var filteredItems: [DhikrItem] {
        let q = searchQuery.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        if q.isEmpty {
            return AdhkarCatalog.items.filter { $0.category == activeTab }
        }
        return AdhkarCatalog.items.filter {
            $0.title.lowercased().contains(q) || $0.translation.lowercased().contains(q)
        }
    }

    private var hasCheckpointForTab: Bool {
        audio.checkpoint?.category == activeTab && !audio.isPlayingAll
    }

    public var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(DhikrCategory.allCases) { cat in
                            Button(cat.label) {
                                activeTab = cat
                            }
                            .buttonStyle(.bordered)
                            .tint(activeTab == cat ? HumTheme.accentDeep : HumTheme.muted)
                        }
                    }
                    .padding(.horizontal)
                    .padding(.vertical, 8)
                }

                // Play All / Continue / Play from Start + A-/A+
                HStack(spacing: 8) {
                    if audio.isPlayingAll {
                        Button("Stop All (\(audio.currentRepeat)/\(audio.currentTarget))") {
                            audio.stop(preserveCheckpoint: true)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(HumTheme.mint)
                        .foregroundStyle(HumTheme.ink)
                    } else if hasCheckpointForTab, let cp = audio.checkpoint {
                        Button("Continue (\(cp.repeatCount)/\(cp.target))") {
                            audio.playAll(items: filteredItems, resume: true) { item in
                                store.incrementDhikr(item.id, target: item.targetCount)
                            }
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(HumTheme.accent)
                        .foregroundStyle(HumTheme.ink)

                        Button("Play from Start") {
                            audio.playAll(items: filteredItems, resume: false) { item in
                                store.incrementDhikr(item.id, target: item.targetCount)
                            }
                        }
                        .buttonStyle(.bordered)
                    } else {
                        Button("Play All") {
                            audio.playAll(items: filteredItems, resume: false) { item in
                                store.incrementDhikr(item.id, target: item.targetCount)
                            }
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(HumTheme.accent)
                        .foregroundStyle(HumTheme.ink)
                    }

                    Spacer()

                    Button("A-") { store.plan.arabicFontSize = max(18, store.plan.arabicFontSize - 2) }
                        .buttonStyle(.bordered)
                    Button("A+") { store.plan.arabicFontSize = min(38, store.plan.arabicFontSize + 2) }
                        .buttonStyle(.bordered)
                }
                .padding(.horizontal)
                .padding(.bottom, 8)

                List {
                    ForEach(filteredItems) { item in
                        let count = store.dhikrCounts[item.id] ?? 0
                        VStack(alignment: .leading, spacing: 8) {
                            HStack {
                                Text(item.title)
                                    .font(.headline)
                                Spacer()
                                Button(audio.playingId == item.id ? "Stop" : "Listen") {
                                    audio.togglePlay(item: item)
                                }
                                .buttonStyle(.bordered)
                                .font(.caption)

                                Text("\(count) / \(item.targetCount)")
                                    .font(.caption.monospacedDigit().weight(.semibold))
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(count >= item.targetCount ? HumTheme.mint : HumTheme.paper2)
                                    .clipShape(Capsule())
                            }

                            if item.bismillah {
                                Text("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ")
                                    .font(.system(size: store.plan.arabicFontSize * 0.85, design: .serif))
                                    .frame(maxWidth: .infinity, alignment: .center)
                            }

                            Text(item.arabic)
                                .font(.system(size: store.plan.arabicFontSize, design: .serif))
                                .frame(maxWidth: .infinity, alignment: .trailing)
                                .multilineTextAlignment(.trailing)

                            Text(item.translation)
                                .font(.subheadline)
                                .foregroundStyle(HumTheme.muted)

                            Text(item.reference)
                                .font(.caption2)
                                .foregroundStyle(HumTheme.muted)
                        }
                        .padding(.vertical, 6)
                        .contentShape(Rectangle())
                        .onTapGesture {
                            store.incrementDhikr(item.id, target: item.targetCount)
                        }
                    }
                }
                .listStyle(.plain)
            }
            .background(HumTheme.paper.ignoresSafeArea())
            .searchable(text: $searchQuery, prompt: "Search Adhkār…")
            .navigationTitle("Daily Adhkār")
            #if os(iOS)
            .navigationBarTitleDisplayMode(.inline)
            #endif
        }
    }
}
