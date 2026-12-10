import Foundation
import Combine

@MainActor
public final class KhatamStore: ObservableObject {
    public static let totalPages = 604

    @Published public var plan: KhatamPlan
    @Published public var log: [KhatamLogEntry]
    @Published public var prayerSettings: PrayerSettings
    @Published public var dhikrCounts: [String: Int]
    @Published public var chapters: [ChapterMeta] = []
    @Published public var pagesIndex: [PageIndexEntry] = []

    private let planKey = "khatam_ios_plan_v1"
    private let logKey = "khatam_ios_log_v1"
    private let prayerKey = "khatam_ios_prayer_v1"
    private let dhikrKey = "khatam_ios_dhikr_v1"
    private let dhikrDateKey = "khatam_ios_dhikr_date_v1"
    private var juzCache: [Int: [CompactVerse]] = [:]

    public init() {
        let ud = UserDefaults.standard
        if let d = ud.data(forKey: planKey), let p = try? JSONDecoder().decode(KhatamPlan.self, from: d) {
            self.plan = p
        } else {
            var p = KhatamPlan()
            p.startedAt = Self.todayIso()
            self.plan = p
        }

        if let d = ud.data(forKey: logKey), let l = try? JSONDecoder().decode([KhatamLogEntry].self, from: d) {
            self.log = l
        } else {
            self.log = []
        }

        if let d = ud.data(forKey: prayerKey), let ps = try? JSONDecoder().decode(PrayerSettings.self, from: d) {
            self.prayerSettings = ps
        } else {
            self.prayerSettings = PrayerSettings()
        }

        let today = Self.todayIso()
        if ud.string(forKey: dhikrDateKey) == today,
           let d = ud.data(forKey: dhikrKey),
           let dc = try? JSONDecoder().decode([String: Int].self, from: d) {
            self.dhikrCounts = dc
        } else {
            self.dhikrCounts = [:]
            ud.set(today, forKey: dhikrDateKey)
        }

        loadBundleIndex()
    }

    public static func todayIso() -> String {
        let fmt = DateFormatter()
        fmt.dateFormat = "yyyy-MM-dd"
        return fmt.string(from: Date())
    }

    private func savePlan() {
        if let d = try? JSONEncoder().encode(plan) {
            UserDefaults.standard.set(d, forKey: planKey)
        }
    }

    private func savePrayer() {
        if let d = try? JSONEncoder().encode(prayerSettings) {
            UserDefaults.standard.set(d, forKey: prayerKey)
        }
    }

    private func saveDhikr() {
        UserDefaults.standard.set(Self.todayIso(), forKey: dhikrDateKey)
        if let d = try? JSONEncoder().encode(dhikrCounts) {
            UserDefaults.standard.set(d, forKey: dhikrKey)
        }
    }

    public var pagesCompleted: Int {
        max(0, min(Self.totalPages, plan.currentPage - 1))
    }

    public var progressFraction: Double {
        Double(pagesCompleted) / Double(Self.totalPages)
    }

    public var pagesPerPrayer: Int {
        max(1, Int(ceil(Double(plan.pagesPerDay) / 5.0)))
    }

    public var todayDonePages: Int {
        plan.dailyPagesCompleted[Self.todayIso()] ?? 0
    }

    public func setPace(_ preset: KhatamPacePreset, customPages: Int? = nil) {
        plan.preset = preset
        plan.pagesPerDay = preset == .custom ? max(1, min(120, customPages ?? plan.pagesPerDay)) : preset.defaultPagesPerDay
        savePlan()
    }

    public func markPagesComplete(_ count: Int, prayer: PrayerKey? = nil) {
        let today = Self.todayIso()
        plan.dailyPagesCompleted[today, default: 0] += max(1, count)
        if let prayer {
            var slots = plan.prayerSlotsDone[today] ?? []
            if !slots.contains(prayer) {
                slots.append(prayer)
                plan.prayerSlotsDone[today] = slots
            }
        }
        plan.currentPage = min(Self.totalPages + 1, plan.currentPage + max(1, count))
        savePlan()
    }

    public func setBookmark(page: Int) {
        plan.currentPage = max(1, min(Self.totalPages, page))
        savePlan()
    }

    public func updatePrayerSettings(_ mutate: (inout PrayerSettings) -> Void) {
        mutate(&prayerSettings)
        savePrayer()
    }

    public func incrementDhikr(_ id: String, target: Int) {
        let cur = dhikrCounts[id] ?? 0
        guard cur < target else { return }
        dhikrCounts[id] = cur + 1
        saveDhikr()
    }

    public func resetDhikrCategory(_ category: DhikrCategory) {
        for item in AdhkarCatalog.items where item.category == category {
            dhikrCounts.removeValue(forKey: item.id)
        }
        saveDhikr()
    }

    private func loadBundleIndex() {
        if let cUrl = Bundle.main.url(forResource: "chapters", withExtension: "json", subdirectory: "quran"),
           let data = try? Data(contentsOf: cUrl),
           let decoded = try? JSONDecoder().decode([ChapterMeta].self, from: data) {
            self.chapters = decoded
        }
        if let pUrl = Bundle.main.url(forResource: "pages-index", withExtension: "json", subdirectory: "quran"),
           let data = try? Data(contentsOf: pUrl),
           let decoded = try? JSONDecoder().decode([PageIndexEntry].self, from: data) {
            self.pagesIndex = decoded
        }
    }

    public func verses(forPage page: Int) -> [CompactVerse] {
        let safePage = max(1, min(Self.totalPages, page))
        let juzNum = pagesIndex.first(where: { $0.p == safePage })?.j ?? 1
        if juzCache[juzNum] == nil,
           let url = Bundle.main.url(forResource: "juz-\(juzNum)", withExtension: "json", subdirectory: "quran"),
           let data = try? Data(contentsOf: url),
           let decoded = try? JSONDecoder().decode([CompactVerse].self, from: data) {
            juzCache[juzNum] = decoded
        }
        return (juzCache[juzNum] ?? []).filter { $0.p == safePage }
    }
}
