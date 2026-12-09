package com.thauba.daily

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.thauba.daily.audio.DhikrAudioPlayer
import com.thauba.daily.audio.QariAudioPlayer
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.theme.KhatamWirdTheme
import com.thauba.daily.ui.*
import com.thauba.daily.voice.AyahIdentifyEngine

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val store = KhatamStore(applicationContext)
        val player = DhikrAudioPlayer(applicationContext)
        val qariPlayer = QariAudioPlayer(applicationContext)
        val identifyEngine = AyahIdentifyEngine(applicationContext, store)

        setContent {
            DisposableEffect(Unit) {
                onDispose {
                    identifyEngine.dispose()
                    qariPlayer.dispose()
                }
            }
            KhatamWirdTheme(darkTheme = store.darkTheme) {
                var tab by remember { mutableIntStateOf(0) }

                Scaffold(
                    bottomBar = {
                        Column {
                            GlobalAudioBar(player = player)
                            NavigationBar {
                                NavigationBarItem(
                                    selected = tab == 0,
                                    onClick = { tab = 0 },
                                    icon = { Icon(Icons.Default.Home, contentDescription = "Today") },
                                    label = { Text("Today") }
                                )
                                NavigationBarItem(
                                    selected = tab == 1,
                                    onClick = { tab = 1 },
                                    icon = { Icon(Icons.Default.MenuBook, contentDescription = "Read") },
                                    label = { Text("Read") }
                                )
                                NavigationBarItem(
                                    selected = tab == 2,
                                    onClick = { tab = 2 },
                                    icon = { Icon(Icons.Default.Schedule, contentDescription = "Dhikr") },
                                    label = { Text("Dhikr") }
                                )
                                NavigationBarItem(
                                    selected = tab == 3,
                                    onClick = { tab = 3 },
                                    icon = { Icon(Icons.Default.Checklist, contentDescription = "Khatam") },
                                    label = { Text("Khatam") }
                                )
                                NavigationBarItem(
                                    selected = tab == 4,
                                    onClick = { tab = 4 },
                                    icon = { Icon(Icons.Default.Explore, contentDescription = "Prayer") },
                                    label = { Text("Prayer") }
                                )
                            }
                        }
                    }
                ) { padding ->
                    Box(modifier = Modifier.fillMaxSize().padding(padding)) {
                        // Keep headless Tilawa WebView attached to Activity window so JS/WASM timers run reliably
                        AndroidView(
                            factory = { ctx -> identifyEngine.getOrCreateWebView(ctx) },
                            modifier = Modifier.size(1.dp).alpha(0f),
                        )
                        when (tab) {
                            0 -> TodayScreen(
                                store = store,
                                identifyEngine = identifyEngine,
                                onOpenMushaf = { tab = 1 },
                                onOpenPrayer = { tab = 4 },
                            )
                            1 -> MushafScreen(store = store, identifyEngine = identifyEngine, qariPlayer = qariPlayer)
                            2 -> DhikrScreen(store = store, player = player)
                            3 -> KhatamPlanScreen(store = store)
                            4 -> PrayerQiblaScreen(store = store)
                        }
                    }
                }
            }
        }
    }
}
