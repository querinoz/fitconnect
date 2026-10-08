package com.fitconnect.android.ui.onboarding

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.R
import com.fitconnect.android.designui.components.EliteBadge
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.android.designui.components.EliteLoading
import com.fitconnect.android.designui.components.EliteOnboardingProgress
import com.fitconnect.android.designui.components.EliteTextField
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.auth.DemoPersona
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.identity.IdentityOnboarding
import com.fitconnect.android.foundation.identity.IdentityRemote
import com.fitconnect.android.foundation.storage.KeyValueStore
import com.fitconnect.android.foundation.storage.coachOnboardingStep
import com.fitconnect.android.foundation.storage.markCoachOnboardingDone
import com.fitconnect.android.foundation.storage.setCoachOnboardingStep
import kotlinx.coroutines.launch

private val COACH_STEPS = listOf(
    R.string.onb_coach_step_profile,
    R.string.onb_coach_step_specialization,
    R.string.onb_coach_step_documents,
    R.string.onb_coach_step_pricing,
    R.string.onb_coach_step_stripe,
    R.string.onb_coach_step_review,
)

/**
 * Choice values stay as stable English keys (sent in the onboarding payload / kept in
 * state); only the label shown to the coach is localized.
 */
@Composable
private fun coachChoiceLabel(value: String): String = when (value) {
    "Endurance" -> stringResource(R.string.onb_coach_spec_endurance)
    "Strength" -> stringResource(R.string.onb_coach_spec_strength)
    "Hybrid" -> stringResource(R.string.onb_coach_spec_hybrid)
    "Recovery" -> stringResource(R.string.onb_coach_spec_recovery)
    "Uploaded (LOCAL_DEMO)" -> stringResource(R.string.onb_coach_doc_uploaded_demo)
    "Skip for now" -> stringResource(R.string.onb_coach_doc_skip)
    "Connect pending (LOCAL_DEMO)" -> stringResource(R.string.onb_coach_stripe_pending_demo)
    "Simulated connected" -> stringResource(R.string.onb_coach_stripe_simulated)
    "Connect pending" -> stringResource(R.string.onb_coach_stripe_pending)
    else -> value
}

/**
 * Coach onboarding name prefill. Only the signed-in account's own identity profile name is
 * used, else empty. Text the user has already typed is never replaced.
 */
internal object CoachOnboardingPrefill {
    fun displayName(current: String, profileName: String?): String {
        if (current.isNotBlank()) return current
        return profileName?.trim().orEmpty()
    }
}

@Composable
fun CoachOnboardingScreen(
    keyValueStore: KeyValueStore,
    onFinished: () -> Unit,
    identityRemote: IdentityRemote? = null,
    isLocalDemoSession: Boolean = false,
) {
    val scope = rememberCoroutineScope()
    var step by remember { mutableIntStateOf(0) }
    // Never a fixture name: prefilled only from this account's own data (see CoachOnboardingPrefill).
    var displayName by remember { mutableStateOf("") }
    var specialty by remember { mutableStateOf("Endurance") }
    var documentState by remember {
        mutableStateOf(if (isLocalDemoSession) "Uploaded (LOCAL_DEMO)" else "Skip for now")
    }
    var hourly by remember { mutableStateOf("45") }
    var stripeState by remember {
        mutableStateOf(if (isLocalDemoSession) "Connect pending (LOCAL_DEMO)" else "Connect pending")
    }
    var hydrated by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        step = keyValueStore.coachOnboardingStep()
        hydrated = true
        val remote = identityRemote ?: return@LaunchedEffect
        // Not the saved onboarding payload: older builds wrote a fixture name there.
        val profileName = (remote.getProfile() as? AppResult.Ok)?.value?.displayName
        displayName = CoachOnboardingPrefill.displayName(displayName, profileName)
    }

    fun persistStep(next: Int) {
        step = next
        scope.launch {
            keyValueStore.setCoachOnboardingStep(next)
            identityRemote?.putOnboarding(
                IdentityOnboarding(
                    uid = "",
                    // Never send a coach role: Coach is a server entitlement, not a client claim.
                    role = null,
                    step = next,
                    completed = false,
                    payload = org.json.JSONObject()
                        .put("displayName", displayName)
                        .put("specialty", specialty)
                        .toString(),
                ),
            )
        }
    }

    if (!hydrated) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .testTag("screen_coach_onboarding_loading"),
            contentAlignment = Alignment.Center,
        ) {
            EliteLoading(label = "SYS.ONBOARD")
        }
        return
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(EliteSpace.Xl)
            .testTag("screen_coach_onboarding"),
        verticalArrangement = Arrangement.spacedBy(EliteSpace.Md),
    ) {
        if (isLocalDemoSession) {
            EliteBadge(text = DemoPersona.MODE_LABEL)
        }
        EliteOnboardingProgress(step = step, total = COACH_STEPS.size)
        Text(stringResource(R.string.onb_coach_title), style = MaterialTheme.typography.headlineSmall)
        Text(
            stringResource(R.string.onb_coach_subtitle, stringResource(COACH_STEPS[step])),
            style = MaterialTheme.typography.labelLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        when (step) {
            0 -> {
                Text(stringResource(R.string.onb_coach_profile_title), style = MaterialTheme.typography.titleMedium)
                EliteTextField(
                    value = displayName,
                    onValueChange = { displayName = it },
                    label = stringResource(R.string.onb_coach_display_name),
                    modifier = Modifier.testTag("coach_onboarding_name"),
                )
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(
                        label = stringResource(R.string.onb_coach_continue),
                        enabled = displayName.isNotBlank(),
                        onClick = { persistStep(1) },
                    )
                }
            }
            1 -> {
                Text(stringResource(R.string.onb_coach_step_specialization), style = MaterialTheme.typography.titleMedium)
                listOf("Endurance", "Strength", "Hybrid", "Recovery").forEach { option ->
                    EliteChip(label = coachChoiceLabel(option), selected = specialty == option, onClick = { specialty = option })
                }
                Text(stringResource(R.string.onb_coach_selected, coachChoiceLabel(specialty)), style = MaterialTheme.typography.bodyMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_coach_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(0) })
                    EliteButton(label = stringResource(R.string.onb_coach_continue), onClick = { persistStep(2) })
                }
            }
            2 -> {
                Text(stringResource(R.string.onb_coach_step_documents), style = MaterialTheme.typography.titleMedium)
                Text(
                    if (isLocalDemoSession) {
                        stringResource(R.string.onb_coach_docs_demo)
                    } else {
                        stringResource(R.string.onb_coach_docs_live)
                    },
                    style = MaterialTheme.typography.bodyMedium,
                )
                val docOptions = if (isLocalDemoSession) {
                    listOf("Uploaded (LOCAL_DEMO)", "Skip for now")
                } else {
                    listOf("Skip for now")
                }
                docOptions.forEach { option ->
                    EliteChip(label = coachChoiceLabel(option), selected = documentState == option, onClick = { documentState = option })
                }
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_coach_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(1) })
                    EliteButton(label = stringResource(R.string.onb_coach_continue), onClick = { persistStep(3) })
                }
            }
            3 -> {
                Text(stringResource(R.string.onb_coach_step_pricing), style = MaterialTheme.typography.titleMedium)
                EliteTextField(
                    value = hourly,
                    onValueChange = { hourly = it.filter { ch -> ch.isDigit() }.take(4) },
                    label = stringResource(R.string.onb_coach_hourly),
                )
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_coach_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(2) })
                    EliteButton(
                        label = stringResource(R.string.onb_coach_continue),
                        enabled = hourly.toIntOrNull()?.let { it > 0 } == true,
                        onClick = { persistStep(4) },
                    )
                }
            }
            4 -> {
                Text(stringResource(R.string.onb_coach_step_stripe), style = MaterialTheme.typography.titleMedium)
                EliteCard {
                    Text(
                        if (isLocalDemoSession) {
                            stringResource(R.string.onb_coach_stripe_demo)
                        } else {
                            stringResource(R.string.onb_coach_stripe_live)
                        },
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
                val stripeOptions = if (isLocalDemoSession) {
                    listOf("Connect pending (LOCAL_DEMO)", "Simulated connected")
                } else {
                    listOf("Connect pending")
                }
                stripeOptions.forEach { option ->
                    EliteChip(label = coachChoiceLabel(option), selected = stripeState == option, onClick = { stripeState = option })
                }
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_coach_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(3) })
                    EliteButton(label = stringResource(R.string.onb_coach_continue), onClick = { persistStep(5) })
                }
            }
            else -> {
                Text(stringResource(R.string.onb_coach_step_review), style = MaterialTheme.typography.titleLarge)
                EliteCard {
                    Text(stringResource(R.string.onb_coach_review_name, displayName), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.onb_coach_review_specialty, coachChoiceLabel(specialty)), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.onb_coach_review_documents, coachChoiceLabel(documentState)), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.onb_coach_review_rate, hourly), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.onb_coach_review_payouts, coachChoiceLabel(stripeState)), style = MaterialTheme.typography.bodyLarge)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_coach_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(4) })
                    EliteButton(
                        label = stringResource(R.string.onb_coach_finish),
                        modifier = Modifier.testTag("coach_onboarding_finish"),
                        onClick = {
                            scope.launch {
                                keyValueStore.markCoachOnboardingDone()
                                identityRemote?.putOnboarding(
                                    IdentityOnboarding(
                                        uid = "",
                                        role = null,
                                        step = 5,
                                        completed = true,
                                        payload = org.json.JSONObject()
                                            .put("displayName", displayName)
                                            .put("specialty", specialty)
                                            .toString(),
                                    ),
                                )
                                onFinished()
                            }
                        },
                    )
                }
            }
        }
    }
}
