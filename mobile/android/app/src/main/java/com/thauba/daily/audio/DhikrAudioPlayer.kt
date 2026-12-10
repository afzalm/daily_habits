package com.thauba.daily.audio

import android.content.Context
import android.media.MediaPlayer
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.thauba.daily.model.DhikrCategory
import com.thauba.daily.model.DhikrItem
import kotlinx.coroutines.*
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
private data class ManifestEntry(
    val src: String,
    val source: String = "",
    val label: String = "",
)

data class PlayAllCheckpoint(
    val category: DhikrCategory,
    val itemId: String,
    val repeat: Int,
    val target: Int,
)

class DhikrAudioPlayer(private val context: Context) {
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var job: Job? = null
    private var mediaPlayer: MediaPlayer? = null
    private val manifest: Map<String, ManifestEntry> by lazy { loadManifest() }

    var playingId by mutableStateOf<String?>(null)
    var playingTitle by mutableStateOf("")
    var isPlayingAll by mutableStateOf(false)
    var currentRepeat by mutableIntStateOf(0)
    var currentTarget by mutableIntStateOf(0)
    var checkpoint by mutableStateOf<PlayAllCheckpoint?>(null)

    private fun loadManifest(): Map<String, ManifestEntry> {
        return runCatching {
            val raw = context.assets.open("dhikr/manifest.json").bufferedReader().use { it.readText() }
            Json { ignoreUnknownKeys = true }.decodeFromString<Map<String, ManifestEntry>>(raw)
        }.getOrDefault(emptyMap())
    }

    fun stop(preserveCheckpoint: Boolean = true) {
        job?.cancel()
        job = null
        runCatching { mediaPlayer?.stop(); mediaPlayer?.release() }
        mediaPlayer = null
        playingId = null
        playingTitle = ""
        isPlayingAll = false
        currentRepeat = 0
        currentTarget = 0
        if (!preserveCheckpoint) checkpoint = null
    }

    fun togglePlay(item: DhikrItem) {
        if (playingId == item.id && !isPlayingAll) {
            stop(preserveCheckpoint = true)
            return
        }
        stop(preserveCheckpoint = true)
        playingId = item.id
        playingTitle = item.title
        job = scope.launch {
            delay(1000)
            playAssetOnce(item.id)
            playingId = null
            playingTitle = ""
        }
    }

    fun playAll(items: List<DhikrItem>, resume: Boolean, onRepeat: (DhikrItem) -> Unit) {
        if (isPlayingAll) {
            stop(preserveCheckpoint = true)
            return
        }
        stop(preserveCheckpoint = true)
        if (items.isEmpty()) return

        val cp = if (resume) checkpoint else null
        val startIdx = cp?.let { c -> items.indexOfFirst { it.id == c.itemId }.takeIf { it >= 0 } } ?: 0
        val startRep = cp?.repeat ?: 1

        isPlayingAll = true
        job = scope.launch {
            delay(1000)
            for (i in startIdx until items.size) {
                val item = items[i]
                playingId = item.id
                playingTitle = item.title
                val reps = item.targetCount.coerceAtLeast(1)
                currentTarget = reps
                val firstRep = if (i == startIdx) startRep.coerceAtMost(reps) else 1

                for (r in firstRep..reps) {
                    if (!isActive) return@launch
                    currentRepeat = r
                    checkpoint = PlayAllCheckpoint(item.category, item.id, r, reps)
                    playAssetOnce(item.id)
                    if (!isActive) return@launch
                    onRepeat(item)
                    if (r < reps) {
                        checkpoint = PlayAllCheckpoint(item.category, item.id, r + 1, reps)
                        delay(350)
                    }
                }
                delay(700)
            }
            checkpoint = null
            stop(preserveCheckpoint = false)
        }
    }

    private suspend fun playAssetOnce(id: String) {
        val fileName = manifest[id]?.src?.substringAfterLast("/") ?: return
        suspendCancellableCoroutine { cont ->
            runCatching {
                val afd = context.assets.openFd("dhikr/$fileName")
                val mp = MediaPlayer()
                mediaPlayer = mp
                mp.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                afd.close()
                mp.setOnCompletionListener {
                    it.release()
                    if (mediaPlayer === it) mediaPlayer = null
                    if (cont.isActive) cont.resumeWith(Result.success(Unit))
                }
                mp.setOnErrorListener { it, _, _ ->
                    it.release()
                    if (cont.isActive) cont.resumeWith(Result.success(Unit))
                    true
                }
                mp.prepare()
                mp.start()
                cont.invokeOnCancellation {
                    runCatching { mp.stop(); mp.release() }
                }
            }.onFailure {
                if (cont.isActive) cont.resumeWith(Result.success(Unit))
            }
        }
    }
}
