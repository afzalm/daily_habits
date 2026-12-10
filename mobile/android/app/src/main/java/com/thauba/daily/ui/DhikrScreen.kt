package com.thauba.daily.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.thauba.daily.audio.DhikrAudioPlayer
import com.thauba.daily.data.AdhkarCatalog
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.model.DhikrCategory
import com.thauba.daily.theme.HumPalette
import com.thauba.daily.theme.QuranFonts

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun DhikrScreen(store: KhatamStore, player: DhikrAudioPlayer) {
    val context = LocalContext.current
    val arabicFont = remember { QuranFonts.arabicDefault(context.assets) }
    var activeTab by remember { mutableStateOf(DhikrCategory.MORNING) }
    var search by remember { mutableStateOf("") }

    val items = remember(activeTab, search) {
        val q = search.trim().lowercase()
        if (q.isEmpty()) AdhkarCatalog.items.filter { it.category == activeTab }
        else AdhkarCatalog.items.filter { it.title.lowercase().contains(q) || it.translation.lowercase().contains(q) }
    }

    val hasResume = player.checkpoint?.category == activeTab && !player.isPlayingAll

    Column(modifier = Modifier.fillMaxSize()) {
        OutlinedTextField(
            value = search,
            onValueChange = { search = it },
            placeholder = { Text("Search Adhkār…") },
            singleLine = true,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp)
        )

        FlowRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            for (cat in DhikrCategory.entries) {
                FilterChip(
                    selected = activeTab == cat,
                    onClick = { activeTab = cat },
                    label = { Text(cat.label, maxLines = 1) }
                )
            }
        }

        // Play All / Continue / Play from Start + A-/A+
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (player.isPlayingAll) {
                    Button(
                        onClick = { player.stop(preserveCheckpoint = true) },
                        colors = ButtonDefaults.buttonColors(containerColor = HumPalette.Mint, contentColor = HumPalette.Ink)
                    ) { Text("Stop All (${player.currentRepeat}/${player.currentTarget})") }
                } else if (hasResume && player.checkpoint != null) {
                    val cp = player.checkpoint!!
                    Button(
                        onClick = { player.playAll(items, resume = true) { store.incrementDhikr(it.id, it.targetCount) } },
                        colors = ButtonDefaults.buttonColors(containerColor = HumPalette.Accent, contentColor = HumPalette.Ink)
                    ) { Text("Continue (${cp.repeat}/${cp.target})") }
                    OutlinedButton(
                        onClick = { player.playAll(items, resume = false) { store.incrementDhikr(it.id, it.targetCount) } }
                    ) { Text("Start") }
                } else {
                    Button(
                        onClick = { player.playAll(items, resume = false) { store.incrementDhikr(it.id, it.targetCount) } },
                        colors = ButtonDefaults.buttonColors(containerColor = HumPalette.Accent, contentColor = HumPalette.Ink)
                    ) { Text("Play All") }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedButton(
                    onClick = { store.arabicFontSp = (store.arabicFontSp - 2f).coerceAtLeast(18f) },
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp),
                ) { Text("A-") }
                OutlinedButton(
                    onClick = { store.arabicFontSp = (store.arabicFontSp + 2f).coerceAtMost(38f) },
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(34.dp),
                ) { Text("A+") }
            }
        }

        LazyColumn(
            modifier = Modifier.weight(1f),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(items, key = { it.id }) { item ->
                val count = store.dhikrCounts[item.id] ?: 0
                val done = count >= item.targetCount
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = if (done) HumPalette.Hill else HumPalette.Card,
                    contentColor = HumPalette.Ink,
                    border = BorderStroke(1.dp, if (done) HumPalette.MintDeep else HumPalette.Rule),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { store.incrementDhikr(item.id, item.targetCount) }
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(item.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                OutlinedButton(onClick = { player.togglePlay(item) }) {
                                    Text(if (player.playingId == item.id) "Stop" else "Listen")
                                }
                                Text("$count / ${item.targetCount}", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                            }
                        }
                        if (item.bismillah) {
                            Text(
                                text = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
                                fontFamily = arabicFont,
                                fontSize = (store.arabicFontSp * 0.85f).sp,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                        Text(
                            text = item.arabic,
                            fontFamily = arabicFont,
                            fontSize = store.arabicFontSp.sp,
                            lineHeight = (store.arabicFontSp * 1.75f).sp,
                            textAlign = TextAlign.Right,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Text(item.translation, style = MaterialTheme.typography.bodySmall, color = HumPalette.Muted)
                        Text(item.reference, style = MaterialTheme.typography.labelSmall, color = HumPalette.Muted)
                    }
                }
            }
        }
    }
}
