import Foundation

public struct ChapterMeta: Codable, Identifiable, Hashable {
    public let id: Int
    public let nameSimple: String
    public let nameArabic: String
    public let translatedName: String
    public let versesCount: Int
    public let revelationPlace: String
    public let bismillahPre: Bool
    public let pages: [Int]
}

public struct PageIndexEntry: Codable, Hashable {
    public let p: Int
    public let j: Int
    public let h: Int
    public let s: Int
    public let a: Int
    public let eS: Int
    public let eA: Int
    public let c: Int
}

public struct CompactVerse: Codable, Identifiable, Hashable {
    public let id: Int
    public let k: String
    public let s: Int
    public let a: Int
    public let p: Int
    public let j: Int
    public let h: Int
    public let r: Int
    public let t: String
    public let ti: String?
    public let w: [[String]]?
}

public enum KhatamPacePreset: String, Codable, CaseIterable, Identifiable {
    case fifteen = "15d"
    case thirty = "30d"
    case sixty = "60d"
    case custom = "custom"
    case open = "open"

    public var id: String { rawValue }
    public var label: String {
        switch self {
        case .fifteen: return "15 Days"
        case .thirty: return "30 Days"
        case .sixty: return "60 Days"
        case .custom: return "Custom"
        case .open: return "Open Pace"
        }
    }
    public var defaultPagesPerDay: Int {
        switch self {
        case .fifteen: return 40
        case .thirty: return 20
        case .sixty: return 10
        case .custom: return 5
        case .open: return 4
        }
    }
}

public enum QuranScript: String, Codable, CaseIterable {
    case uthmani
    case indopak
}

public enum MushafStyle: String, Codable, CaseIterable, Identifiable {
    case madani
    case parchment
    case indopak
    case night

    public var id: String { rawValue }
    public var label: String {
        switch self {
        case .madani: return "Madani Paper"
        case .parchment: return "Classic Parchment"
        case .indopak: return "IndoPak Framed"
        case .night: return "Night Sanctuary"
        }
    }
}

public enum PrayerKey: String, Codable, CaseIterable, Identifiable {
    case fajr, dhuhr, asr, maghrib, isha
    public var id: String { rawValue }
    public var label: String {
        switch self {
        case .fajr: return "Fajr"
        case .dhuhr: return "Dhuhr"
        case .asr: return "Asr"
        case .maghrib: return "Maghrib"
        case .isha: return "Isha"
        }
    }
}

public enum DhikrCategory: String, Codable, CaseIterable, Identifiable {
    case morning
    case evening
    case afterPrayer = "after-prayer"
    case bedtime
    case sunnahHabits = "sunnah-habits"

    public var id: String { rawValue }
    public var label: String {
        switch self {
        case .morning: return "Morning (Ṣabāḥ)"
        case .evening: return "Evening (Masāʾ)"
        case .afterPrayer: return "After Prayer"
        case .bedtime: return "Before Sleep"
        case .sunnahHabits: return "Sunnah Habits"
        }
    }
}

public struct DhikrItem: Identifiable, Hashable {
    public let id: String
    public let category: DhikrCategory
    public let title: String
    public let bismillah: Bool
    public let arabic: String
    public let transliteration: String
    public let translation: String
    public let reference: String
    public let targetCount: Int
}

public struct KhatamLogEntry: Codable, Identifiable {
    public let id: String
    public let number: Int
    public let startedAt: String
    public let completedAt: String
    public let totalDays: Int
    public let preset: KhatamPacePreset
}

public struct KhatamPlan: Codable {
    public var preset: KhatamPacePreset = .thirty
    public var pagesPerDay: Int = 20
    public var splitAcrossPrayers: Bool = true
    public var currentPage: Int = 1
    public var dailyPagesCompleted: [String: Int] = [:]
    public var prayerSlotsDone: [String: [PrayerKey]] = [:]
    public var startedAt: String = ""
    public var script: QuranScript = .uthmani
    public var mushafStyle: MushafStyle = .madani
    public var arabicFontSize: Double = 26
    public var showFastingReminders: Bool = true
}

public enum CalculationMethodKind: String, Codable, CaseIterable, Identifiable {
    case muslimWorldLeague = "MuslimWorldLeague"
    case ummAlQura = "UmmAlQura"
    case karachi = "Karachi"
    case egyptian = "Egyptian"
    case northAmerica = "NorthAmerica"
    case dubai = "Dubai"
    case singapore = "Singapore"

    public var id: String { rawValue }
    public var label: String {
        switch self {
        case .muslimWorldLeague: return "Muslim World League"
        case .ummAlQura: return "Umm al-Qura (Makkah)"
        case .karachi: return "Karachi"
        case .egyptian: return "Egyptian General Authority"
        case .northAmerica: return "ISNA (North America)"
        case .dubai: return "Dubai"
        case .singapore: return "Singapore / MUIS"
        }
    }

    public var angles: (fajr: Double, isha: Double, ishaMinutesAfterMaghrib: Double?) {
        switch self {
        case .muslimWorldLeague: return (18.0, 17.0, nil)
        case .ummAlQura: return (18.5, 0.0, 90.0)
        case .karachi: return (18.0, 18.0, nil)
        case .egyptian: return (19.5, 17.5, nil)
        case .northAmerica: return (15.0, 15.0, nil)
        case .dubai: return (18.2, 18.2, nil)
        case .singapore: return (20.0, 18.0, nil)
        }
    }
}

public struct PrayerSettings: Codable {
    public var cityName: String = "Makkah"
    public var latitude: Double = 21.4225
    public var longitude: Double = 39.8262
    public var method: CalculationMethodKind = .ummAlQura
    public var hanafiAsr: Bool = false
}

public struct CityPreset: Identifiable {
    public let id = UUID()
    public let name: String
    public let latitude: Double
    public let longitude: Double
    public let method: CalculationMethodKind

    public static let all: [CityPreset] = [
        CityPreset(name: "Makkah", latitude: 21.4225, longitude: 39.8262, method: .ummAlQura),
        CityPreset(name: "Madinah", latitude: 24.4672, longitude: 39.6111, method: .ummAlQura),
        CityPreset(name: "Kozhikode", latitude: 11.2588, longitude: 75.7804, method: .muslimWorldLeague),
        CityPreset(name: "Mumbai", latitude: 19.0760, longitude: 72.8777, method: .karachi),
        CityPreset(name: "Dubai", latitude: 25.2048, longitude: 55.2708, method: .dubai),
        CityPreset(name: "London", latitude: 51.5072, longitude: -0.1276, method: .muslimWorldLeague),
        CityPreset(name: "New York", latitude: 40.7128, longitude: -74.0060, method: .northAmerica),
        CityPreset(name: "Kuala Lumpur", latitude: 3.1390, longitude: 101.6869, method: .singapore),
    ]
}
