# GLASS · Android Jetpack Compose Modules

Drop-in Kotlin / Jetpack Compose tokens, gyroscope highlight driver, and optical modifiers backed by **`Kyant0/AndroidLiquidGlass`** (`io.github.kyant0:backdrop:2.0.2`, Apache-2.0).

## Gradle Setup

Requires Android 13+ (API 33+) on device for real-time AGSL `RuntimeShader` lens refraction and chromatic dispersion (gracefully degrades on older APIs).

```kotlin
// app/build.gradle.kts (AGP 9.1+, Kotlin 2.4+, compileSdk 37.2)
dependencies {
    implementation("io.github.kyant0:backdrop:2.0.2")
}
```

## Files

| File | Purpose |
|---|---|
| `GlassTokens.kt` | Authoritative `GlassTier` (`DEW`, `PRISM`, `VEIL`), `GlassSpring.Crisp` (`0.72f / 380f`), and adaptive ink helpers matching `tokens/optics.json`. |
| `GyroHighlight.kt` | Reads `Sensor.TYPE_GRAVITY` with low-pass smoothing and outputs a live `angle: Float` for `Kyant0 Backdrop`'s `HighlightStyle.Default(angle = ...)`. |
| `GlassModifiers.kt` | `Modifier.glassSurface(...)`, `Modifier.glassPressSquash(...)`, and `Modifier.glassRubberBandDrag(...)` (free drag with soft overdrag resistance and no forced corner snapping). |
