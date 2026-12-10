import SwiftUI

public struct TodayView: View {
    @EnvironmentObject private var store: KhatamStore
    @Binding var selectedTab: Int

    public init(selectedTab: Binding<Int>) {
        self._selectedTab = selectedTab
    }

    private var hijri: HijriDateInfo {
        SunnahFastingEngine.hijriParts(for: Date())
    }

    private var prayerTimes: [PrayerKey: Date] {
        PrayerCalculator.calculateTimes(for: Date(), settings: store.prayerSettings)
    }

    private var fastingReminders: [FastingReminderItem] {
        guard store.plan.showFastingReminders else { return [] }
        let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: Date()) ?? Date()
        let tomorrowTimes = PrayerCalculator.calculateTimes(for: tomorrow, settings: store.prayerSettings)
        let fajrLabel = tomorrowTimes[.fajr].map { Self.timeFmt.string(from: $0) }
        return SunnahFastingEngine.reminders(now: Date(), tomorrowFajr: fajrLabel)
    }

    private static let timeFmt: DateFormatter = {
        let f = DateFormatter()
        f.timeStyle = .short
        return f
    }()

    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    // Hero: Daily Tilawa & Adhkar
                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text(hijri.formatted)
                                .font(.caption.weight(.semibold))
                                .padding(.horizontal, 10)
                                .padding(.vertical, 4)
                                .background(HumTheme.card)
                                .clipShape(Capsule())
                            Spacer()
                            Text("\(Int(store.progressFraction * 100))% complete")
                                .font(.caption.weight(.semibold))
                        }

                        Text("Daily Tilāwa & Adhkār")
                            .font(.largeTitle.bold())
                            .foregroundStyle(HumTheme.ink)
                        Text("Daily Quran Recitation & Prayers")
                            .font(.subheadline)
                            .foregroundStyle(HumTheme.ink.opacity(0.85))

                        ProgressView(value: store.progressFraction)
                            .tint(HumTheme.ink)

                        Text("\(store.pagesCompleted) / \(KhatamStore.totalPages) pages · Page \(store.plan.currentPage)")
                            .font(.caption)
                            .foregroundStyle(HumTheme.ink.opacity(0.8))

                        HStack(spacing: 10) {
                            Button("Open Today’s Portion") {
                                selectedTab = 1
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(HumTheme.card)
                            .foregroundStyle(HumTheme.ink)

                            Button("Mark \(store.pagesPerPrayer) Done") {
                                store.markPagesComplete(store.pagesPerPrayer)
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(HumTheme.mint)
                            .foregroundStyle(HumTheme.ink)
                        }
                    }
                    .padding(18)
                    .background(HumTheme.accent)
                    .clipShape(RoundedRectangle(cornerRadius: 20))
                    .overlay(RoundedRectangle(cornerRadius: 20).stroke(HumTheme.accentDeep, lineWidth: 1))

                    // Ayah Identify / Voice Search
                    AyahIdentifyView { page in
                        store.setBookmark(page: page)
                        selectedTab = 1
                    }

                    // Day-prior Fasting Reminders
                    if !fastingReminders.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            ForEach(fastingReminders) { rem in
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(rem.timing.uppercased())
                                        .font(.caption2.weight(.bold))
                                        .foregroundStyle(HumTheme.mintDeep)
                                    Text(rem.title)
                                        .font(.headline)
                                        .foregroundStyle(HumTheme.ink)
                                    Text(rem.subtitle)
                                        .font(.subheadline)
                                        .foregroundStyle(HumTheme.muted)
                                }
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(16)
                        .background(HumTheme.hill)
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                    }

                    // Prayer Rhythm
                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text("Prayer Rhythm · \(store.prayerSettings.cityName)")
                                .font(.headline)
                            Spacer()
                            Button("Times & Qibla") {
                                selectedTab = 4
                            }
                            .font(.caption.weight(.semibold))
                        }

                        ForEach(PrayerKey.allCases) { key in
                            HStack {
                                Text(key.label)
                                    .font(.subheadline.weight(.semibold))
                                Spacer()
                                if let t = prayerTimes[key] {
                                    Text(Self.timeFmt.string(from: t))
                                        .font(.subheadline.monospacedDigit())
                                        .foregroundStyle(HumTheme.muted)
                                }
                            }
                            .padding(.vertical, 4)
                        }
                    }
                    .padding(16)
                    .background(HumTheme.card)
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                    .overlay(RoundedRectangle(cornerRadius: 16).stroke(HumTheme.rule, lineWidth: 1))
                }
                .padding()
            }
            .background(HumTheme.paper.ignoresSafeArea())
            .navigationTitle("Today")
            #if os(iOS)
            .navigationBarTitleDisplayMode(.inline)
            #endif
        }
    }
}
