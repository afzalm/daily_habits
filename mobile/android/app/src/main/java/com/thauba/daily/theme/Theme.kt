package com.thauba.daily.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object HumPalette {
    val Paper = Color(0xFFF7F4E9)
    val Paper2 = Color(0xFFF0EBDE)
    val Card = Color(0xFFFCFBF7)
    val Ink = Color(0xFF25282F)
    val Muted = Color(0xFF6B6E75)
    val Rule = Color(0xFFDCD8CB)
    val Accent = Color(0xFFF2D64B)
    val AccentDeep = Color(0xFFC9A826)
    val Mint = Color(0xFFB8E8CA)
    val MintDeep = Color(0xFF348A5E)
    val Hill = Color(0xFFE6F2D8)
    val Sugar = Color(0xFFDFE8F2)
    val ParchmentBg = Color(0xFFF1E6CE)
    val ParchmentBorder = Color(0xFFA2865E)
    val NightBg = Color(0xFF1E2026)
    val NightInk = Color(0xFFEEECE3)
}

private val LightColors = lightColorScheme(
    primary = HumPalette.MintDeep,
    onPrimary = Color.White,
    secondary = HumPalette.Accent,
    onSecondary = HumPalette.Ink,
    background = HumPalette.Paper,
    onBackground = HumPalette.Ink,
    surface = HumPalette.Card,
    onSurface = HumPalette.Ink,
    surfaceVariant = HumPalette.Paper2,
    outline = HumPalette.Rule,
)

private val DarkColors = darkColorScheme(
    primary = HumPalette.Mint,
    onPrimary = HumPalette.Ink,
    secondary = HumPalette.Accent,
    onSecondary = HumPalette.Ink,
    background = HumPalette.NightBg,
    onBackground = HumPalette.NightInk,
    surface = Color(0xFF272A32),
    onSurface = HumPalette.NightInk,
    surfaceVariant = Color(0xFF30343E),
    outline = Color(0xFF424754),
)

@Composable
fun KhatamWirdTheme(darkTheme: Boolean = false, content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
