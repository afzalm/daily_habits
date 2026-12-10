import Foundation
import CoreLocation

@MainActor
public final class QiblaManager: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published public var headingDegrees: Double = 0
    @Published public var qiblaBearing: Double = 292.0
    @Published public var lastLatitude: Double?
    @Published public var lastLongitude: Double?

    private let manager = CLLocationManager()

    public override init() {
        super.init()
        manager.delegate = self
        manager.headingFilter = 1
    }

    public func startUpdating(latitude: Double, longitude: Double) {
        qiblaBearing = PrayerCalculator.qiblaBearing(latitude: latitude, longitude: longitude)
        #if os(iOS)
        manager.requestWhenInUseAuthorization()
        if CLLocationManager.headingAvailable() {
            manager.startUpdatingHeading()
        }
        #endif
    }

    public func requestCurrentLocation() {
        manager.requestWhenInUseAuthorization()
        manager.requestLocation()
    }

    nonisolated public func locationManager(_ manager: CLLocationManager, didUpdateHeading newHeading: CLHeading) {
        let deg = newHeading.trueHeading >= 0 ? newHeading.trueHeading : newHeading.magneticHeading
        Task { @MainActor in
            self.headingDegrees = deg
        }
    }

    nonisolated public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let loc = locations.last else { return }
        Task { @MainActor in
            self.lastLatitude = loc.coordinate.latitude
            self.lastLongitude = loc.coordinate.longitude
            self.qiblaBearing = PrayerCalculator.qiblaBearing(
                latitude: loc.coordinate.latitude,
                longitude: loc.coordinate.longitude
            )
        }
    }

    nonisolated public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        // Non-fatal; manual city presets remain available
    }
}
