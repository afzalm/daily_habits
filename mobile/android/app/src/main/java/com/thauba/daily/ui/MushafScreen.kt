package com.thauba.daily.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.thauba.daily.audio.QariAudioPlayer
import com.thauba.daily.audio.QariReciters
import com.thauba.daily.data.AdhkarCatalog
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.model.CompactVerse
import com.thauba.daily.model.MushafStyle
import com.thauba.daily.model.QuranScript
import com.thauba.daily.theme.HumPalette
import com.thauba.daily.theme.QuranFonts
import com.thauba.daily.voice.AyahIdentifyEngine

private data class SelectedWordInfo(
    val verse: CompactVerse,
    val verseIndex: Int,
    val position: Int,
    val arabic: String,
    val meaning: String,
    val transliteration: String,
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun MushafScreen(
    store: KhatamStore,
    identifyEngine: AyahIdentifyEngine,
    qariPlayer: QariAudioPlayer,
) {
    val context = LocalContext.current
    var showStyle by remember { mutableStateOf(false) }
    var showIdentify by remember { mutableStateOf(false) }
    var selectedWord by remember { mutableStateOf<SelectedWordInfo?>(null) }
    val verses = store.versesForPage(store.currentPage)
    val quranFont = remember(store.script, store.mushafStyle) {
        QuranFonts.forMushaf(context.assets, store.script, store.mushafStyle)
    }

    val sheetBg = when (store.mushafStyle) {
        MushafStyle.MADANI -> HumPalette.Card
        MushafStyle.PARCHMENT -> HumPalette.ParchmentBg
        MushafStyle.INDOPAK -> HumPalette.Hill
        MushafStyle.NIGHT -> HumPalette.NightBg
    }
    val sheetInk = if (store.mushafStyle == MushafStyle.NIGHT) HumPalette.NightInk else HumPalette.Ink
    val frameColor = when (store.mushafStyle) {
        MushafStyle.PARCHMENT -> HumPalette.ParchmentBorder
        MushafStyle.INDOPAK -> HumPalette.MintDeep
        else -> HumPalette.Rule
    }

    Column(modifier = Modifier.fillMaxSize()) {
        // Compact strip
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                "Page ${store.currentPage}/${KhatamStore.totalPages}",
                style = MaterialTheme.typography.labelLarge,
                maxLines = 1,
            )
            Row(
                horizontalArrangement = Arrangement.spacedBy(2.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(
                    onClick = {
                        if (qariPlayer.isPlaying) {
                            qariPlayer.stop()
                        } else {
                            qariPlayer.playVerses(verses, fromIndex = 0)
                        }
                    },
                    modifier = Modifier.size(34.dp),
                ) {
                    Icon(
                        imageVector = if (qariPlayer.isPlaying) Icons.Default.Stop else Icons.Default.PlayArrow,
                        contentDescription = if (qariPlayer.isPlaying) "Stop page recitation" else "Play page recitation",
                        tint = if (qariPlayer.isPlaying) HumPalette.MintDeep else LocalContentColor.current,
                    )
                }
                IconButton(
                    onClick = { showIdentify = true },
                    modifier = Modifier.size(34.dp),
                ) {
                    Icon(Icons.Default.Search, contentDescription = "Ayah Identify / Voice Search")
                }
                IconButton(
                    onClick = { showStyle = !showStyle },
                    modifier = Modifier.size(34.dp),
                ) {
                    Icon(
                        Icons.Default.Palette,
                        contentDescription = "Script, Style & Reciter",
                        tint = if (showStyle) MaterialTheme.colorScheme.primary else LocalContentColor.current,
                    )
                }
                OutlinedButton(
                    onClick = { store.arabicFontSp = (store.arabicFontSp - 2f).coerceAtLeast(18f) },
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                    modifier = Modifier.height(32.dp),
                ) { Text("A-") }
                OutlinedButton(
                    onClick = { store.arabicFontSp = (store.arabicFontSp + 2f).coerceAtMost(42f) },
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                    modifier = Modifier.height(32.dp),
                ) { Text("A+") }
            }
        }

        if (!qariPlayer.audioError.isNullOrBlank()) {
            Text(
                qariPlayer.audioError!!,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.error,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 2.dp),
            )
        }

        if (showStyle) {
            Column(
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = store.script == QuranScript.UTHMANI,
                        onClick = {
                            store.script = QuranScript.UTHMANI
                            if (store.mushafStyle == MushafStyle.INDOPAK) {
                                store.mushafStyle = MushafStyle.MADANI
                            }
                        },
                        label = { Text("Uthmani") },
                    )
                    FilterChip(
                        selected = store.script == QuranScript.INDOPAK,
                        onClick = {
                            store.script = QuranScript.INDOPAK
                            store.mushafStyle = MushafStyle.INDOPAK
                        },
                        label = { Text("IndoPak") },
                    )
                }
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    for (style in MushafStyle.entries) {
                        FilterChip(
                            selected = store.mushafStyle == style,
                            onClick = {
                                store.mushafStyle = style
                                if (style == MushafStyle.INDOPAK) {
                                    store.script = QuranScript.INDOPAK
                                }
                            },
                            label = { Text(style.label.substringBefore(" ")) },
                        )
                    }
                }
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    for (rec in QariReciters.ALL) {
                        FilterChip(
                            selected = qariPlayer.reciterId == rec.id,
                            onClick = { qariPlayer.reciterId = rec.id },
                            label = { Text(rec.name) },
                        )
                    }
                }
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 14.dp, vertical = 8.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = sheetBg,
                border = BorderStroke(2.dp, frameColor),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    if (verses.isEmpty()) {
                        Text(
                            text = "Loading Mushaf page ${store.currentPage}…",
                            color = sheetInk,
                            modifier = Modifier.fillMaxWidth(),
                            textAlign = TextAlign.Center,
                        )
                    } else {
                        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                            FlowRow(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                verses.forEachIndexed { vIdx, verse ->
                                    val isCurrent = qariPlayer.currentVerseKey == verse.k
                                    val verseBg = if (isCurrent) HumPalette.Accent.copy(alpha = 0.28f) else Color.Transparent
                                    val words = verse.w
                                    if (!words.isNullOrEmpty()) {
                                        words.forEachIndexed { wIdx, tuple ->
                                            val wordText = if (store.script == QuranScript.INDOPAK) {
                                                tuple.getOrNull(1)?.takeIf { it.isNotBlank() } ?: tuple.getOrElse(0) { "" }
                                            } else {
                                                tuple.getOrElse(0) { "" }
                                            }
                                            Text(
                                                text = wordText,
                                                fontFamily = quranFont,
                                                fontSize = store.arabicFontSp.sp,
                                                lineHeight = (store.arabicFontSp * 1.85f).sp,
                                                color = sheetInk,
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(6.dp))
                                                    .background(verseBg)
                                                    .clickable {
                                                        val pos = wIdx + 1
                                                        selectedWord = SelectedWordInfo(
                                                            verse = verse,
                                                            verseIndex = vIdx,
                                                            position = pos,
                                                            arabic = wordText,
                                                            meaning = tuple.getOrElse(2) { "Meaning unavailable" },
                                                            transliteration = tuple.getOrElse(3) { "" },
                                                        )
                                                        qariPlayer.playWord(verse.s, verse.a, pos)
                                                    }
                                                    .padding(horizontal = 2.dp),
                                            )
                                        }
                                        Text(
                                            text = "﴿${verse.a}﴾",
                                            fontFamily = quranFont,
                                            fontSize = (store.arabicFontSp * 0.88f).sp,
                                            lineHeight = (store.arabicFontSp * 1.85f).sp,
                                            color = HumPalette.MintDeep,
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(6.dp))
                                                .background(verseBg)
                                                .clickable { qariPlayer.playVerses(verses, fromIndex = vIdx) }
                                                .padding(horizontal = 3.dp),
                                        )
                                    } else {
                                        val text = if (store.script == QuranScript.INDOPAK) (verse.ti ?: verse.t) else verse.t
                                        Text(
                                            text = "$text ﴿${verse.a}﴾",
                                            fontFamily = quranFont,
                                            fontSize = store.arabicFontSp.sp,
                                            lineHeight = (store.arabicFontSp * 1.85f).sp,
                                            color = sheetInk,
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(6.dp))
                                                .background(verseBg)
                                                .clickable { qariPlayer.playVerses(verses, fromIndex = vIdx) }
                                                .padding(horizontal = 2.dp),
                                        )
                                    }
                                }
                            }
                        }
                    }

                    if (store.currentPage == KhatamStore.totalPages) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = HumPalette.Hill,
                            contentColor = HumPalette.Ink,
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(AdhkarCatalog.KHATAM_DUA_TITLE, style = MaterialTheme.typography.titleMedium)
                                Text(
                                    AdhkarCatalog.KHATAM_DUA_ARABIC,
                                    fontFamily = quranFont,
                                    fontSize = 20.sp,
                                    lineHeight = 36.sp,
                                    textAlign = TextAlign.Right,
                                    modifier = Modifier.fillMaxWidth(),
                                )
                                Text(AdhkarCatalog.KHATAM_DUA_TRANSLATION, style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                }
            }
        }

        // Page Turn Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedButton(
                onClick = { store.setBookmark(store.currentPage + 1) },
                enabled = store.currentPage < KhatamStore.totalPages,
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                modifier = Modifier.weight(1f),
            ) { Text("Next", maxLines = 1, overflow = TextOverflow.Ellipsis) }

            Button(
                onClick = { store.markPagesComplete(1) },
                colors = ButtonDefaults.buttonColors(containerColor = HumPalette.Accent, contentColor = HumPalette.Ink),
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                modifier = Modifier.weight(1.2f),
            ) { Text("Mark Read", maxLines = 1, overflow = TextOverflow.Ellipsis) }

            OutlinedButton(
                onClick = { store.setBookmark(store.currentPage - 1) },
                enabled = store.currentPage > 1,
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                modifier = Modifier.weight(1f),
            ) { Text("Previous", maxLines = 1, overflow = TextOverflow.Ellipsis) }
        }
    }

    if (showIdentify) {
        ModalBottomSheet(onDismissRequest = { showIdentify = false }) {
            Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
                AyahIdentifyCard(
                    engine = identifyEngine,
                    onSelectPage = { page ->
                        store.setBookmark(page)
                        showIdentify = false
                    },
                )
            }
        }
    }

    selectedWord?.let { info ->
        ModalBottomSheet(onDismissRequest = { selectedWord = null }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    info.arabic,
                    fontFamily = quranFont,
                    fontSize = 32.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth(),
                )
                Text(
                    info.meaning,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth(),
                )
                if (info.transliteration.isNotBlank()) {
                    Text(
                        "${info.transliteration} · ${info.verse.k}",
                        style = MaterialTheme.typography.bodySmall,
                        color = HumPalette.Muted,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedButton(
                        onClick = { qariPlayer.playWord(info.verse.s, info.verse.a, info.position) },
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Default.VolumeUp, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Play Word")
                    }
                    Button(
                        onClick = {
                            qariPlayer.playVerses(verses, fromIndex = info.verseIndex)
                            selectedWord = null
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = HumPalette.MintDeep, contentColor = Color.White),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Play Ayah")
                    }
                }
            }
        }
    }
}
