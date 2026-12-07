package dev.yoru.design.glass

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.provider.Settings
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import kotlin.math.atan2

/**
 * Drives Kyant0 Backdrop's `HighlightStyle.Default(angle = ...)` from real phone tilt
 * (Sensor.TYPE_GRAVITY, falling back to accelerometer or static 45 deg when Reduce Motion is on).
 *
 * Hoist once per screen and share the returned State<Float> across glass elements so only one
 * sensor listener is active.
 */
@Composable
fun rememberGyroHighlightAngle(
    enabled: Boolean = true,
    defaultAngleDeg: Float = 45f,
    smoothing: Float = 0.14f
): State<Float> {
    val context = LocalContext.current
    val angleState = remember { mutableFloatStateOf(defaultAngleDeg) }

    DisposableEffect(context, enabled) {
        if (!enabled) {
            angleState.floatValue = defaultAngleDeg
            return@DisposableEffect onDispose {}
        }

        // Honor Android Reduce Motion accessibility setting
        val animScale = try {
            Settings.Global.getFloat(
                context.contentResolver,
                Settings.Global.ANIMATOR_DURATION_SCALE,
                1f
            )
        } catch (_: Exception) {
            1f
        }
        if (animScale == 0f) {
            angleState.floatValue = defaultAngleDeg
            return@DisposableEffect onDispose {}
        }

        val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
        val sensor = sensorManager?.getDefaultSensor(Sensor.TYPE_GRAVITY)
            ?: sensorManager?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

        if (sensorManager == null || sensor == null) {
            angleState.floatValue = defaultAngleDeg
            return@DisposableEffect onDispose {}
        }

        var smoothX = 0f
        var smoothY = 0f
        val listener = object : SensorEventListener {
            override fun onSensorChanged(event: SensorEvent) {
                val gx = event.values[0]
                val gy = event.values[1]
                smoothX += (gx - smoothX) * smoothing
                smoothY += (gy - smoothY) * smoothing
                // Map device tilt into a graceful rim highlight angle around the resting 45 deg
                val tiltDeg = Math.toDegrees(atan2(smoothY.toDouble(), smoothX.toDouble())).toFloat()
                angleState.floatValue = (tiltDeg - 45f)
            }

            override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
        }

        sensorManager.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_UI)
        onDispose {
            sensorManager.unregisterListener(listener)
        }
    }

    return angleState
}
