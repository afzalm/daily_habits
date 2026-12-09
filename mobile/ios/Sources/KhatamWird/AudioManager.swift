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

    private var player: AVAudioPlayer?
    private var playTask: Task<Void, Never>?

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
}
