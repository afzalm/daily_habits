import SwiftUI

public struct KhatamPlanView: View {
    @EnvironmentObject private var store: KhatamStore

    public init() {}

    public var body: some View {
        NavigationStack {
            Form {
                Section("Khatam Pace") {
                    Picker("Pace", selection: Binding(
                        get: { store.plan.preset },
                        set: { store.setPace($0) }
                    )) {
                        ForEach(KhatamPacePreset.allCases) { p in
                            Text(p.label).tag(p)
                        }
                    }
                    .pickerStyle(.segmented)

                    Stepper("Pages per day: \(store.plan.pagesPerDay)", value: $store.plan.pagesPerDay, in: 1...120)
                    Toggle("Split across 5 prayers (\(store.pagesPerPrayer)/prayer)", isOn: $store.plan.splitAcrossPrayers)
                }

                Section("Bookmark") {
                    Stepper("Current Page: \(store.plan.currentPage)", value: Binding(
                        get: { store.plan.currentPage },
                        set: { store.setBookmark(page: $0) }
                    ), in: 1...KhatamStore.totalPages)
                }

                Section("Completed Khatams (\(store.log.count))") {
                    if store.log.isEmpty {
                        Text("Completed Khatams will be logged here once you reach Page 604.")
                            .foregroundStyle(HumTheme.muted)
                    } else {
                        ForEach(store.log) { entry in
                            HStack {
                                Text("Khatam #\(entry.number)")
                                Spacer()
                                Text("\(entry.totalDays) days")
                                    .foregroundStyle(HumTheme.muted)
                            }
                        }
                    }
                }
            }
            .navigationTitle("Khatam Plan")
        }
    }
}
