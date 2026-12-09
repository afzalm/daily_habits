package com.thauba.daily.ui

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import com.thauba.daily.data.KhatamStore
import com.thauba.daily.data.PrayerCalculator
import com.thauba.daily.data.SunnahFastingEngine
import com.thauba.daily.model.CityPreset
import com.thauba.daily.model.PrayerKey
import com.thauba.daily.theme.HumPalette
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun PrayerQiblaScreen(store: KhatamStore) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var azimuth by remember { mutableFloatStateOf(0f) }
    var cityQuery by remember { mutableStateOf("") }
    var locationBusy by remember { mutableStateOf(false) }
    var locationError by remember { mutableStateOf<String?>(null) }

    @Suppress("DEPRECATION")
    suspend fun reverseGeocodeCity(lat: Double, lon: Double): String {
        return withContext(Dispatchers.IO) {
            runCatching {
                val geocoder = Geocoder(context, Locale.getDefault())
                val results = geocoder.getFromLocation(lat, lon, 1)
                val addr = results?.firstOrNull()
                addr?.locality ?: addr?.subAdminArea ?: addr?.adminArea
                    ?: String.format(Locale.US, "%.2f, %.2f", lat, lon)
            }.getOrElse {
                String.format(Locale.US, "%.2f, %.2f", lat, lon)
            }
        }
    }

    @SuppressLint("MissingPermission")
    fun fetchCurrentLocation() {
        locationBusy = true
        locationError = null
        val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        val providers = listOf(
            LocationManager.GPS_PROVIDER,
            LocationManager.NETWORK_PROVIDER,
            LocationManager.PASSIVE_PROVIDER,
        )
        val cached: Location? = providers.firstNotNullOfOrNull { p ->
            runCatching {
                if (lm.isProviderEnabled(p)) lm.getLastKnownLocation(p) else null
            }.getOrNull()
        }

        if (cached != null) {
            scope.launch {
                val label = reverseGeocodeCity(cached.latitude, cached.longitude)
                store.updatePrayerSettings(
                    store.prayerSettings.copy(
                        cityName = label,
                        latitude = cached.latitude,
                        longitude = cached.longitude,
                    )
                )
                locationBusy = false
            }
            return
        }

        val activeProvider = providers.firstOrNull { p ->
            runCatching { lm.isProviderEnabled(p) }.getOrDefault(false)
        }
        if (activeProvider == null) {
            locationBusy = false
            locationError = "Location services are turned off. Please enable GPS or search a city below."
            return
        }

        LocationManagerCompat.getCurrentLocation(
            lm,
            activeProvider,
            null as android.os.CancellationSignal?,
            ContextCompat.getMainExecutor(context),
        ) { loc ->
            if (loc == null) {
                locationBusy = false
                locationError = "Could not acquire GPS fix. Try searching your city below."
            } else {
                scope.launch {
                    val label = reverseGeocodeCity(loc.latitude, loc.longitude)
                    store.updatePrayerSettings(
                        store.prayerSettings.copy(
                            cityName = label,
                            latitude = loc.latitude,
                            longitude = loc.longitude,
                        )
                    )
                    locationBusy = false
                }
            }
        }
    }

    val locationLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { perms ->
        val granted = perms[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            perms[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        if (granted) {
            fetchCurrentLocation()
        } else {
            locationError = "Location permission denied. You can still search your city below."
        }
    }

    fun onUseCurrentLocationClick() {
        val hasFine = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val hasCoarse = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        if (hasFine || hasCoarse) {
            fetchCurrentLocation()
        } else {
            locationLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION,
                )
            )
        }
    }

    @Suppress("DEPRECATION")
    fun searchCity() {
        val q = cityQuery.trim()
        if (q.isEmpty()) return
        locationBusy = true
        locationError = null
        scope.launch {
            val found = withContext(Dispatchers.IO) {
                runCatching {
                    val geocoder = Geocoder(context, Locale.getDefault())
                    geocoder.getFromLocationName(q, 1)?.firstOrNull()
                }.getOrNull()
            }
            locationBusy = false
            if (found != null) {
                val label = found.locality ?: found.featureName ?: q
                store.updatePrayerSettings(
                    store.prayerSettings.copy(
                        cityName = label,
                        latitude = found.latitude,
                        longitude = found.longitude,
                    )
                )
                cityQuery = ""
            } else {
                locationError = "City \"$q\" not found. Try a larger nearby city."
            }
        }
    }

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
            contentColor = HumPalette.Ink,
            border = BorderStroke(1.dp, HumPalette.Rule),
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Prayer Times", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        Text(store.prayerSettings.cityName, style = MaterialTheme.typography.bodySmall, color = HumPalette.Muted)
                    }
                    OutlinedButton(
                        onClick = { onUseCurrentLocationClick() },
                        enabled = !locationBusy,
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                    ) {
                        Icon(Icons.Default.MyLocation, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(if (locationBusy) "Locating…" else "Use GPS")
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    OutlinedTextField(
                        value = cityQuery,
                        onValueChange = { cityQuery = it },
                        placeholder = { Text("Search city (e.g. Kozhikode, London)") },
                        singleLine = true,
                        modifier = Modifier.weight(1f),
                    )
                    IconButton(onClick = { searchCity() }, enabled = !locationBusy && cityQuery.isNotBlank()) {
                        Icon(Icons.Default.Search, contentDescription = "Search city")
                    }
                }

                if (!locationError.isNullOrBlank()) {
                    Text(locationError!!, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                }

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
