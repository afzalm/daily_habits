package com.thauba.daily.ui

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.data.PrayerCalculator
import com.thauba.daily.data.SunnahFastingEngine
import com.thauba.daily.model.CityPreset
import com.thauba.daily.model.PrayerKey
import com.thauba.daily.theme.HumPalette
import java.time.LocalDate
import java.time.format.DateTimeFormatter

@Composable
fun PrayerQiblaScreen(store: KhatamStore) {
    val context = LocalContext.current
    var azimuth by remember { mutableFloatStateOf(0f) }

    DisposableEffect(Unit) {
        val sm = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
        val sensor = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
        val listener = object : SensorEventListener {
            override fun onSensorChanged(event: SensorEvent) {
                val rot = FloatArray(9)
                val orient = FloatArray(3)
                SensorManager.getRotationMatrixFromVector(rot, event.values)
                SensorManager.getOrientation(rot, orient)
                azimuth = Math.toDegrees(orient[0].toDouble()).toFloat()
            }
            override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
        }
        sensor?.let { sm.registerListener(listener, it, SensorManager.SENSOR_DELAY_UI) }
        onDispose { sm.unregisterListener(listener) }
    }

    val bearing = PrayerCalculator.qiblaBearing(store.prayerSettings.latitude, store.prayerSettings.longitude)
    val times = PrayerCalculator.calculateTimes(LocalDate.now(), store.prayerSettings)
    val timeFmt = DateTimeFormatter.ofPattern("h:mm a")
    val upcoming = SunnahFastingEngine.upcoming(LocalDate.now(), 14)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Native Qibla Compass
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = HumPalette.Card,
            border = BorderStroke(1.dp, HumPalette.Rule),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("Qibla Compass", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Icon(
                    imageVector = Icons.Default.Explore,
                    contentDescription = "Qibla direction",
                    tint = HumPalette.MintDeep,
                    modifier = Modifier
                        .size(72.dp)
                        .rotate((bearing - azimuth).toFloat())
                )
                Text("Qibla: ${bearing.toInt()}° · ${store.prayerSettings.cityName}", style = MaterialTheme.typography.bodyMedium)
            }
        }

        // City Presets & Prayer Times
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = HumPalette.Card,
            border = BorderStroke(1.dp, HumPalette.Rule),
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Prayer Times", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    for (city in CityPreset.ALL) {
                        FilterChip(
                            selected = store.prayerSettings.cityName == city.name,
                            onClick = {
                                store.updatePrayerSettings(
                                    store.prayerSettings.copy(
                                        cityName = city.name,
                                        latitude = city.latitude,
                                        longitude = city.longitude,
                                        method = city.method,
                                    )
                                )
                            },
                            label = { Text(city.name) }
                        )
                    }
                }
                for (key in PrayerKey.entries) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(key.label)
                        Text(times[key]?.format(timeFmt) ?: "--", color = HumPalette.Muted)
                    }
                }
            }
        }

        // Upcoming Sunnah Fasting
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = HumPalette.Card,
            border = BorderStroke(1.dp, HumPalette.Rule),
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Sunnah & Nafl Fasting (14 Days)", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Switch(checked = store.showFastingReminders, onCheckedChange = { store.showFastingReminders = it })
                }
                for (day in upcoming) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(day.dateLabel, fontWeight = FontWeight.SemiBold)
                            Text(day.hijriLabel, style = MaterialTheme.typography.labelSmall, color = HumPalette.Muted)
                        }
                        Text(day.titles.joinToString(", "), style = MaterialTheme.typography.bodySmall, color = HumPalette.MintDeep)
                    }
                }
            }
        }
    }
}
