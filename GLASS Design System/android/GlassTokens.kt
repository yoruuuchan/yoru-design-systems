package dev.yoru.design.glass

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Authoritative Android optical tiers aligned 1:1 with `tokens/optics.json`.
 */
@Immutable
enum class GlassTier(
    val blurDp: Dp,
    val refractionHeightDp: Dp,
    val refractionAmountDp: Dp,
    val chromaticAberration: Boolean,
    val tintAlpha: Float,
    val highlightAlpha: Float
) {
    /** Everyday zero-blur clear glass: 0dp blur, 85% refraction, 65% dispersion, 5% tint, 72% bevel */
    DEW(
        blurDp = 0.dp,
        refractionHeightDp = 22.dp,
        refractionAmountDp = 39.dp,
        chromaticAberration = true,
        tintAlpha = 0.05f,
        highlightAlpha = 0.56f
    ),

    /** Pure high-refraction crystal lens: 0dp blur, 100% refraction, 100% dispersion, 0% tint, 92% bevel */
    PRISM(
        blurDp = 0.dp,
        refractionHeightDp = 26.dp,
        refractionAmountDp = 44.dp,
        chromaticAberration = true,
        tintAlpha = 0.0f,
        highlightAlpha = 0.72f
    ),

    /** Legibility guardrail for dense multi-paragraph dialogs and bottom sheets */
    VEIL(
        blurDp = 2.dp,
        refractionHeightDp = 15.dp,
        refractionAmountDp = 26.dp,
        chromaticAberration = false,
        tintAlpha = 0.18f,
        highlightAlpha = 0.42f
    )
}

object GlassSpring {
    /** Apple-crisp, interruptible spring matching Web (stiffness 380 / damping 28). */
    fun <T> crisp() = spring<T>(
        dampingRatio = 0.72f,
        stiffness = 380f
    )

    /** Tactile tap squash & rebound. */
    fun <T> tapSquash() = spring<T>(
        dampingRatio = 0.58f,
        stiffness = 480f
    )

    const val SQUASH_SCALE_X = 1.07f
    const val SQUASH_SCALE_Y = 0.91f
    const val RUBBER_BAND_FACTOR = 0.32f
}

object GlassColors {
    val NocturneCanvas = Color(0xFF070A14)
    val DaylightCanvas = Color(0xFFE8F3FF)

    fun foregroundInk(isLightBackdrop: Boolean): Color =
        if (isLightBackdrop) Color(0xFF0B1220) else Color(0xFFF8FAFC)

    fun surfaceTint(tier: GlassTier, isLightBackdrop: Boolean): Color {
        if (tier.tintAlpha <= 0f) return Color.Transparent
        return if (isLightBackdrop) {
            Color.White.copy(alpha = tier.tintAlpha)
        } else {
            Color(0xFF0A0F1E).copy(alpha = (tier.tintAlpha * 1.15f).coerceAtMost(0.45f))
        }
    }
}
