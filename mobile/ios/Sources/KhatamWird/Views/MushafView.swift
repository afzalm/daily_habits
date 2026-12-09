import SwiftUI

public struct MushafView: View {
    @EnvironmentObject private var store: KhatamStore
    @EnvironmentObject private var audio: AudioManager
    @State private var selectedWord: (arabic: String, meaning: String, transliteration: String, verseKey: String, surah: Int, ayah: Int, position: Int, verseIndex: Int)?
    @State private var showStyleSheet = false
    @State private var showIdentifySheet = false

    public init() {}

    private var verses: [CompactVerse] {
        store.verses(forPage: store.plan.currentPage)
    }

    private var sheetBg: Color {
        switch store.plan.mushafStyle {
        case .madani: return HumTheme.card
        case .parchment: return HumTheme.parchmentBg
        case .indopak: return HumTheme.hill.opacity(0.4)
        case .night: return HumTheme.nightBg
        }
    }

    private var sheetInk: Color {
        store.plan.mushafStyle == .night ? HumTheme.nightInk : HumTheme.ink
    }

    private var frameColor: Color {
        switch store.plan.mushafStyle {
        case .parchment: return HumTheme.parchmentBorder
        case .indopak: return HumTheme.mintDeep
        default: return HumTheme.rule
        }
    }

    public var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                // Compact top strip
                HStack {
                    Text("Page \(store.plan.currentPage) of \(KhatamStore.totalPages)")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(HumTheme.ink)
                    Spacer()
                    Button {
                        if audio.qariIsPlaying {
                            audio.stopQari()
                        } else {
                            audio.playQariVerses(verses, fromIndex: 0)
                        }
                    } label: {
                        Image(systemName: audio.qariIsPlaying ? "stop.fill" : "play.fill")
                    }
                    .font(.caption.weight(.semibold))
                    Button { showIdentifySheet.toggle() } label: {
                        Image(systemName: "magnifyingglass")
                    }
                    .font(.caption.weight(.semibold))
                    Button("Style") { showStyleSheet.toggle() }
                        .font(.caption.weight(.semibold))
                    Button("A-") { store.plan.arabicFontSize = max(18, store.plan.arabicFontSize - 2) }
                        .font(.caption.weight(.semibold))
                    Button("A+") { store.plan.arabicFontSize = min(40, store.plan.arabicFontSize + 2) }
                        .font(.caption.weight(.semibold))
                }
                .foregroundStyle(HumTheme.mintDeep)
                .padding(.horizontal)
                .padding(.vertical, 8)
                .background(HumTheme.card)

                if showIdentifySheet {
                    AyahIdentifyView { page in
                        store.setBookmark(page: page)
                        showIdentifySheet = false
                    }
                    .padding(.horizontal)
                    .padding(.top, 8)
                }

                if showStyleSheet {
                    VStack(spacing: 8) {
                        Picker("Script", selection: $store.plan.script) {
                            Text("Uthmani").tag(QuranScript.uthmani)
                            Text("IndoPak").tag(QuranScript.indopak)
                        }
                        .pickerStyle(.segmented)

                        Picker("Style", selection: $store.plan.mushafStyle) {
                            ForEach(MushafStyle.allCases) { s in
                                Text(s.label).tag(s)
                            }
                        }
                        .pickerStyle(.segmented)

                        Picker("Reciter", selection: $audio.qariReciterId) {
                            ForEach(AudioManager.qariReciters, id: \.id) { rec in
                                Text(rec.name).tag(rec.id)
                            }
                        }
                        .pickerStyle(.segmented)
                    }
                    .padding()
                    .background(HumTheme.paper2)
                }

                ScrollView {
                    VStack(alignment: .trailing, spacing: 14) {
                        if verses.isEmpty {
                            Text("Bundle public/data/quran/ inside the iOS app target to display all 604 Mushaf pages offline.")
                                .font(.subheadline)
                                .foregroundStyle(HumTheme.muted)
                                .frame(maxWidth: .infinity, alignment: .center)
                                .padding()
                        } else {
                            ForEach(Array(verses.enumerated()), id: \.element.id) { vIdx, v in
                                VStack(alignment: .trailing, spacing: 6) {
                                    if let words = v.w, !words.isEmpty {
                                        // Tap-a-word interactive row
                                        Text(
                                            (store.plan.script == .indopak ? (v.ti ?? v.t) : v.t) + " ﴿\(v.a)﴾"
                                        )
                                        .font(.system(size: store.plan.arabicFontSize, design: .serif))
                                        .foregroundStyle(sheetInk)
                                        .multilineTextAlignment(.trailing)
                                        .padding(4)
                                        .background(audio.qariVerseKey == v.k ? HumTheme.accent.opacity(0.25) : Color.clear)
                                        .clipShape(RoundedRectangle(cornerRadius: 6))
                                        .onTapGesture {
                                            if let first = words.first {
                                                selectedWord = (
                                                    arabic: store.plan.script == .indopak ? (first[safe: 1] ?? first[0]) : first[0],
                                                    meaning: first[safe: 2] ?? "",
                                                    transliteration: first[safe: 3] ?? "",
                                                    verseKey: v.k,
                                                    surah: v.s,
                                                    ayah: v.a,
                                                    position: 1,
                                                    verseIndex: vIdx
                                                )
                                                audio.playWord(surah: v.s, ayah: v.a, position: 1)
                                            }
                                        }
                                    } else {
                                        Text((store.plan.script == .indopak ? (v.ti ?? v.t) : v.t) + " ﴿\(v.a)﴾")
                                            .font(.system(size: store.plan.arabicFontSize, design: .serif))
                                            .foregroundStyle(sheetInk)
                                            .multilineTextAlignment(.trailing)
                                            .onTapGesture {
                                                audio.playQariVerses(verses, fromIndex: vIdx)
                                            }
                                    }
                                }
                            }
                        }

                        if store.plan.currentPage == KhatamStore.totalPages {
                            VStack(alignment: .leading, spacing: 8) {
                                Text(AdhkarCatalog.khatamDuaTitle)
                                    .font(.headline)
                                    .foregroundStyle(HumTheme.ink)
                                Text(AdhkarCatalog.khatamDuaArabic)
                                    .font(.title3)
                                    .foregroundStyle(HumTheme.ink)
                                    .multilineTextAlignment(.trailing)
                                Text(AdhkarCatalog.khatamDuaTranslation)
                                    .font(.caption)
                                    .foregroundStyle(HumTheme.muted)
                            }
                            .padding()
                            .background(HumTheme.hill)
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                        }
                    }
                    .padding(20)
                    .background(sheetBg)
                    .overlay(
                        RoundedRectangle(cornerRadius: 16)
                            .stroke(frameColor, lineWidth: 2)
                    )
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                    .padding()
                }

                // Page Turn Bar
                HStack {
                    Button("Next Page") {
                        store.setBookmark(page: min(KhatamStore.totalPages, store.plan.currentPage + 1))
                    }
                    .disabled(store.plan.currentPage >= KhatamStore.totalPages)

                    Spacer()

                    Button("Mark Page Read") {
                        store.markPagesComplete(1)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(HumTheme.accent)
                    .foregroundStyle(HumTheme.ink)

                    Spacer()

                    Button("Previous") {
                        store.setBookmark(page: max(1, store.plan.currentPage - 1))
                    }
                    .disabled(store.plan.currentPage <= 1)
                }
                .padding(.horizontal)
                .padding(.vertical, 10)
                .background(HumTheme.card)
            }
            .background(HumTheme.paper.ignoresSafeArea())
            .navigationTitle("Read Mushaf")
            #if os(iOS)
            .navigationBarTitleDisplayMode(.inline)
            #endif
            .sheet(isPresented: Binding(
                get: { selectedWord != nil },
                set: { if !$0 { selectedWord = nil } }
            )) {
                if let w = selectedWord {
                    VStack(spacing: 12) {
                        Text(w.arabic)
                            .font(.largeTitle)
                        Text(w.meaning)
                            .font(.headline)
                        Text("\(w.transliteration) (\(w.verseKey))")
                            .font(.subheadline)
                            .foregroundStyle(HumTheme.muted)
                        HStack(spacing: 12) {
                            Button("Play Word") {
                                audio.playWord(surah: w.surah, ayah: w.ayah, position: w.position)
                            }
                            .buttonStyle(.bordered)
                            Button("Play Ayah") {
                                audio.playQariVerses(verses, fromIndex: w.verseIndex)
                                selectedWord = nil
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(HumTheme.mintDeep)
                        }
                    }
                    .padding()
                    .presentationDetents([.height(220)])
                }
            }
        }
    }
}

private extension Array {
    subscript(safe idx: Int) -> Element? {
        indices.contains(idx) ? self[idx] : nil
    }
}
