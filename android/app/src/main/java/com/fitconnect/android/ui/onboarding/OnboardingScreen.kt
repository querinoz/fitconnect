package com.fitconnect.android.ui.onboarding

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import com.fitconnect.android.R
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteTextField
import com.fitconnect.android.foundation.authz.UserRole
import com.fitconnect.android.foundation.identity.IdentityOnboarding
import com.fitconnect.android.foundation.identity.IdentityRemote
import com.fitconnect.android.foundation.storage.KeyValueStore
import com.fitconnect.android.foundation.storage.athleteOnboardingGoal
import com.fitconnect.android.foundation.storage.athleteOnboardingSport
import com.fitconnect.android.foundation.storage.athleteOnboardingStep
import com.fitconnect.android.foundation.storage.markOnboardingDone
import com.fitconnect.android.foundation.storage.setAthleteOnboardingGoal
import com.fitconnect.android.foundation.storage.setAthleteOnboardingSport
import com.fitconnect.android.foundation.storage.setAthleteOnboardingStep
import kotlinx.coroutines.launch

private const val STEP_COUNT = 6

/** Stored values stay as stable English keys (identity payload); only labels are localized. */
private val SPORT_OPTIONS: List<Pair<String, Int>> = listOf(
    "Running" to R.string.onb_sport_running,
    "Cycling" to R.string.onb_sport_cycling,
    "Swimming" to R.string.onb_sport_swimming,
    "Strength" to R.string.onb_sport_strength,
    "Multisport" to R.string.onb_sport_multisport,
)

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
 * First-run athlete setup in the Zenith style: calm single-column steps, thin progress,
 * no system/demo chrome and no plan or billing copy (preferences only).
 */
@Composable
fun OnboardingScreen(
    keyValueStore: KeyValueStore,
    onFinished: () -> Unit,
    identityRemote: IdentityRemote? = null,
    @Suppress("UNUSED_PARAMETER") isLocalDemoSession: Boolean = false,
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
        step = maxOf(step, keyValueStore.athleteOnboardingStep()).coerceIn(0, STEP_COUNT - 1)
        sport = keyValueStore.athleteOnboardingSport()
        goal = keyValueStore.athleteOnboardingGoal()
        hydrated = true
    }

    fun sync(next: Int, completed: Boolean) {
        val remote = identityRemote ?: return
        scope.launch {
            runCatching {
                remote.putOnboarding(
                    IdentityOnboarding(
                        uid = "",
                        role = UserRole.ATHLETE,
                        step = next,
                        completed = completed,
                        payload = org.json.JSONObject().put("sport", sport).put("goal", goal).toString(),
                    ),
                )
            }
        }
    }

    fun persistStep(next: Int) {
        step = next
        scope.launch { keyValueStore.setAthleteOnboardingStep(next) }
        sync(next, completed = false)
    }

    fun finish() {
        scope.launch {
            keyValueStore.markOnboardingDone()
            onFinished()
        }
        sync(STEP_COUNT - 1, completed = true)
    }

    if (!hydrated) {
        Box(Modifier.fillMaxSize().testTag("screen_onboarding_loading"), contentAlignment = Alignment.Center) {
            CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
        }
        return
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .imePadding()
            .padding(horizontal = 24.dp, vertical = 16.dp)
            .testTag("screen_onboarding"),
    ) {
        // Header: back + quiet step counter + thin progress.
        Row(Modifier.fillMaxWidth().height(48.dp), verticalAlignment = Alignment.CenterVertically) {
            if (step > 0) {
                TextButton(onClick = { persistStep(step - 1) }, modifier = Modifier.testTag("onboarding_back")) {
                    Text(stringResource(R.string.onb_back))
                }
            }
            Spacer(Modifier.weight(1f))
            Text(
                stringResource(R.string.onb_step_counter, step + 1, STEP_COUNT),
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.testTag("onboarding_step_$step"),
            )
        }
        LinearProgressIndicator(
            progress = { (step + 1) / STEP_COUNT.toFloat() },
            modifier = Modifier.fillMaxWidth().height(4.dp),
            color = MaterialTheme.colorScheme.primary,
            trackColor = MaterialTheme.colorScheme.surfaceVariant,
        )
        Spacer(Modifier.height(32.dp))

        Column(
            Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            when (step) {
                0 -> {
                    StepTitle(R.string.onb_welcome_title)
                    StepBody(stringResource(R.string.onb_welcome_body))
                }
                1 -> {
                    StepTitle(R.string.onb_sport_title)
                    Options(SPORT_OPTIONS, selected = { it == sport }) {
                        sport = it
                        scope.launch { keyValueStore.setAthleteOnboardingSport(it) }
                    }
                }
                2 -> {
                    StepTitle(R.string.onb_goal_title)
                    val labels = GOAL_OPTIONS.map { it.first to stringResource(it.second) }
                    @OptIn(ExperimentalLayoutApi::class)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        labels.forEach { (key, label) ->
                            FilterChip(
                                selected = goal == label || goal == key,
                                onClick = {
                                    goal = label
                                    scope.launch { keyValueStore.setAthleteOnboardingGoal(label) }
                                },
                                label = { Text(label) },
                            )
                        }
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
                        modifier = Modifier.fillMaxWidth().testTag("onboarding_goal"),
                    )
                }
                3 -> {
                    StepTitle(R.string.onb_wearables_title)
                    StepBody(stringResource(R.string.onb_wearables_body))
                    Options(WEARABLE_OPTIONS, selected = { it == wearable }) { wearable = it }
                }
                4 -> {
                    StepTitle(R.string.onb_plan_title)
                    StepBody(stringResource(R.string.onb_plan_body))
                    Options(PLAN_OPTIONS, selected = { it == plan }) { plan = it }
                }
                else -> {
                    StepTitle(R.string.onb_ready_title)
                    SummaryRow(R.string.onb_step_sport, optionLabel(SPORT_OPTIONS, sport))
                    SummaryRow(R.string.onb_step_goals, optionLabel(GOAL_OPTIONS, goal))
                    SummaryRow(R.string.onb_step_wearables, optionLabel(WEARABLE_OPTIONS, wearable))
                    SummaryRow(R.string.onb_step_plan, optionLabel(PLAN_OPTIONS, plan))
                    StepBody(stringResource(R.string.onb_ready_body))
                }
            }
        }

        Spacer(Modifier.height(16.dp))
        if (step == 3) {
            TextButton(
                onClick = { wearable = WEARABLE_SKIP; persistStep(4) },
                modifier = Modifier.fillMaxWidth().testTag("onboarding_skip"),
            ) { Text(stringResource(R.string.onb_skip)) }
        }
        if (step < STEP_COUNT - 1) {
            EliteButton(
                label = stringResource(R.string.onb_continue),
                enabled = step != 2 || goal.isNotBlank(),
                onClick = { persistStep(step + 1) },
                modifier = Modifier.fillMaxWidth().testTag("onboarding_continue"),
            )
        } else {
            EliteButton(
                label = stringResource(R.string.onb_finish),
                onClick = ::finish,
                modifier = Modifier.fillMaxWidth().testTag("onboarding_finish"),
            )
        }
    }
}

@Composable
private fun StepTitle(res: Int) {
    Text(stringResource(res), style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.onSurface)
}

@Composable
private fun StepBody(text: String) {
    Text(text, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Options(options: List<Pair<String, Int>>, selected: (String) -> Boolean, onPick: (String) -> Unit) {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        options.forEach { (key, res) ->
            FilterChip(selected = selected(key), onClick = { onPick(key) }, label = { Text(stringResource(res)) })
        }
    }
}

@Composable
private fun SummaryRow(labelRes: Int, value: String) {
    Row(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
        Text(stringResource(labelRes), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(1f))
        Text(value, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface)
    }
}
