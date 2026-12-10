package com.thauba.daily.voice

import android.annotation.SuppressLint
import android.content.Context
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.Handler
import android.os.Looper
import android.util.Base64
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.webkit.WebViewAssetLoader
import com.thauba.daily.data.KhatamStore
import org.json.JSONObject
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.concurrent.thread
import kotlin.math.log10
import kotlin.math.sqrt

enum class IdentifyStatus { IDLE, LOADING, LISTENING, ERROR }

data class AyahMatch(
    val surah: Int,
    val ayah: Int,
    val surahName: String,
    val page: Int,
    val arabicText: String,
    val confidence: Double,
)

class AyahIdentifyEngine(
    private val context: Context,
    private val store: KhatamStore,
) {
    var status by mutableStateOf(IdentifyStatus.IDLE)
        private set
    var errorMessage by mutableStateOf<String?>(null)
        private set
    var loadFraction by mutableFloatStateOf(0f)
        private set
    var loadStageLabel by mutableStateOf("Preparing Ayah Identify…")
        private set
    var levelDb by mutableFloatStateOf(-60f)
        private set
    var isSpeaking by mutableStateOf(false)
        private set
    var matches by mutableStateOf<List<AyahMatch>>(emptyList())
        private set

    private val mainHandler = Handler(Looper.getMainLooper())
    private var webView: WebView? = null
    private var booted = false
    private var pendingStart = false
    private var audioThread: Thread? = null

    @Volatile
    private var recording = false

    @SuppressLint("SetJavaScriptEnabled")
    fun getOrCreateWebView(hostContext: Context = context): WebView {
        webView?.let { return it }

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()

        val wv = WebView(hostContext)
        wv.settings.javaScriptEnabled = true
        wv.settings.domStorageEnabled = true
        wv.settings.databaseEnabled = true
        wv.settings.allowFileAccess = false

        wv.addJavascriptInterface(object {
            @JavascriptInterface
            fun onMessage(raw: String) {
                mainHandler.post { handleBridgeMessage(raw) }
            }
        }, "AndroidTilawa")

        wv.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                if (consoleMessage?.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    val msg = consoleMessage.message()
                    mainHandler.post {
                        if (status == IdentifyStatus.LOADING && errorMessage == null) {
                            errorMessage = msg
                        }
                    }
                }
                return true
            }
        }

        wv.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest,
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?,
            ) {
                if (request?.isForMainFrame == true) {
                    mainHandler.post {
                        status = IdentifyStatus.ERROR
                        errorMessage = "Bridge load error: ${error?.description ?: "unknown"}"
                    }
                }
            }
        }

        wv.loadUrl("https://appassets.androidplatform.net/assets/tilawa-bridge/index.html")
        webView = wv
        return wv
    }

    fun startListening() {
        if (status == IdentifyStatus.LOADING || status == IdentifyStatus.LISTENING) return
        errorMessage = null
        loadFraction = 0f
        loadStageLabel = "Preparing Ayah Identify…"
        matches = emptyList()
        status = IdentifyStatus.LOADING

        mainHandler.post {
            getOrCreateWebView()
            if (booted) {
                invokeBridgeStart()
            } else {
                pendingStart = true
            }
        }
    }

    fun stopListening() {
        pendingStart = false
        stopMicCapture()
        mainHandler.post {
            webView?.evaluateJavascript("window.tilawaBridge && window.tilawaBridge.stop();", null)
        }
        if (status != IdentifyStatus.ERROR) {
            status = IdentifyStatus.IDLE
        }
    }

    fun clearMatches() {
        matches = emptyList()
    }

    fun dispose() {
        stopListening()
        mainHandler.post {
            webView?.destroy()
            webView = null
            booted = false
        }
    }

    private fun invokeBridgeStart() {
        // Let @tilawa/core resolve its versioned ORT runtime (runtime/ort/<ortVersion>/) automatically
        webView?.evaluateJavascript("window.tilawaBridge && window.tilawaBridge.start({});", null)
    }

    private fun handleBridgeMessage(raw: String) {
        val obj = runCatching { JSONObject(raw) }.getOrNull() ?: return
        when (obj.optString("type")) {
            "booted" -> {
                booted = true
                if (pendingStart) {
                    pendingStart = false
                    invokeBridgeStart()
                }
            }
            "progress" -> {
                loadFraction = obj.optDouble("fraction", 0.0).toFloat().coerceIn(0f, 1f)
                val fromCache = obj.optBoolean("fromCache", false)
                val stage = obj.optString("stage", "")
                loadStageLabel = when {
                    fromCache -> "Loading cached voice model…"
                    stage == "model" -> "Downloading voice model (cached 7 days)…"
                    stage == "reference" -> "Loading Quran reference index…"
                    else -> "Initializing voice engine…"
                }
            }
            "ready" -> {
                status = IdentifyStatus.LISTENING
                startMicCapture()
            }
            "matches" -> {
                val arr = obj.optJSONArray("candidates") ?: return
                val next = ArrayList<AyahMatch>(5)
                for (i in 0 until arr.length()) {
                    val item = arr.optJSONObject(i) ?: continue
                    val surah = item.optInt("surah", 1)
                    val ayah = item.optInt("ayah", 1)
                    val confidence = item.optDouble("confidence", 0.0)
                    val resolved = resolveAyah(surah, ayah, confidence)
                    next.add(resolved)
                }
                if (next.isNotEmpty()) {
                    matches = next
                }
            }
            "error" -> {
                stopMicCapture()
                status = IdentifyStatus.ERROR
                errorMessage = obj.optString("message", "Voice recognition error")
            }
            "stopped" -> {
                if (status == IdentifyStatus.LISTENING || status == IdentifyStatus.LOADING) {
                    status = IdentifyStatus.IDLE
                }
            }
        }
    }

    private fun resolveAyah(surah: Int, ayah: Int, confidence: Double): AyahMatch {
        val chapter = store.chapters.find { it.id == surah }
        val pageEntry = store.pagesIndex.find { entry ->
            compareRef(surah, ayah, entry.s, entry.a) >= 0 &&
                compareRef(surah, ayah, entry.eS, entry.eA) <= 0
        }
        val page = pageEntry?.p ?: chapter?.pages?.firstOrNull() ?: 1
        val arabicText = store.versesForPage(page).find { it.s == surah && it.a == ayah }?.t ?: ""
        return AyahMatch(
            surah = surah,
            ayah = ayah,
            surahName = chapter?.nameSimple ?: "Surah $surah",
            page = page,
            arabicText = arabicText,
            confidence = confidence,
        )
    }

    private fun compareRef(s1: Int, a1: Int, s2: Int, a2: Int): Int {
        return if (s1 != s2) s1 - s2 else a1 - a2
    }

    @SuppressLint("MissingPermission")
    private fun startMicCapture() {
        if (recording) return
        val sampleRate = 16000
        val minBuf = AudioRecord.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT,
        )
        if (minBuf <= 0) {
            status = IdentifyStatus.ERROR
            errorMessage = "Microphone buffer unavailable on this device."
            return
        }

        val chunkSamples = 1600 // 100 ms at 16 kHz
        val recorder = runCatching {
            AudioRecord(
                MediaRecorder.AudioSource.MIC,
                sampleRate,
                AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT,
                maxOf(minBuf, chunkSamples * 4),
            )
        }.getOrNull()

        if (recorder == null || recorder.state != AudioRecord.STATE_INITIALIZED) {
            recorder?.release()
            status = IdentifyStatus.ERROR
            errorMessage = "Could not initialize microphone."
            return
        }

        recording = true
        recorder.startRecording()

        audioThread = thread(start = true, name = "AyahIdentifyMic") {
            val pcm = ShortArray(chunkSamples)
            val byteBuf = ByteBuffer.allocate(chunkSamples * 4).order(ByteOrder.LITTLE_ENDIAN)
            try {
                while (recording) {
                    val read = recorder.read(pcm, 0, chunkSamples)
                    if (read <= 0) continue

                    var sumSq = 0.0
                    byteBuf.clear()
                    for (i in 0 until read) {
                        val f = pcm[i] / 32768f
                        sumSq += f * f
                        byteBuf.putFloat(f)
                    }

                    val rms = sqrt(sumSq / read.coerceAtLeast(1))
                    val db = if (rms > 1e-6) (20.0 * log10(rms)).toFloat().coerceIn(-60f, 0f) else -60f
                    val b64 = Base64.encodeToString(byteBuf.array(), 0, read * 4, Base64.NO_WRAP)

                    mainHandler.post {
                        if (!recording) return@post
                        levelDb = db
                        isSpeaking = db > -45f
                        webView?.evaluateJavascript(
                            "window.tilawaBridge && window.tilawaBridge.pushAudioBase64('$b64', $sampleRate);",
                            null,
                        )
                    }
                }
            } finally {
                runCatching { recorder.stop() }
                runCatching { recorder.release() }
            }
        }
    }

    private fun stopMicCapture() {
        recording = false
        audioThread = null
        levelDb = -60f
        isSpeaking = false
    }
}
