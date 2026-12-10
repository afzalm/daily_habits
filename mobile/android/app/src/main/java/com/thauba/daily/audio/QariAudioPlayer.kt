package com.thauba.daily.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.thauba.daily.model.CompactVerse
import kotlinx.coroutines.*
import java.io.File
import java.net.URL

data class ReciterOption(
    val id: String,
    val name: String,
    val style: String,
)

object QariReciters {
    val ALL = listOf(
        ReciterOption("Husary_128kbps", "Al-Husary", "Measured"),
        ReciterOption("Minshawy_Murattal_128kbps", "Al-Minshawi", "Murattal"),
        ReciterOption("Alafasy_128kbps", "Alafasy", "Murattal"),
    )
}

class QariAudioPlayer(private val context: Context) {
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var playJob: Job? = null
    private var wordJob: Job? = null
    private var mediaPlayer: MediaPlayer? = null
    private var wordPlayer: MediaPlayer? = null

    var isPlaying by mutableStateOf(false)
        private set
    var isPlayingWord by mutableStateOf(false)
        private set
    var currentVerseKey by mutableStateOf<String?>(null)
        private set
    var reciterId by mutableStateOf(QariReciters.ALL.first().id)
    var audioError by mutableStateOf<String?>(null)
        private set

    fun buildAyahUrl(reciter: String, surah: Int, ayah: Int): String {
        val s = surah.toString().padStart(3, '0')
        val a = ayah.toString().padStart(3, '0')
        return "https://everyayah.com/data/$reciter/$s$a.mp3"
    }

    fun buildWordUrl(surah: Int, ayah: Int, position: Int): String {
        val s = surah.toString().padStart(3, '0')
        val a = ayah.toString().padStart(3, '0')
        val p = position.toString().padStart(3, '0')
        return "https://audio.qurancdn.com/wbw/${s}_${a}_${p}.mp3"
    }

    fun playVerses(verses: List<CompactVerse>, fromIndex: Int = 0) {
        if (verses.isEmpty()) return
        stop()
        audioError = null
        val startIdx = fromIndex.coerceIn(0, verses.lastIndex)
        isPlaying = true

        playJob = scope.launch {
            try {
                for (i in startIdx until verses.size) {
                    if (!isActive) break
                    val v = verses[i]
                    currentVerseKey = v.k
                    val url = buildAyahUrl(reciterId, v.s, v.a)
                    val cacheKey = "${reciterId}_${v.s}_${v.a}.mp3"
                    val ok = playRemoteOrCached(url, cacheKey, isWord = false)
                    if (!ok && isActive) {
                        audioError = "Could not load recitation for ${v.k}. Check internet connection."
                        break
                    }
                }
            } finally {
                isPlaying = false
                currentVerseKey = null
            }
        }
    }

    fun playWord(surah: Int, ayah: Int, position: Int) {
        stopWord()
        audioError = null
        isPlayingWord = true
        wordJob = scope.launch {
            try {
                val url = buildWordUrl(surah, ayah, position)
                val cacheKey = "wbw_${surah}_${ayah}_${position}.mp3"
                val ok = playRemoteOrCached(url, cacheKey, isWord = true)
                if (!ok && isActive) {
                    audioError = "Word audio unavailable offline."
                }
            } finally {
                isPlayingWord = false
            }
        }
    }

    fun stop() {
        playJob?.cancel()
        playJob = null
        runCatching { mediaPlayer?.stop(); mediaPlayer?.release() }
        mediaPlayer = null
        isPlaying = false
        currentVerseKey = null
    }

    fun stopWord() {
        wordJob?.cancel()
        wordJob = null
        runCatching { wordPlayer?.stop(); wordPlayer?.release() }
        wordPlayer = null
        isPlayingWord = false
    }

    fun dispose() {
        stop()
        stopWord()
        scope.cancel()
    }

    private suspend fun playRemoteOrCached(
        remoteUrl: String,
        cacheFileName: String,
        isWord: Boolean,
    ): Boolean {
        val cacheDir = File(context.cacheDir, "qari-audio").apply { mkdirs() }
        val localFile = File(cacheDir, cacheFileName)

        if (!localFile.exists() || localFile.length() == 0L) {
            val downloaded = withContext(Dispatchers.IO) {
                runCatching {
                    URL(remoteUrl).openStream().use { input ->
                        localFile.outputStream().use { output -> input.copyTo(output) }
                    }
                    true
                }.getOrElse {
                    localFile.delete()
                    false
                }
            }
            if (!downloaded) return false
        }

        return suspendCancellableCoroutine { cont ->
            val mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .build()
                )
            }
            if (isWord) wordPlayer = mp else mediaPlayer = mp

            cont.invokeOnCancellation {
                runCatching { mp.stop(); mp.release() }
            }

            try {
                mp.setDataSource(localFile.absolutePath)
                mp.setOnPreparedListener { it.start() }
                mp.setOnCompletionListener {
                    runCatching { it.release() }
                    if (isWord && wordPlayer === mp) wordPlayer = null
                    if (!isWord && mediaPlayer === mp) mediaPlayer = null
                    if (cont.isActive) cont.resumeWith(Result.success(true))
                }
                mp.setOnErrorListener { player, _, _ ->
                    runCatching { player.release() }
                    if (isWord && wordPlayer === mp) wordPlayer = null
                    if (!isWord && mediaPlayer === mp) mediaPlayer = null
                    if (cont.isActive) cont.resumeWith(Result.success(false))
                    true
                }
                mp.prepareAsync()
            } catch (_: Exception) {
                runCatching { mp.release() }
                if (cont.isActive) cont.resumeWith(Result.success(false))
            }
        }
    }
}
