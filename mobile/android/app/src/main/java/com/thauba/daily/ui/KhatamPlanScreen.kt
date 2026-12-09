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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.model.KhatamPacePreset
import com.thauba.daily.theme.HumPalette

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun KhatamPlanScreen(store: KhatamStore) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = HumPalette.Card,
            border = BorderStroke(1.dp, HumPalette.Rule),
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Khatam Plan", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text("Choose a steady rhythm from Al-Fātiḥah to An-Nās.", style = MaterialTheme.typography.bodySmall, color = HumPalette.Muted)

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    for (preset in KhatamPacePreset.entries) {
                        FilterChip(
                            selected = store.preset == preset,
                            onClick = { store.setPace(preset) },
                            label = { Text(preset.label, maxLines = 1) }
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "Split across 5 prayers (${store.pagesPerPrayer} pages/prayer)",
                        modifier = Modifier.weight(1f).padding(end = 12.dp),
                    )
                    Switch(
                        checked = store.splitAcrossPrayers,
                        onCheckedChange = { store.splitAcrossPrayers = it }
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "Current Bookmark: Page ${store.currentPage}",
                        modifier = Modifier.weight(1f).padding(end = 12.dp),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        OutlinedButton(
                            onClick = { store.setBookmark(store.currentPage - 1) },
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        ) { Text("-1") }
                        OutlinedButton(
                            onClick = { store.setBookmark(store.currentPage + 1) },
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        ) { Text("+1") }
                    }
                }
            }
        }
    }
}
