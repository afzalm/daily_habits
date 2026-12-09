package com.thauba.daily.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.thauba.daily.audio.DhikrAudioPlayer
import com.thauba.daily.theme.HumPalette

@Composable
fun GlobalAudioBar(player: DhikrAudioPlayer, modifier: Modifier = Modifier) {
    if (player.playingId == null) return
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 6.dp),
        shape = RoundedCornerShape(16.dp),
        color = HumPalette.Card,
        border = BorderStroke(2.dp, HumPalette.AccentDeep),
        shadowElevation = 6.dp,
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(10.dp)
                    .clip(CircleShape)
                    .background(HumPalette.MintDeep)
            )
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = player.playingTitle,
                    style = MaterialTheme.typography.bodyMedium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = if (player.isPlayingAll) {
                        "Play All · Repeat ${player.currentRepeat} of ${player.currentTarget}"
                    } else {
                        "Playing Adhkār"
                    },
                    style = MaterialTheme.typography.labelSmall,
                    color = HumPalette.Muted,
                )
            }
            Button(
                onClick = { player.stop(preserveCheckpoint = true) },
                colors = ButtonDefaults.buttonColors(
                    containerColor = HumPalette.Accent,
                    contentColor = HumPalette.Ink,
                )
            ) {
                Text("Stop")
            }
        }
    }
}
