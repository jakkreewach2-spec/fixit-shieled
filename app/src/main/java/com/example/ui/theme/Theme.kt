package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val DarkColors = darkColorScheme(
    primary = FixitBlue,
    onPrimary = Color.White,
    primaryContainer = Color(0xFF162B54),
    onPrimaryContainer = Color(0xFFC7D7FE),
    secondary = FixitEmerald,
    onSecondary = Color(0xFF042F2E),
    secondaryContainer = Color(0xFF0B2F2B),
    onSecondaryContainer = FixitEmerald,
    tertiary = FixitSky,
    onTertiary = Color(0xFF082F49),
    background = NightBackground,
    onBackground = NightTextPrimary,
    surface = NightSurface,
    onSurface = NightTextPrimary,
    surfaceVariant = NightSurfaceVariant,
    onSurfaceVariant = NightTextSecondary,
    outline = NightBorder,
    outlineVariant = Color(0xFF1A2845),
    error = FixitRose,
    onError = Color.White,
    errorContainer = Color(0xFF3F1220),
    onErrorContainer = Color(0xFFFDA4AF)
)

private val LightColors = lightColorScheme(
    primary = FixitBlueDeep,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE0E7FF),
    onPrimaryContainer = Color(0xFF1E3A8A),
    secondary = FixitEmeraldDeep,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFD1FAE5),
    onSecondaryContainer = Color(0xFF065F46),
    tertiary = Color(0xFF0284C7),
    onTertiary = Color.White,
    background = DayBackground,
    onBackground = DayTextPrimary,
    surface = DaySurface,
    onSurface = DayTextPrimary,
    surfaceVariant = DaySurfaceVariant,
    onSurfaceVariant = DayTextSecondary,
    outline = DayBorder,
    outlineVariant = Color(0xFFE2E8F0),
    error = FixitRoseDeep,
    onError = Color.White,
    errorContainer = Color(0xFFFFE4E6),
    onErrorContainer = Color(0xFF9F1239)
)

private val FixitShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(26.dp)
)

@Composable
fun FixitShieldTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = FixitTypography,
        shapes = FixitShapes,
        content = content
    )
}
