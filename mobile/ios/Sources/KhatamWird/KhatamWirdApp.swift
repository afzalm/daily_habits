import SwiftUI

public struct KhatamWirdRootApp: App {
    @StateObject private var store = KhatamStore()
    @StateObject private var audio = AudioManager()
    @StateObject private var identify = AyahIdentifyManager()

    public init() {}

    public var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(store)
                .environmentObject(audio)
                .environmentObject(identify)
        }
    }
}
