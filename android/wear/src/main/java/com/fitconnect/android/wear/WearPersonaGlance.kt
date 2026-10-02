package com.fitconnect.android.wear

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.Text

/**
 * FitConnect Persona AI — Compact Watch Experience (Wear OS)
 * Reference: 11 Wearable Compact UI (Canva Media: MAHWaRdCUu8)
 * Designed strictly for round watch faces with glanceable metric, compact orb, voice, and emergency SOS.
 */
data class WearPersonaGlanceState(
    val personaName: String = "Leo",
    val primaryMetric: String = "487",
    val primaryUnit: String = "kcal",
    val heartRateBpm: String = "154",
    val statusMessage: String = "Ritmo em Z4 • Limiar",
    val isEmergencyActive: Boolean = false,
)

@Composable
fun WearPersonaGlance(
    state: WearPersonaGlanceState,
    onVoiceTap: () -> Unit,
    onSosTap: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF070B14))
            .padding(horizontal = 14.dp, vertical = 12.dp),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth(),
        ) {
            // Mini Persona Orb Indicator
            Box(
                modifier = Modifier
                    .size(24.dp)
                    .background(Color(0x33C8FF00), shape = CircleShape)
                    .clickable { onVoiceTap() },
                contentAlignment = Alignment.Center,
            ) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .background(Color(0xFFC8FF00), shape = CircleShape),
                )
            }

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "${state.personaName} AI",
                color = Color(0xFFC8FF00),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
            )

            Spacer(modifier = Modifier.height(2.dp))

            // Primary Telemetry
            Row(
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.Center,
            ) {
                Text(
                    text = state.primaryMetric,
                    color = Color.White,
                    fontSize = 28.sp,
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.Black,
                )
                Text(
                    text = state.primaryUnit,
                    color = Color(0xFFC8FF00),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(bottom = 4.dp, start = 2.dp),
                )
            }

            Text(
                text = "${state.heartRateBpm} BPM • ${state.statusMessage}",
                color = Color(0xFF8A93A0),
                fontSize = 10.sp,
                textAlign = TextAlign.Center,
            )

            Spacer(modifier = Modifier.height(8.dp))

            // Watch Actions: Voice / SOS
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(0.9f),
            ) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(32.dp)
                        .background(Color(0xFF161A22), shape = RoundedCornerShape(16.dp))
                        .clickable { onVoiceTap() },
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = "Falar",
                        color = Color.White,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                    )
                }

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(32.dp)
                        .background(Color(0x33FF3A5C), shape = RoundedCornerShape(16.dp))
                        .clickable { onSosTap() },
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = "SOS",
                        color = Color(0xFFFF3A5C),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                    )
                }
            }
        }
    }
}
