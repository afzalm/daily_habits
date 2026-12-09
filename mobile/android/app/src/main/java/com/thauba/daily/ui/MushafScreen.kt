package com.thauba.daily.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.thauba.daily.data.AdhkarCatalog
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.model.MushafStyle
import com.thauba.daily.model.QuranScript
import com.thauba.daily.theme.HumPalette
import com.thauba.daily.theme.QuranFonts
import com.thauba.daily.voice.AyahIdentifyEngine

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun MushafScreen(store: KhatamStore, identifyEngine: AyahIdentifyEngine) {
    val context = LocalContext.current
    var showStyle by remember { mutableStateOf(false) }
    var showIdentify by remember { mutableStateOf(false) }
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
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(
                    onClick = { showIdentify = true },
                    modifier = Modifier.size(36.dp),
                ) {
                    Icon(Icons.Default.Search, contentDescription = "Ayah Identify / Voice Search")
                }
                IconButton(
                    onClick = { showStyle = !showStyle },
                    modifier = Modifier.size(36.dp),
                ) {
                    Icon(
                        Icons.Default.Palette,
                        contentDescription = "Script & Style",
                        tint = if (showStyle) MaterialTheme.colorScheme.primary else LocalContentColor.current,
                    )
                }
                OutlinedButton(
                    onClick = { store.arabicFontSp = (store.arabicFontSp - 2f).coerceAtLeast(18f) },
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp),
                ) { Text("A-") }
                OutlinedButton(
                    onClick = { store.arabicFontSp = (store.arabicFontSp + 2f).coerceAtMost(42f) },
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp),
                ) { Text("A+") }
            }
        }

        if (showStyle) {
            Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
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
                        fontFamily = quranFont,
                        fontSize = store.arabicFontSp.sp,
                        lineHeight = (store.arabicFontSp * 1.85f).sp,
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
}
