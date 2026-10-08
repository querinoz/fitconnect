package com.fitconnect.android.athlete.ui.ai

import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.ai.assistant.MorningBrief
import com.fitconnect.android.ai.domain.AiConversationResponse
import com.fitconnect.android.ai.domain.AiRole
import com.fitconnect.android.ai.domain.FeedbackLabel
import com.fitconnect.android.ai.permissions.AiPrincipal
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.designui.components.AiInsightCard
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteTextField
import kotlinx.coroutines.launch

@Composable
fun AthleteAiScreen() {
    val container = LocalAthleteContainer.current
    val scope = rememberCoroutineScope()
    var athleteId by remember { mutableStateOf("") }
    var brief by remember { mutableStateOf<MorningBrief?>(null) }
    var answer by remember { mutableStateOf<AiConversationResponse?>(null) }
    var question by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }

    fun reload() {
        scope.launch {
            val uid = container.platform.sessionStore.canonicalAthleteId()
            athleteId = uid
            runCatching { container.ai.engine.athleteMorningBrief(uid) }
                .onSuccess { brief = it; error = null }
                .onFailure { error = it.message }
        }
    }

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_ai")
        reload()
    }

    AthleteScreenScaffold(
        title = stringResource(R.string.athlete_ai_title),
        subtitle = stringResource(R.string.athlete_ai_subtitle),
        testTag = "athlete_ai",
    ) {
        item {
            EliteCard {
                Text(stringResource(R.string.athlete_ai_disclaimer), style = MaterialTheme.typography.bodySmall)
                brief?.let { b ->
                    val now = remember(b) { System.currentTimeMillis() }
                    val age = AiCopy.updatedAgo(now, b.summary.timestampEpochMs).resolve()
                    val offline = stringResource(R.string.athlete_ai_offline)
                    Text(
                        if (b.offline) "$age · $offline" else age,
                        style = MaterialTheme.typography.labelSmall,
                        modifier = Modifier.testTag("athlete_ai_updated"),
                    )
                }
            }
        }
        error?.let { msg ->
            item { Text(msg, color = MaterialTheme.colorScheme.error) }
        }
        items(brief?.insights.orEmpty(), key = { it.id }) { insight ->
            val title = AiCopy.title(insight).resolve()
            val whyText = stringResource(R.string.athlete_ai_why_prefix, title)
            val coachText = stringResource(R.string.athlete_ai_ask_coach_prefix, title)
            AiInsightCard(
                title = title,
                summary = AiCopy.summary(insight).map { it.resolve() }.joinToString(" "),
                confidence = AiCopy.confidence(insight.confidence).resolve(),
                evidence = insight.evidence.map { AiCopy.evidence(it).resolve() },
                limitations = AiCopy.limitations(insight).map { it.resolve() },
                recommendedAction = AiCopy.action(insight)?.resolve(),
                onAskWhy = { question = whyText },
                onDismiss = { },
                onAskCoach = { question = coachText },
                onFeedbackHelpful = {
                    container.ai.feedback.submit(insight.id, athleteId, FeedbackLabel.HELPFUL)
                },
                onFeedbackNotHelpful = {
                    container.ai.feedback.submit(insight.id, athleteId, FeedbackLabel.NOT_HELPFUL)
                },
            )
        }
        items(brief?.recommendations.orEmpty(), key = { it.id }) { rec ->
            val copy = AiCopy.recommendation(rec)?.map { it.resolve() }
            val source = brief?.insights?.firstOrNull { it.id == rec.sourceInsightId }
            val reason = source?.let { AiCopy.summary(it).map { t -> t.resolve() }.joinToString(" ") } ?: rec.reason
            EliteCard {
                Text(copy?.get(0) ?: rec.title, style = MaterialTheme.typography.titleSmall)
                Text(reason)
                Text(stringResource(R.string.athlete_ai_rec_benefit, copy?.get(1) ?: rec.expectedBenefit), style = MaterialTheme.typography.bodySmall)
                Text(stringResource(R.string.athlete_ai_rec_risk, copy?.get(2) ?: rec.potentialRisk), style = MaterialTheme.typography.bodySmall)
                Text(stringResource(R.string.athlete_ai_rec_alternative, copy?.get(3) ?: rec.alternative), style = MaterialTheme.typography.bodySmall)
                Text(
                    stringResource(R.string.athlete_ai_rec_overrideable, AiCopy.confidence(rec.confidence).resolve()),
                    style = MaterialTheme.typography.labelSmall,
                )
            }
        }
        item {
            EliteTextField(
                value = question,
                onValueChange = { question = it },
                label = stringResource(R.string.athlete_ai_input_label),
                modifier = Modifier.testTag("athlete_ai_input"),
            )
        }
        item {
            val defaultQuestion = stringResource(R.string.athlete_ai_default_question)
            EliteButton(
                label = stringResource(R.string.athlete_ai_ask),
                onClick = {
                    scope.launch {
                        answer = container.ai.engine.ask(
                            AiPrincipal(athleteId, AiRole.ATHLETE),
                            athleteId,
                            question.ifBlank { defaultQuestion },
                            sessionId = "athlete-ai",
                        )
                    }
                },
            )
        }
        answer?.let { response ->
            item {
                EliteCard {
                    Text(response.message, style = MaterialTheme.typography.bodyMedium)
                    if (response.refused) {
                        Text(stringResource(R.string.athlete_ai_refused, response.refusalReason ?: ""), color = MaterialTheme.colorScheme.error)
                    }
                    Text(
                        stringResource(R.string.athlete_ai_model_line, response.modelId, response.promptVersion, AiCopy.confidence(response.confidence).resolve()),
                        style = MaterialTheme.typography.labelSmall,
                    )
                }
            }
        }
    }
}
