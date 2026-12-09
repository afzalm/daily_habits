import Foundation
import AVFoundation

@MainActor
public final class AudioManager: NSObject, ObservableObject, AVAudioPlayerDelegate {
    @Published public var playingId: String?
    @Published public var playingTitle: String = ""
    @Published public var isPlayingAll: Bool = false
    @Published public var currentRepeat: Int = 0
    @Published public var currentTarget: Int = 0
    @Published public var checkpoint: (category: DhikrCategory, itemId: String, repeatCount: Int, target: Int)?

    @Published public var qariIsPlaying: Bool = false
    @Published public var qariVerseKey: String?
    @Published public var qariReciterId: String = "Husary_128kbps"
    @Published public var qariError: String?

    public static let qariReciters: [(id: String, name: String)] = [
        ("Husary_128kbps", "Al-Husary"),
        ("Minshawy_Murattal_128kbps", "Al-Minshawi"),
        ("Alafasy_128kbps", "Alafasy"),
    ]

    private var player: AVAudioPlayer?
    private var playTask: Task<Void, Never>?
    private var qariPlayer: AVAudioPlayer?
    private var qariTask: Task<Void, Never>?

    public func stop(preserveCheckpoint: Bool = true) {
        playTask?.cancel()
        playTask = nil
        player?.stop()
        player = nil
        playingId = nil
        playingTitle = ""
        isPlayingAll = false
        currentRepeat = 0
        currentTarget = 0
        if !preserveCheckpoint {
            checkpoint = nil
        }
    }

    public func togglePlay(item: DhikrItem) {
        if playingId == item.id && !isPlayingAll {
            stop(preserveCheckpoint: true)
            return
        }
        stop(preserveCheckpoint: true)
        playingId = item.id
        playingTitle = item.title
        playTask = Task {
            try? await Task.sleep(nanoseconds: 1_000_000_000)
            guard !Task.isCancelled else { return }
            await playClip(for: item.id)
            if !Task.isCancelled {
                playingId = nil
                playingTitle = ""
            }
        }
    }

    public func playAll(items: [DhikrItem], resume: Bool, onRepeat: @escaping (DhikrItem) -> Void) {
        if isPlayingAll {
            stop(preserveCheckpoint: true)
            return
        }
        stop(preserveCheckpoint: true)
        isPlayingAll = true

        let startIdx: Int
        let startRep: Int
        if resume, let cp = checkpoint, let idx = items.firstIndex(where: { $0.id == cp.itemId }) {
            startIdx = idx
            startRep = cp.repeatCount
        } else {
            startIdx = 0
            startRep = 1
        }

        playTask = Task {
            try? await Task.sleep(nanoseconds: 1_000_000_000)
            for idx in startIdx..<items.count {
                if Task.isCancelled { break }
                let item = items[idx]
                playingId = item.id
                playingTitle = item.title
                let reps = max(1, item.targetCount)
                currentTarget = reps
                let firstRep = (idx == startIdx) ? min(reps, startRep) : 1

                for r in firstRep...reps {
                    if Task.isCancelled { break }
                    currentRepeat = r
                    checkpoint = (item.category, item.id, r, reps)
                    await playClip(for: item.id)
                    if Task.isCancelled { break }
                    onRepeat(item)
                    if r < reps {
                        checkpoint = (item.category, item.id, r + 1, reps)
                        try? await Task.sleep(nanoseconds: 350_000_000)
                    }
                }
                if !Task.isCancelled {
                    try? await Task.sleep(nanoseconds: 700_000_000)
                }
            }
            if !Task.isCancelled {
                checkpoint = nil
                stop(preserveCheckpoint: false)
            }
        }
    }

    private func playClip(for id: String) async {
        // Looks up self-hosted MP3 in bundled dhikr audio folder
        guard let url = Bundle.main.url(forResource: id, withExtension: "mp3", subdirectory: "audio/dhikr") else {
            try? await Task.sleep(nanoseconds: 1_200_000_000)
            return
        }
        guard let audio = try? AVAudioPlayer(contentsOf: url) else { return }
        player = audio
        audio.prepareToPlay()
        audio.play()
        while audio.isPlaying && !Task.isCancelled {
            try? await Task.sleep(nanoseconds: 150_000_000)
        }
    }

    public func stopQari() {
        qariTask?.cancel()
        qariTask = nil
        qariPlayer?.stop()
        qariPlayer = nil
        qariIsPlaying = false
        qariVerseKey = nil
    }

    public func playQariVerses(_ verses: [CompactVerse], fromIndex: Int = 0) {
        guard !verses.isEmpty else { return }
        stopQari()
        qariError = nil
        let startIdx = max(0, min(fromIndex, verses.count - 1))
        qariIsPlaying = true

        qariTask = Task {
            for idx in startIdx..<verses.count {
                if Task.isCancelled { break }
                let v = verses[idx]
                qariVerseKey = v.k
                let s = String(format: "%03d", v.s)
                let a = String(format: "%03d", v.a)
                let urlStr = "https://everyayah.com/data/\(qariReciterId)/\(s)\(a).mp3"
                let cacheName = "\(qariReciterId)_\(v.s)_\(v.a).mp3"
                let ok = await playRemoteOrCached(urlString: urlStr, cacheName: cacheName)
                if !ok && !Task.isCancelled {
                    qariError = "Could not load recitation for \(v.k). Check internet connection."
                    break
                }
            }
            if !Task.isCancelled {
                qariIsPlaying = false
                qariVerseKey = nil
            }
        }
    }

    public func playWord(surah: Int, ayah: Int, position: Int) {
        qariError = nil
        Task {
            let s = String(format: "%03d", surah)
            let a = String(format: "%03d", ayah)
            let p = String(format: "%03d", position)
            let urlStr = "https://audio.qurancdn.com/wbw/\(s)_\(a)_\(p).mp3"
            let cacheName = "wbw_\(surah)_\(ayah)_\(position).mp3"
            _ = await playRemoteOrCached(urlString: urlStr, cacheName: cacheName)
        }
    }

    private func playRemoteOrCached(urlString: String, cacheName: String) async -> Bool {
        guard let url = URL(string: urlString),
              let cachesDir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first else {
            return false
        }
        let dir = cachesDir.appendingPathComponent("qari-audio", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let localUrl = dir.appendingPathComponent(cacheName)

        if !FileManager.default.fileExists(atPath: localUrl.path) {
            guard let (data, _) = try? await URLSession.shared.data(from: url), !data.isEmpty else {
                return false
            }
            try? data.write(to: localUrl)
        }

        guard !Task.isCancelled, let audio = try? AVAudioPlayer(contentsOf: localUrl) else {
            return false
        }
        qariPlayer = audio
        audio.prepareToPlay()
        audio.play()
        while audio.isPlaying && !Task.isCancelled {
            try? await Task.sleep(nanoseconds: 120_000_000)
        }
        return true
    }
}
