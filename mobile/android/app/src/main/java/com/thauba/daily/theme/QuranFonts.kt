package com.thauba.daily.theme

import android.content.res.AssetManager
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import com.thauba.daily.model.MushafStyle
import com.thauba.daily.model.QuranScript

object QuranFonts {
    @Volatile
    private var scheherazade: FontFamily? = null

    @Volatile
    private var amiriQuran: FontFamily? = null

    @Volatile
    private var indoPak: FontFamily? = null

    fun forMushaf(
        assetManager: AssetManager,
        script: QuranScript,
        style: MushafStyle,
    ): FontFamily {
        if (script == QuranScript.INDOPAK || style == MushafStyle.INDOPAK) {
            return indoPak ?: loadFont(assetManager, "fonts/IndoPakNastaleeq.ttf")
                .also { indoPak = it }
        }
        if (style == MushafStyle.PARCHMENT) {
            return amiriQuran ?: loadFont(assetManager, "fonts/AmiriQuran-Regular.ttf")
                .also { amiriQuran = it }
        }
        return scheherazade ?: loadFont(assetManager, "fonts/ScheherazadeNew-Regular.ttf")
            .also { scheherazade = it }
    }

    fun arabicDefault(assetManager: AssetManager): FontFamily {
        return scheherazade ?: loadFont(assetManager, "fonts/ScheherazadeNew-Regular.ttf")
            .also { scheherazade = it }
    }

    private fun loadFont(assetManager: AssetManager, path: String): FontFamily {
        return runCatching { FontFamily(Font(path, assetManager)) }
            .getOrElse { FontFamily.Serif }
    }
}
