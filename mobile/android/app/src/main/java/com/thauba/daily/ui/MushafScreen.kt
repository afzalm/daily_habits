package com.thauba.daily.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.thauba.daily.data.AdhkarCatalog
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.model.MushafStyle
import com.thauba.daily.model.QuranScript
import com.thauba.daily.theme.HumPalette
import com.thauba.daily.voice.AyahIdentifyEngine

@Composable
fun MushafScreen(store: KhatamStore, identifyEngine: AyahIdentifyEngine) {
    var showStyle by remember { mutableStateOf(false) }
    var showIdentify by remember { mutableStateOf(false) }
    val verses = store.versesForPage(store.currentPage)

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
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Page ${store.currentPage} / ${KhatamStore.totalPages}", style = MaterialTheme.typography.labelLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedButton(onClick = { showIdentify = !showIdentify }) { Text("Identify") }
                OutlinedButton(onClick = { showStyle = !showStyle }) { Text("Style") }
                OutlinedButton(onClick = { store.arabicFontSp = (store.arabicFontSp - 2f).coerceAtLeast(18f) }) { Text("A-") }
                OutlinedButton(onClick = { store.arabicFontSp = (store.arabicFontSp + 2f).coerceAtMost(40f) }) { Text("A+") }
            }
        }

        if (showIdentify) {
            Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)) {
                AyahIdentifyCard(
                    engine = identifyEngine,
                    onSelectPage = { page ->
                        store.setBookmark(page)
                        showIdentify = false
                    },
                )
            }
        }

        if (showStyle) {
            Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(selected = store.script == QuranScript.UTHMANI, onClick = { store.script = QuranScript.UTHMANI }, label = { Text("Uthmani") })
                    FilterChip(selected = store.script == QuranScript.INDOPAK, onClick = { store.script = QuranScript.INDOPAK }, label = { Text("IndoPak") })
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    for (style in MushafStyle.entries) {
                        FilterChip(selected = store.mushafStyle == style, onClick = { store.mushafStyle = style }, label = { Text(style.label.substringBefore(" ")) })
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
                    val bodyText = verses.joinToString(" ") { v ->
                        val text = if (store.script == QuranScript.INDOPAK) (v.ti ?: v.t) else v.t
                        "$text ﴿${v.a}﴾"
                    }
                    Text(
                        text = bodyText.ifEmpty { "Loading Mushaf page ${store.currentPage}…" },
                        fontSize = store.arabicFontSp.sp,
                        lineHeight = (store.arabicFontSp * 1.75f).sp,
                        color = sheetInk,
                        textAlign = TextAlign.Right,
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (store.currentPage == KhatamStore.totalPages) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = HumPalette.Hill,
                            contentColor = HumPalette.Ink,
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(AdhkarCatalog.KHATAM_DUA_TITLE, style = MaterialTheme.typography.titleMedium)
                                Text(AdhkarCatalog.KHATAM_DUA_ARABIC, fontSize = 20.sp, textAlign = TextAlign.Right, modifier = Modifier.fillMaxWidth())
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
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedButton(
                onClick = { store.setBookmark(store.currentPage + 1) },
                enabled = store.currentPage < KhatamStore.totalPages
            ) { Text("Next Page") }

            Button(
                onClick = { store.markPagesComplete(1) },
                colors = ButtonDefaults.buttonColors(containerColor = HumPalette.Accent, contentColor = HumPalette.Ink)
            ) { Text("Mark Page Read") }

            OutlinedButton(
                onClick = { store.setBookmark(store.currentPage - 1) },
                enabled = store.currentPage > 1
            ) { Text("Previous") }
        }
    }
}
