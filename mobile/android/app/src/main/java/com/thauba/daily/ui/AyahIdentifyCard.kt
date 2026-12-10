package com.thauba.daily.ui

import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.thauba.daily.theme.HumPalette
import com.thauba.daily.voice.AyahIdentifyEngine
import com.thauba.daily.voice.IdentifyStatus

@Composable
fun AyahIdentifyCard(
    engine: AyahIdentifyEngine,
    onSelectPage: (Int) -> Unit,
) {
    val context = LocalContext.current
    var permissionError by remember { mutableStateOf<String?>(null) }

    val micLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            permissionError = null
            engine.startListening()
        } else {
            permissionError = "Microphone permission is required for Ayah Identify / Voice Search."
        }
    }

    fun onStartClick() {
        val granted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.RECORD_AUDIO,
        ) == PackageManager.PERMISSION_GRANTED
        if (granted) {
            permissionError = null
            engine.startListening()
        } else {
            micLauncher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        contentColor = MaterialTheme.colorScheme.onSurface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top,
            ) {
                Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                    Text(
                        "Ayah Identify / Voice Search",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        "Recite or play any ayah aloud to find the top 5 matches and open that Mushaf page.",
                        style = MaterialTheme.typography.bodySmall,
                        color = HumPalette.Muted,
                    )
                }

                if (engine.status == IdentifyStatus.IDLE || engine.status == IdentifyStatus.ERROR) {
                    Button(
                        onClick = { onStartClick() },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = HumPalette.MintDeep,
                            contentColor = HumPalette.Card,
                        ),
                    ) {
                        Icon(Icons.Default.Mic, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Listen")
                    }
                } else {
                    OutlinedButton(onClick = { engine.stopListening() }) {
                        Icon(Icons.Default.Stop, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(if (engine.status == IdentifyStatus.LOADING) "Cancel" else "Stop")
                    }
                }
            }

            if (engine.status == IdentifyStatus.LOADING) {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(engine.loadStageLabel, style = MaterialTheme.typography.labelSmall, color = HumPalette.Muted)
                        Text("${(engine.loadFraction * 100).toInt()}%", style = MaterialTheme.typography.labelSmall, color = HumPalette.MintDeep, fontWeight = FontWeight.Bold)
                    }
                    LinearProgressIndicator(
                        progress = { engine.loadFraction.coerceAtLeast(0.1f) },
                        modifier = Modifier.fillMaxWidth().clip(CircleShape),
                        color = HumPalette.MintDeep,
                        trackColor = HumPalette.Rule,
                    )
                }
            } else if (engine.status == IdentifyStatus.LISTENING) {
                val levelNorm = ((engine.levelDb + 60f) / 60f).coerceIn(0.05f, 1f)
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        if (engine.isSpeaking) "Hearing recitation… identifying ayah" else "Listening… recite or play an ayah",
                        style = MaterialTheme.typography.labelSmall,
                        color = HumPalette.MintDeep,
                        fontWeight = FontWeight.Medium,
                    )
                    LinearProgressIndicator(
                        progress = { levelNorm },
                        modifier = Modifier.fillMaxWidth().clip(CircleShape),
                        color = HumPalette.MintDeep,
                        trackColor = HumPalette.Rule,
                    )
                }
            }

            val err = permissionError ?: engine.errorMessage
            if (!err.isNullOrBlank()) {
                Text(err, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
            }

            if (engine.matches.isNotEmpty()) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        "TOP ${engine.matches.size} ${if (engine.matches.size == 1) "MATCH" else "MATCHES"}",
                        style = MaterialTheme.typography.labelSmall,
                        color = HumPalette.Muted,
                        fontWeight = FontWeight.Bold,
                    )
                    if (engine.status != IdentifyStatus.LISTENING) {
                        TextButton(onClick = { engine.clearMatches() }) { Text("Clear") }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    engine.matches.forEachIndexed { idx, match ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (idx == 0) HumPalette.Mint.copy(alpha = 0.16f) else MaterialTheme.colorScheme.surfaceVariant,
                            contentColor = MaterialTheme.colorScheme.onSurface,
                            border = BorderStroke(
                                1.dp,
                                if (idx == 0) HumPalette.MintDeep else MaterialTheme.colorScheme.outline,
                            ),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    engine.stopListening()
                                    onSelectPage(match.page)
                                },
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        "#${idx + 1} · ${match.surahName} · Ayah ${match.ayah}",
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.SemiBold,
                                    )
                                    Text(
                                        "Page ${match.page} · ${(match.confidence * 100).toInt()}%",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = HumPalette.MintDeep,
                                        fontWeight = FontWeight.SemiBold,
                                    )
                                }
                                if (match.arabicText.isNotEmpty()) {
                                    Text(
                                        match.arabicText,
                                        fontSize = 20.sp,
                                        lineHeight = 34.sp,
                                        textAlign = TextAlign.Right,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.fillMaxWidth(),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
