import SwiftUI

public struct KhatamWirdRootApp: App {
    @StateObject private var store = KhatamStore()
    @StateObject private var audio = AudioManager()

    public init() {}

    public var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(store)
                .environmentObject(audio)
        }
    }
}
