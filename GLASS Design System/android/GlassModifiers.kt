package dev.yoru.design.glass

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.VectorConverter
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.unit.dp
import com.kyant.backdrop.Backdrop
import com.kyant.backdrop.drawBackdrop
import com.kyant.backdrop.effects.blur
import com.kyant.backdrop.effects.lens
import com.kyant.backdrop.effects.vibrancy
import com.kyant.backdrop.highlight.Highlight
import com.kyant.backdrop.highlight.HighlightStyle
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.sign

/**
 * Standard GLASS optical surface backed by Kyant0 Backdrop 2.0.2 + dynamic gyro rim highlight.
 */
fun Modifier.glassSurface(
    backdrop: Backdrop,
    tier: GlassTier = GlassTier.DEW,
    shape: Shape = RoundedCornerShape(28.dp),
    isLightBackdrop: Boolean = false,
    highlightAngleDeg: Float = 45f
): Modifier = this.drawBackdrop(
    backdrop = backdrop,
    shape = { shape },
    effects = {
        vibrancy()
        if (tier.blurDp > 0.dp) {
            blur(tier.blurDp.toPx())
        }
        lens(
            refractionHeight = tier.refractionHeightDp.toPx(),
            refractionAmount = tier.refractionAmountDp.toPx(),
            depthEffect = true,
            chromaticAberration = tier.chromaticAberration
        )
    },
    highlight = {
        Highlight(
            width = 0.75.dp,
            alpha = tier.highlightAlpha,
            style = HighlightStyle.Default(
                color = Color.White.copy(alpha = if (isLightBackdrop) 0.82f else 0.58f),
                angle = highlightAngleDeg,
                falloff = 1.15f
            )
        )
    },
    onDrawSurface = {
        val tint = GlassColors.surfaceTint(tier, isLightBackdrop)
        if (tint.alpha > 0f) {
            drawRect(tint)
        }
    }
)

/**
 * Tactile press squash & Apple-crisp rebound for glass buttons and capsules.
 */
fun Modifier.glassPressSquash(onClick: () -> Unit): Modifier = composed {
    var pressed by remember { mutableStateOf(false) }
    val scaleX by animateFloatAsState(
        targetValue = if (pressed) GlassSpring.SQUASH_SCALE_X else 1f,
        animationSpec = GlassSpring.tapSquash(),
        label = "glassScaleX"
    )
    val scaleY by animateFloatAsState(
        targetValue = if (pressed) GlassSpring.SQUASH_SCALE_Y else 1f,
        animationSpec = GlassSpring.tapSquash(),
        label = "glassScaleY"
    )

    this
        .graphicsLayer {
            this.scaleX = scaleX
            this.scaleY = scaleY
        }
        .pointerInput(onClick) {
            detectTapGestures(
                onPress = {
                    pressed = true
                    val released = tryAwaitRelease()
                    pressed = false
                    if (released) onClick()
                }
            )
        }
}

/**
 * Interruptible free drag with soft rubber-band overdrag resistance (no forced corner snap).
 */
@Composable
fun rememberGlassDragOffset(): Animatable<Offset, *> = remember {
    Animatable(Offset.Zero, Offset.VectorConverter)
}

fun Modifier.glassRubberBandDrag(
    offset: Animatable<Offset, *>,
    maxOffsetX: Float,
    maxOffsetY: Float
): Modifier = composed {
    val scope = rememberCoroutineScope()
    this.pointerInput(maxOffsetX, maxOffsetY) {
        val tracker = VelocityTracker()
        detectDragGestures(
            onDragStart = {
                tracker.resetTracking()
                scope.launch { offset.stop() }
            },
            onDrag = { change, dragAmount ->
                change.consume()
                tracker.addPosition(change.uptimeMillis, change.position)
                val raw = offset.value + dragAmount
                val damped = Offset(
                    rubberBand(raw.x, maxOffsetX),
                    rubberBand(raw.y, maxOffsetY)
                )
                scope.launch { offset.snapTo(damped) }
            },
            onDragEnd = {
                val vel = tracker.calculateVelocity()
                val clamped = Offset(
                    offset.value.x.coerceIn(-maxOffsetX, maxOffsetX),
                    offset.value.y.coerceIn(-maxOffsetY, maxOffsetY)
                )
                scope.launch {
                    offset.animateTo(
                        targetValue = clamped,
                        initialVelocity = Offset(vel.x * 0.25f, vel.y * 0.25f),
                        animationSpec = GlassSpring.crisp()
                    )
                }
            }
        )
    }
}

private fun rubberBand(value: Float, limit: Float): Float {
    val absV = abs(value)
    if (absV <= limit) return value
    val overflow = absV - limit
    val damped = limit + (overflow * GlassSpring.RUBBER_BAND_FACTOR) / (1f + overflow / (limit.coerceAtLeast(1f) * 1.4f))
    return sign(value) * damped
}
