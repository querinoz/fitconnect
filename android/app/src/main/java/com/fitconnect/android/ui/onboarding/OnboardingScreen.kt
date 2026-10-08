package com.fitconnect.android.ui.onboarding

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.R
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.foundation.layout.Box
import androidx.compose.ui.Alignment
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
import com.fitconnect.android.foundation.identity.IdentityOnboarding
import com.fitconnect.android.foundation.identity.IdentityRemote
import com.fitconnect.android.foundation.authz.UserRole
import com.fitconnect.android.foundation.storage.KeyValueStore
import com.fitconnect.android.foundation.storage.athleteOnboardingGoal
import com.fitconnect.android.foundation.storage.athleteOnboardingSport
import com.fitconnect.android.foundation.storage.athleteOnboardingStep
import com.fitconnect.android.foundation.storage.markOnboardingDone
import com.fitconnect.android.foundation.storage.setAthleteOnboardingGoal
import com.fitconnect.android.foundation.storage.setAthleteOnboardingSport
import com.fitconnect.android.foundation.storage.setAthleteOnboardingStep
import kotlinx.coroutines.launch

private val ATHLETE_STEPS = listOf(
    R.string.onb_step_welcome,
    R.string.onb_step_sport,
    R.string.onb_step_goals,
    R.string.onb_step_wearables,
    R.string.onb_step_plan,
    R.string.onb_step_complete,
)

/**
 * Stored values stay as stable English keys (they go to the identity payload);
 * only the label shown on screen is localized.
 */
private val SPORT_OPTIONS: List<Pair<String, Int>> = listOf(
    "Running" to R.string.onb_sport_running,
    "Cycling" to R.string.onb_sport_cycling,
    "Swimming" to R.string.onb_sport_swimming,
    "Strength" to R.string.onb_sport_strength,
    "Multisport" to R.string.onb_sport_multisport,
)

/** Goal is free text. Known English presets (older installs, store default) still render localized. */
private val GOAL_OPTIONS: List<Pair<String, Int>> = listOf(
    "Build consistency" to R.string.onb_goal_consistency,
    "Race prep" to R.string.onb_goal_race,
    "Recover smarter" to R.string.onb_goal_recover,
    "Strength base" to R.string.onb_goal_strength,
)

private const val WEARABLE_SKIP = "Skip for now"
private val WEARABLE_OPTIONS: List<Pair<String, Int>> = listOf(
    "Apple Watch / Health" to R.string.onb_wearable_apple,
    "Garmin" to R.string.onb_wearable_garmin,
    "Whoop" to R.string.onb_wearable_whoop,
    WEARABLE_SKIP to R.string.onb_wearable_skip,
)

private val PLAN_OPTIONS: List<Pair<String, Int>> = listOf(
    "Train solo" to R.string.onb_plan_solo,
    "Train with a coach" to R.string.onb_plan_coach,
)

@Composable
private fun optionLabel(options: List<Pair<String, Int>>, key: String): String {
    val res = options.firstOrNull { it.first == key }?.second
    return if (res != null) stringResource(res) else key
}

/**
 * First-run athlete onboarding (6 steps). Persists step + selections locally.
 */
@Composable
fun OnboardingScreen(
    keyValueStore: KeyValueStore,
    onFinished: () -> Unit,
    identityRemote: IdentityRemote? = null,
    isLocalDemoSession: Boolean = false,
) {
    val scope = rememberCoroutineScope()
    val focusManager = LocalFocusManager.current
    var step by remember { mutableIntStateOf(0) }
    var sport by remember { mutableStateOf("Running") }
    var goal by remember { mutableStateOf("Build consistency") }
    var wearable by remember { mutableStateOf(WEARABLE_SKIP) }
    var plan by remember { mutableStateOf("Train solo") }
    var hydrated by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        val persistedStep = keyValueStore.athleteOnboardingStep()
        step = maxOf(step, persistedStep)
        sport = keyValueStore.athleteOnboardingSport()
        goal = keyValueStore.athleteOnboardingGoal()
        hydrated = true
    }

    fun persistStep(next: Int) {
        step = next
        scope.launch {
            keyValueStore.setAthleteOnboardingStep(next)
            val remote = identityRemote ?: return@launch
            launch {
                runCatching {
                    remote.putOnboarding(
                        IdentityOnboarding(
                            uid = "",
                            role = UserRole.ATHLETE,
                            step = next,
                            completed = false,
                            payload = org.json.JSONObject()
                                .put("sport", sport)
                                .put("goal", goal)
                                .toString(),
                        ),
                    )
                }
            }
        }
    }

    if (!hydrated) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .testTag("screen_onboarding_loading"),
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
            .testTag("screen_onboarding"),
        verticalArrangement = Arrangement.spacedBy(EliteSpace.Md),
    ) {
        if (isLocalDemoSession) {
            EliteBadge(text = DemoPersona.MODE_LABEL)
        }
        EliteOnboardingProgress(
            step = step,
            total = ATHLETE_STEPS.size,
            modifier = Modifier.testTag("onboarding_step_$step"),
        )
        Text(stringResource(R.string.onb_title), style = MaterialTheme.typography.headlineSmall)
        Text(
            stringResource(R.string.onb_step_format, stringResource(ATHLETE_STEPS[step.coerceIn(0, ATHLETE_STEPS.lastIndex)])),
            style = MaterialTheme.typography.labelLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        when (step) {
            0 -> {
                Text(stringResource(R.string.onb_welcome_title), style = MaterialTheme.typography.titleLarge)
                Text(
                    stringResource(R.string.onb_welcome_body),
                    style = MaterialTheme.typography.bodyLarge,
                )
                EliteButton(
                    label = stringResource(R.string.onb_continue),
                    onClick = { persistStep(1) },
                    modifier = Modifier.testTag("onboarding_continue"),
                )
            }
            1 -> {
                Text(stringResource(R.string.onb_sport_title), style = MaterialTheme.typography.titleMedium)
                SPORT_OPTIONS.forEach { (option, labelRes) ->
                    EliteChip(
                        label = stringResource(labelRes),
                        selected = sport == option,
                        onClick = {
                            sport = option
                            scope.launch { keyValueStore.setAthleteOnboardingSport(option) }
                        },
                    )
                }
                Text(stringResource(R.string.onb_selected_format, optionLabel(SPORT_OPTIONS, sport)), style = MaterialTheme.typography.bodyMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(0) })
                    EliteButton(
                        label = stringResource(R.string.onb_continue),
                        onClick = { persistStep(2) },
                        modifier = Modifier.testTag("onboarding_continue"),
                    )
                }
            }
            2 -> {
                Text(stringResource(R.string.onb_goal_title), style = MaterialTheme.typography.titleMedium)
                GOAL_OPTIONS.forEach { (goalKey, goalRes) ->
                    // Goal is free text, so the chip writes the label the athlete sees.
                    val option = stringResource(goalRes)
                    EliteChip(
                        label = option,
                        selected = goal == option || goal == goalKey,
                        onClick = {
                            goal = option
                            scope.launch { keyValueStore.setAthleteOnboardingGoal(option) }
                        },
                    )
                }
                EliteTextField(
                    value = optionLabel(GOAL_OPTIONS, goal),
                    onValueChange = {
                        goal = it
                        scope.launch { keyValueStore.setAthleteOnboardingGoal(it) }
                    },
                    label = stringResource(R.string.onb_goal_label),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                    keyboardActions = KeyboardActions(onDone = { focusManager.clearFocus() }),
                    modifier = Modifier.testTag("onboarding_goal"),
                )
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(1) })
                    EliteButton(
                        label = stringResource(R.string.onb_continue),
                        enabled = goal.isNotBlank(),
                        onClick = { persistStep(3) },
                        modifier = Modifier.testTag("onboarding_continue"),
                    )
                }
            }
            3 -> {
                Text(stringResource(R.string.onb_wearables_title), style = MaterialTheme.typography.titleMedium)
                Text(
                    if (isLocalDemoSession) {
                        stringResource(R.string.onb_wearables_body_demo)
                    } else {
                        stringResource(R.string.onb_wearables_body)
                    },
                    style = MaterialTheme.typography.bodyMedium,
                )
                WEARABLE_OPTIONS.forEach { (option, labelRes) ->
                    EliteChip(label = stringResource(labelRes), selected = wearable == option, onClick = { wearable = option })
                }
                Text(stringResource(R.string.onb_selected_format, optionLabel(WEARABLE_OPTIONS, wearable)), style = MaterialTheme.typography.bodyMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(2) })
                    EliteButton(
                        label = stringResource(R.string.onb_skip),
                        variant = EliteButtonVariant.Secondary,
                        onClick = {
                            wearable = WEARABLE_SKIP
                            persistStep(4)
                        },
                        modifier = Modifier.testTag("onboarding_skip"),
                    )
                    EliteButton(
                        label = stringResource(R.string.onb_continue),
                        onClick = { persistStep(4) },
                        modifier = Modifier.testTag("onboarding_continue"),
                    )
                }
            }
            4 -> {
                Text(stringResource(R.string.onb_plan_title), style = MaterialTheme.typography.titleMedium)
                EliteCard {
                    Text(
                        if (isLocalDemoSession) stringResource(R.string.onb_plan_name_demo) else stringResource(R.string.onb_plan_name),
                        style = MaterialTheme.typography.titleMedium,
                    )
                    Text(
                        stringResource(R.string.onb_plan_features),
                        style = MaterialTheme.typography.bodyMedium,
                    )
                    if (isLocalDemoSession) {
                        Text(stringResource(R.string.onb_plan_demo_billing), style = MaterialTheme.typography.bodySmall)
                    }
                }
                // Training-plan preference only — not an account type (every account is an Athlete).
                PLAN_OPTIONS.forEach { (option, labelRes) ->
                    EliteChip(label = stringResource(labelRes), selected = plan == option, onClick = { plan = option })
                }
                Text(stringResource(R.string.onb_selected_format, optionLabel(PLAN_OPTIONS, plan)), style = MaterialTheme.typography.bodyMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(3) })
                    EliteButton(
                        label = stringResource(R.string.onb_continue),
                        onClick = { persistStep(5) },
                        modifier = Modifier.testTag("onboarding_continue"),
                    )
                }
            }
            else -> {
                Text(stringResource(R.string.onb_ready_title), style = MaterialTheme.typography.titleLarge)
                EliteCard {
                    Text(stringResource(R.string.onb_summary_sport, optionLabel(SPORT_OPTIONS, sport)), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.onb_summary_goal, optionLabel(GOAL_OPTIONS, goal)), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.onb_summary_wearable, optionLabel(WEARABLE_OPTIONS, wearable)), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.onb_summary_plan, optionLabel(PLAN_OPTIONS, plan)), style = MaterialTheme.typography.bodyLarge)
                }
                Spacer(modifier = Modifier.height(EliteSpace.Md))
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(label = stringResource(R.string.onb_back), variant = EliteButtonVariant.Ghost, onClick = { persistStep(4) })
                    EliteButton(
                        label = stringResource(R.string.onb_finish),
                        modifier = Modifier.testTag("onboarding_finish"),
                        onClick = {
                            scope.launch {
                                keyValueStore.markOnboardingDone()
                                onFinished()
                                val remote = identityRemote ?: return@launch
                                launch {
                                    runCatching {
                                        remote.putOnboarding(
                                            IdentityOnboarding(
                                                uid = "",
                                                role = UserRole.ATHLETE,
                                                step = 5,
                                                completed = true,
                                                payload = org.json.JSONObject()
                                                    .put("sport", sport)
                                                    .put("goal", goal)
                                                    .toString(),
                                            ),
                                        )
                                    }
                                }
                            }
                        },
                    )
                }
            }
        }
    }
}
