package com.thauba.daily.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.data.PrayerCalculator
import com.thauba.daily.data.SunnahFastingEngine
import com.thauba.daily.model.PrayerKey
import com.thauba.daily.theme.HumPalette
import com.thauba.daily.voice.AyahIdentifyEngine
import java.time.LocalDate
import java.time.format.DateTimeFormatter

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TodayScreen(
    store: KhatamStore,
    identifyEngine: AyahIdentifyEngine,
    onOpenMushaf: () -> Unit,
    onOpenPrayer: () -> Unit,
) {
    var showIdentifySheet by remember { mutableStateOf(false) }
    val today = LocalDate.now()
    val hijri = SunnahFastingEngine.hijriParts(today)
    val times = PrayerCalculator.calculateTimes(today, store.prayerSettings)
    val tomorrowTimes = PrayerCalculator.calculateTimes(today.plusDays(1), store.prayerSettings)
    val timeFmt = DateTimeFormatter.ofPattern("h:mm a")
    val reminders = if (store.showFastingReminders) {
        SunnahFastingEngine.reminders(today, tomorrowTimes[PrayerKey.FAJR]?.format(timeFmt))
    } else emptyList()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Hero Card
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = HumPalette.Accent,
            border = BorderStroke(1.dp, HumPalette.AccentDeep),
        ) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(hijri.formatted, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Text("${(store.progressFraction * 100).toInt()}% complete", style = MaterialTheme.typography.labelMedium)
                        IconButton(
                            onClick = { showIdentifySheet = true },
                            modifier = Modifier.size(32.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Default.Search,
                                contentDescription = "Ayah Identify / Voice Search",
                                tint = HumPalette.Ink,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                }
                Text("Daily Tilāwa & Adhkār", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = HumPalette.Ink)
                Text("Daily Quran Recitation & Prayers", style = MaterialTheme.typography.bodyMedium, color = HumPalette.Ink)
                LinearProgressIndicator(
                    progress = { store.progressFraction },
                    modifier = Modifier.fillMaxWidth(),
                    color = HumPalette.Ink,
                    trackColor = HumPalette.Card,
                )
                Text("${store.pagesCompleted} / ${KhatamStore.totalPages} pages · Page ${store.currentPage}", style = MaterialTheme.typography.labelMedium, color = HumPalette.Ink)
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onOpenMushaf,
                        colors = ButtonDefaults.buttonColors(containerColor = HumPalette.Card, contentColor = HumPalette.Ink)
                    ) { Text("Open Portion") }
                    Button(
                        onClick = { store.markPagesComplete(store.pagesPerPrayer) },
                        colors = ButtonDefaults.buttonColors(containerColor = HumPalette.Mint, contentColor = HumPalette.Ink)
                    ) { Text("Mark ${store.pagesPerPrayer} Done") }
                }
            }
        }

        // Day-Prior Fasting Reminders
        if (reminders.isNotEmpty()) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = HumPalette.Hill,
                border = BorderStroke(1.dp, HumPalette.Rule),
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    for (rem in reminders) {
                        Text(rem.timing.uppercase(), style = MaterialTheme.typography.labelSmall, color = HumPalette.MintDeep, fontWeight = FontWeight.Bold)
                        Text(rem.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        Text(rem.subtitle, style = MaterialTheme.typography.bodySmall, color = HumPalette.Muted)
                    }
                }
            }
        }

        // Prayer Rhythm
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = HumPalette.Card,
            border = BorderStroke(1.dp, HumPalette.Rule),
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Prayer Rhythm · ${store.prayerSettings.cityName}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    TextButton(onClick = onOpenPrayer) { Text("Times & Qibla") }
                }
                for (key in PrayerKey.entries) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(key.label, style = MaterialTheme.typography.bodyMedium)
                        Text(times[key]?.format(timeFmt) ?: "--", style = MaterialTheme.typography.bodyMedium, color = HumPalette.Muted)
                    }
                }
            }
        }
    }

    if (showIdentifySheet) {
        ModalBottomSheet(onDismissRequest = { showIdentifySheet = false }) {
            Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
                AyahIdentifyCard(
                    engine = identifyEngine,
                    onSelectPage = { page ->
                        store.setBookmark(page)
                        showIdentifySheet = false
                        onOpenMushaf()
                    },
                )
            }
        }
    }
}
