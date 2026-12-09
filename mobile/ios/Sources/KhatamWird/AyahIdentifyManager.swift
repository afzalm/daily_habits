import Foundation
import AVFoundation
import WebKit
import Combine

public enum IdentifyStatus: Equatable {
    case idle
    case loading
    case listening
    case error
}

public struct AyahMatch: Identifiable, Equatable {
    public let id: String
    public let surah: Int
    public let ayah: Int
    public let surahName: String
    public let page: Int
    public let arabicText: String
    public let confidence: Double
}

@MainActor
public final class AyahIdentifyManager: NSObject, ObservableObject {
    @Published public private(set) var status: IdentifyStatus = .idle
    @Published public private(set) var errorMessage: String?
    @Published public private(set) var loadFraction: Double = 0
    @Published public private(set) var loadStageLabel: String = "Preparing Ayah Identify…"
    @Published public private(set) var levelDb: Float = -60
    @Published public private(set) var isSpeaking: Bool = false
    @Published public private(set) var matches: [AyahMatch] = []

    private var webView: WKWebView?
    private var booted = false
    private var pendingStart = false
    private var audioEngine: AVAudioEngine?
    private weak var boundStore: KhatamStore?

    public override init() {
        super.init()
    }

    public func startListening(store: KhatamStore) {
        if status == .loading || status == .listening { return }
        boundStore = store
        errorMessage = nil
        loadFraction = 0
        loadStageLabel = "Preparing Ayah Identify…"
        matches = []
        status = .loading

        requestMicPermission { [weak self] granted in
            Task { @MainActor [weak self] in
                guard let self else { return }
                if !granted {
                    self.status = .error
                    self.errorMessage = "Microphone permission is required for Ayah Identify / Voice Search."
                    return
                }
                self.ensureWebView()
                if self.booted {
                    self.invokeBridgeStart()
                } else {
                    self.pendingStart = true
                }
            }
        }
    }

    public func stopListening() {
        pendingStart = false
        stopAudioEngine()
        webView?.evaluateJavaScript("window.tilawaBridge && window.tilawaBridge.stop();", completionHandler: nil)
        if status != .error {
            status = .idle
        }
    }

    public func clearMatches() {
        matches = []
    }

    private func requestMicPermission(completion: @escaping (Bool) -> Void) {
        switch AVCaptureDevice.authorizationStatus(for: .audio) {
        case .authorized:
            completion(true)
        case .notDetermined:
            AVCaptureDevice.requestAccess(for: .audio) { granted in
                completion(granted)
            }
        default:
            completion(false)
        }
    }

    private func ensureWebView() {
        if webView != nil { return }

        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "tilawa")
        config.setURLSchemeHandler(TilawaBundleSchemeHandler(), forURLScheme: "tilawa-app")

        let wv = WKWebView(frame: .zero, configuration: config)
        if let url = URL(string: "tilawa-app://localhost/index.html") {
            wv.load(URLRequest(url: url))
        }
        webView = wv
    }

    private func invokeBridgeStart() {
        let js = "window.tilawaBridge.start({ wasmPaths: 'https://tilawa.dev/v2/runtime/ort/' });"
        webView?.evaluateJavaScript(js, completionHandler: nil)
    }

    private func handleBridgeMessage(_ raw: String) {
        guard let data = raw.data(using: .utf8),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let type = obj["type"] as? String else { return }

        switch type {
        case "booted":
            booted = true
            if pendingStart {
                pendingStart = false
                invokeBridgeStart()
            }
        case "progress":
            let frac = (obj["fraction"] as? Double) ?? 0
            loadFraction = min(1, max(0, frac))
            let fromCache = (obj["fromCache"] as? Bool) ?? false
            let stage = (obj["stage"] as? String) ?? ""
            if fromCache {
                loadStageLabel = "Loading cached voice model…"
            } else if stage == "model" {
                loadStageLabel = "Downloading voice model (cached 7 days)…"
            } else if stage == "reference" {
                loadStageLabel = "Loading Quran reference index…"
            } else {
                loadStageLabel = "Initializing voice engine…"
            }
        case "ready":
            status = .listening
            startAudioEngine()
        case "matches":
            guard let arr = obj["candidates"] as? [[String: Any]] else { return }
            let resolved: [AyahMatch] = arr.compactMap { item in
                guard let surah = item["surah"] as? Int,
                      let ayah = item["ayah"] as? Int else { return nil }
                let confidence = (item["confidence"] as? Double) ?? 0
                return resolveAyah(surah: surah, ayah: ayah, confidence: confidence)
            }
            if !resolved.isEmpty {
                matches = resolved
            }
        case "error":
            stopAudioEngine()
            status = .error
            errorMessage = (obj["message"] as? String) ?? "Voice recognition error"
        case "stopped":
            if status == .listening || status == .loading {
                status = .idle
            }
        default:
            break
        }
    }

    private func resolveAyah(surah: Int, ayah: Int, confidence: Double) -> AyahMatch {
        let store = boundStore
        let chapter = store?.chapters.first(where: { $0.id == surah })
        let pageEntry = store?.pagesIndex.first(where: { entry in
            compareRef(surah, ayah, entry.s, entry.a) >= 0 &&
            compareRef(surah, ayah, entry.eS, entry.eA) <= 0
        })
        let page = pageEntry?.p ?? chapter?.pages.first ?? 1
        let arabicText = store?.verses(forPage: page).first(where: { $0.s == surah && $0.a == ayah })?.t ?? ""
        return AyahMatch(
            id: "\(surah):\(ayah)",
            surah: surah,
            ayah: ayah,
            surahName: chapter?.nameSimple ?? "Surah \(surah)",
            page: page,
            arabicText: arabicText,
            confidence: confidence
        )
    }

    private func compareRef(_ s1: Int, _ a1: Int, _ s2: Int, _ a2: Int) -> Int {
        s1 != s2 ? s1 - s2 : a1 - a2
    }

    private func startAudioEngine() {
        stopAudioEngine()

        #if os(iOS)
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playAndRecord, mode: .measurement, options: [.defaultToSpeaker, .allowBluetooth])
            try session.setActive(true)
        } catch {
            status = .error
            errorMessage = "Could not activate audio session: \(error.localizedDescription)"
            return
        }
        #endif

        let engine = AVAudioEngine()
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        let sampleRate = Int(format.sampleRate)

        input.installTap(onBus: 0, bufferSize: 2048, format: format) { [weak self] buffer, _ in
            guard let channelData = buffer.floatChannelData?[0] else { return }
            let count = Int(buffer.frameLength)
            guard count > 0 else { return }

            var sumSq: Double = 0
            for i in 0..<count {
                let s = Double(channelData[i])
                sumSq += s * s
            }
            let rms = sqrt(sumSq / Double(count))
            let db: Float = rms > 1e-6 ? Float(max(-60.0, min(0.0, 20.0 * log10(rms)))) : -60

            let rawBytes = Data(bytes: channelData, count: count * MemoryLayout<Float>.size)
            let b64 = rawBytes.base64EncodedString()

            Task { @MainActor [weak self] in
                guard let self, self.status == .listening else { return }
                self.levelDb = db
                self.isSpeaking = db > -45
                self.webView?.evaluateJavaScript(
                    "window.tilawaBridge && window.tilawaBridge.pushAudioBase64('\(b64)', \(sampleRate));",
                    completionHandler: nil
                )
            }
        }

        do {
            try engine.start()
            audioEngine = engine
        } catch {
            status = .error
            errorMessage = "Could not start microphone: \(error.localizedDescription)"
        }
    }

    private func stopAudioEngine() {
        audioEngine?.inputNode.removeTap(onBus: 0)
        audioEngine?.stop()
        audioEngine = nil
        levelDb = -60
        isSpeaking = false
    }
}

extension AyahIdentifyManager: WKScriptMessageHandler {
    nonisolated public func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) {
        guard let body = message.body as? String else { return }
        Task { @MainActor [weak self] in
            self?.handleBridgeMessage(body)
        }
    }
}

private final class TilawaBundleSchemeHandler: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(NSError(domain: "TilawaBundle", code: 404))
            return
        }

        let name = url.lastPathComponent.isEmpty ? "index.html" : url.lastPathComponent
        let ext = (name as NSString).pathExtension
        let base = (name as NSString).deletingPathExtension

        guard let fileUrl = Bundle.module.url(
            forResource: base,
            withExtension: ext,
            subdirectory: "tilawa-bridge"
        ), let data = try? Data(contentsOf: fileUrl) else {
            urlSchemeTask.didFailWithError(NSError(domain: "TilawaBundle", code: 404))
            return
        }

        let mime = ext == "js" ? "application/javascript" : "text/html"
        let response = URLResponse(
            url: url,
            mimeType: mime,
            expectedContentLength: data.count,
            textEncodingName: "utf-8"
        )
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}
}
