import SwiftUI

public struct PrayerQiblaView: View {
    @EnvironmentObject private var store: KhatamStore
    @StateObject private var qibla = QiblaManager()

    public init() {}

    private var prayerTimes: [PrayerKey: Date] {
        PrayerCalculator.calculateTimes(for: Date(), settings: store.prayerSettings)
    }

    private var upcoming: [UpcomingFastDay] {
        SunnahFastingEngine.upcoming(now: Date(), days: 14)
    }

    private static let timeFmt: DateFormatter = {
        let f = DateFormatter()
        f.timeStyle = .short
        return f
    }()

    public var body: some View {
        NavigationStack {
            List {
                // Native Qibla Compass
                Section("Qibla Compass") {
                    VStack(spacing: 12) {
                        ZStack {
                            Circle()
                                .stroke(HumTheme.rule, lineWidth: 3)
                                .frame(width: 140, height: 140)
                            Image(systemName: "location.north.fill")
                                .font(.system(size: 46))
                                .foregroundStyle(HumTheme.mintDeep)
                                .rotationEffect(.degrees(qibla.qiblaBearing - qibla.headingDegrees))
                        }
                        Text("Qibla: \(Int(qibla.qiblaBearing))° from North · \(store.prayerSettings.cityName)")
                            .font(.subheadline.weight(.semibold))
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 8)
                }

                // Today's Prayer Times
                Section("Prayer Times") {
                    ForEach(PrayerKey.allCases) { key in
                        HStack {
                            Text(key.label)
                            Spacer()
                            if let t = prayerTimes[key] {
                                Text(Self.timeFmt.string(from: t))
                                    .monospacedDigit()
                            }
                        }
                    }
                }

                // Location & Method
                Section("Location & Calculation") {
                    Button("Update My Location") {
                        qibla.requestCurrentLocation()
                    }
                    Picker("City Preset", selection: Binding(
                        get: { store.prayerSettings.cityName },
                        set: { name in
                            if let match = CityPreset.all.first(where: { $0.name == name }) {
                                store.updatePrayerSettings {
                                    $0.cityName = match.name
                                    $0.latitude = match.latitude
                                    $0.longitude = match.longitude
                                    $0.method = match.method
                                }
                                qibla.startUpdating(latitude: match.latitude, longitude: match.longitude)
                            }
                        }
                    )) {
                        ForEach(CityPreset.all) { c in
                            Text(c.name).tag(c.name)
                        }
                    }
                    Picker("Method", selection: Binding(
                        get: { store.prayerSettings.method },
                        set: { m in store.updatePrayerSettings { $0.method = m } }
                    )) {
                        ForEach(CalculationMethodKind.allCases) { m in
                            Text(m.label).tag(m)
                        }
                    }
                }

                // 14-day Sunnah Fasting Calendar
                Section("Sunnah & Nafl Fasting (Next 14 Days)") {
                    Toggle("Day-prior Fasting Reminders", isOn: $store.plan.showFastingReminders)
                    ForEach(upcoming) { day in
                        VStack(alignment: .leading, spacing: 2) {
                            HStack {
                                Text(day.dateLabel)
                                    .font(.subheadline.weight(.semibold))
                                Spacer()
                                Text(day.hijriLabel)
                                    .font(.caption)
                                    .foregroundStyle(HumTheme.muted)
                            }
                            Text(day.titles.joined(separator: ", "))
                                .font(.caption)
                                .foregroundStyle(HumTheme.mintDeep)
                        }
                    }
                }
            }
            .navigationTitle("Prayer & Fasting")
            .onAppear {
                qibla.startUpdating(
                    latitude: store.prayerSettings.latitude,
                    longitude: store.prayerSettings.longitude
                )
            }
            .onChange(of: qibla.lastLatitude) { _, lat in
                if let lat, let lon = qibla.lastLongitude {
                    store.updatePrayerSettings {
                        $0.cityName = "My Location"
                        $0.latitude = lat
                        $0.longitude = lon
                    }
                }
            }
        }
    }
}
