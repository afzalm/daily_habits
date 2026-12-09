# Quran Daily — Native Mobile Apps (`mobility` branch)

Native **Android (Kotlin + Jetpack Compose)** and **iOS (Swift + SwiftUI)** apps sharing the exact same offline Quran Foundation bundle (`public/data/quran/`), self-hosted Adhkār audio (`public/audio/dhikr/`), and Mushaf fonts (`public/fonts/`).

## 1. Android (Kotlin + Jetpack Compose)
- **Path:** `mobile/android/`
- **Package:** `com.thauba.daily`
- **Assets:** `app/build.gradle.kts` maps `../../../public/data`, `../../../public/audio`, and `../../../public/fonts` directly into `assets.srcDirs` (zero duplication).
- **Open & Run:** Open `mobile/android` in **Android Studio** and run on an emulator or device.

## 2. iOS (Swift + SwiftUI)
- **Path:** `mobile/ios/`
- **Swift Package:** `Package.swift` (`KhatamWirdCore` target)
- **Preconfigured iOS App (XcodeGen):** `mobile/ios/project.yml` + `mobile/ios/App/QuranDailyApp.swift` already wire `KhatamWirdCore`, `NSMicrophoneUsageDescription`, `NSLocationWhenInUseUsageDescription`, and all offline assets (`public/data/quran`, `public/audio/dhikr`, `public/fonts`).
- **Open & Run (once Xcode is installed):**
  ```bash
  brew install xcodegen
  cd mobile/ios && xcodegen generate && open QuranDaily.xcodeproj
  ```
- **Verify compilation on macOS:**
  ```bash
  cd mobile/ios && swift build
  ```

## Shared Native Features
- **Today:** Daily Tilāwa & Adhkār hero, Khatam progress bar, day-prior Sunnah/Nafl fasting reminders, and offline prayer times.
- **Read Mushaf:** Uthmani & IndoPak scripts, 4 visual styles (*Madani Paper*, *Classic Parchment*, *IndoPak Framed*, *Night Sanctuary*), tap-a-word meaning/transliteration, and *Duʿāʾ Khatm al-Qurʾān* after Page 604.
- **Daily Adhkār:** Morning, Evening, After Prayer, Before Sleep, Sunnah Habits, **Play All** with **Continue / Play from Start** checkpoint, `A-`/`A+` font sizing, and persistent **GlobalAudioBar** across tab switches.
- **Khatam Plan:** Pacing presets, 5-prayer split, bookmark jump, and completion log.
- **Prayer & Qibla:** Offline astronomical prayer times, 14-day Sunnah fasting calendar, and **native magnetometer Qibla compass** (`SensorManager` on Android, `CoreLocation` `CLHeading` on iOS).
