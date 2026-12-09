import SwiftUI
import KhatamWirdCore

@main
struct QuranDailyApp: App {
    @StateObject private var store = KhatamStore()
    @StateObject private var audio = AudioManager()
    @StateObject private var identify = AyahIdentifyManager()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(store)
                .environmentObject(audio)
                .environmentObject(identify)
        }
    }
}
