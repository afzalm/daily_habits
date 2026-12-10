import SwiftUI

public struct ContentView: View {
    @State private var selectedTab = 0

    public init() {}

    public var body: some View {
        ZStack(alignment: .bottom) {
            TabView(selection: $selectedTab) {
                TodayView(selectedTab: $selectedTab)
                    .tabItem { Label("Today", systemImage: "house.fill") }
                    .tag(0)

                MushafView()
                    .tabItem { Label("Read", systemImage: "book.fill") }
                    .tag(1)

                DhikrView()
                    .tabItem { Label("Dhikr", systemImage: "clock.fill") }
                    .tag(2)

                KhatamPlanView()
                    .tabItem { Label("Khatam", systemImage: "list.bullet") }
                    .tag(3)

                PrayerQiblaView()
                    .tabItem { Label("Prayer", systemImage: "location.north.circle.fill") }
                    .tag(4)
            }
            .tint(HumTheme.mintDeep)

            GlobalAudioBarView()
                .padding(.bottom, 52)
        }
    }
}
