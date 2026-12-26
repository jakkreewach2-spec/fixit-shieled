package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.ui.theme.FixitEmerald
import com.example.ui.theme.FixitSky

@Composable
fun FixitShieldLogo(
    size: Dp = 36.dp,
    modifier: Modifier = Modifier
) {
    val cd = stringResource(R.string.cd_shield_logo)
    Canvas(
        modifier = modifier
            .size(size)
            .semantics { contentDescription = cd }
    ) {
        val w = this.size.width
        val h = this.size.height
        val s = minOf(w, h) / 64f

        val leftPath = Path().apply {
            moveTo(32f * s, 5f * s)
            cubicTo(24.5f * s, 10.2f * s, 15.8f * s, 12.6f * s, 10.4f * s, 13.4f * s)
            lineTo(9f * s, 15f * s)
            lineTo(9f * s, 30.8f * s)
            cubicTo(9f * s, 45.2f * s, 18.8f * s, 55.1f * s, 32f * s, 59.5f * s)
            close()
        }
        drawPath(
            leftPath,
            brush = Brush.linearGradient(
                colors = listOf(Color(0xFF3B82F6), Color(0xFF2563EB), Color(0xFF1D4ED8)),
                start = Offset(8f * s, 6f * s),
                end = Offset(34f * s, 58f * s)
            )
        )

        val rightPath = Path().apply {
            moveTo(32f * s, 5f * s)
            cubicTo(39.5f * s, 10.2f * s, 48.2f * s, 12.6f * s, 53.6f * s, 13.4f * s)
            lineTo(55f * s, 15f * s)
            lineTo(55f * s, 30.8f * s)
            cubicTo(55f * s, 45.2f * s, 45.2f * s, 55.1f * s, 32f * s, 59.5f * s)
            close()
        }
        drawPath(
            rightPath,
            brush = Brush.linearGradient(
                colors = listOf(Color(0xFF1E40AF), Color(0xFF0F172A)),
                start = Offset(32f * s, 6f * s),
                end = Offset(56f * s, 58f * s)
            )
        )

        val rimPath = Path().apply {
            moveTo(32f * s, 5f * s)
            cubicTo(24.5f * s, 10.2f * s, 15.8f * s, 12.6f * s, 10.4f * s, 13.4f * s)
            lineTo(9f * s, 15f * s)
            lineTo(9f * s, 30.8f * s)
            cubicTo(9f * s, 45.2f * s, 18.8f * s, 55.1f * s, 32f * s, 59.5f * s)
            cubicTo(45.2f * s, 55.1f * s, 55f * s, 45.2f * s, 55f * s, 30.8f * s)
            lineTo(55f * s, 15f * s)
            lineTo(53.6f * s, 13.4f * s)
            cubicTo(48.2f * s, 12.6f * s, 39.5f * s, 10.2f * s, 32f * s, 5f * s)
            close()
        }
        drawPath(
            rimPath,
            brush = Brush.linearGradient(
                colors = listOf(Color(0xFF93C5FD), FixitSky, FixitEmerald),
                start = Offset(10f * s, 4f * s),
                end = Offset(54f * s, 60f * s)
            ),
            style = Stroke(width = 2.8f * s, join = StrokeJoin.Round)
        )

        val checkPath = Path().apply {
            moveTo(21.5f * s, 32.5f * s)
            lineTo(28.5f * s, 39.5f * s)
            lineTo(43.5f * s, 24f * s)
        }
        drawPath(
            checkPath,
            brush = Brush.linearGradient(
                colors = listOf(Color.White, Color(0xFFA7F3D0)),
                start = Offset(20f * s, 22f * s),
                end = Offset(45f * s, 42f * s)
            ),
            style = Stroke(width = 4.6f * s, cap = StrokeCap.Round, join = StrokeJoin.Round)
        )
    }
}

@Composable
fun GlassPanel(
    modifier: Modifier = Modifier,
    borderColor: Color = MaterialTheme.colorScheme.outline,
    containerColor: Color = MaterialTheme.colorScheme.surface,
    content: @Composable ColumnScope.() -> Unit
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = containerColor,
        border = BorderStroke(1.dp, borderColor),
        tonalElevation = 1.dp
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            content = content
        )
    }
}

@Composable
fun StatusPill(
    text: String,
    accent: Color,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .background(accent.copy(alpha = 0.14f), RoundedCornerShape(8.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp)
    ) {
        Text(
            text = text,
            color = accent,
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Bold,
            maxLines = 1
        )
    }
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    subtitle: String,
    accent: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surfaceVariant,
        border = BorderStroke(1.2.dp, accent.copy(alpha = 0.45f))
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = title,
                style = MaterialTheme.typography.labelMedium,
                color = accent,
                maxLines = 1
            )
            Row(
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = value,
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(bottom = 3.dp)
                )
            }
        }
    }
}
