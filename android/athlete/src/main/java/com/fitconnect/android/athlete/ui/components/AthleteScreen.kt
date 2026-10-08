package com.fitconnect.android.athlete.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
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
import androidx.compose.ui.text.style.TextOverflow
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.LocalAthleteHeaderController
import com.fitconnect.android.design.EliteSurfaceInstrument
import com.fitconnect.android.designui.components.EliteBadge
import com.fitconnect.android.designui.components.EliteErrorView
import com.fitconnect.android.designui.components.EliteLoading
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.motion.EliteEnter
import com.fitconnect.android.designui.theme.EliteMetricTextStyle
import com.fitconnect.android.designui.theme.EliteMonoTextStyle
import com.fitconnect.android.designui.theme.EliteNavChrome
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.common.AppResult
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.foundation.navigation.identityBadgeLabel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun AthleteScreenScaffold(
    title: String,
    testTag: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    overline: String? = stringResource(R.string.athlete_os_overline),
    showTitle: Boolean = true,
    floating: (@Composable BoxScope.() -> Unit)? = null,
    floatingAlignment: Alignment = Alignment.BottomEnd,
    content: LazyListScope.() -> Unit,
) {
    val listState = rememberLazyListState()
    val header = LocalAthleteHeaderController.current
    val scope = rememberCoroutineScope()
    val platform = LocalAthleteContainer.current.platform
    var identityBadge by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(Unit) {
        // Visual QA / release-preview: hide LOCAL_DEMO chrome noise (Phase 0 twin).
        if (platform.config.visualQaChromeDiet) {
            identityBadge = null
            return@LaunchedEffect
        }
        val snap = platform.sessionStore.snapshot()
        identityBadge = identityBadgeLabel(
            isDebugBuild = platform.config.isDebuggable,
            isLocalDemoSession = snap.isLocalDemo,
        )
    }
    DisposableEffect(listState, header) {
        header.onScrollToTop = { scope.launch { listState.animateScrollToItem(0) } }
        onDispose { header.onScrollToTop = {} }
    }
    Box(modifier = modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .fillMaxSize()
                .testTag(testTag),
            contentPadding = PaddingValues(
                start = EliteSpace.Lg,
                end = EliteSpace.Lg,
                top = EliteSpace.Lg,
                // Cradle TRAIN FAB lifts into content; keep CTAs (Start Session) clear of overlap.
                bottom = if (floating != null) {
                    EliteSpace.Huge + EliteSpace.Section + EliteNavChrome.FabLift
                } else {
                    EliteSpace.Xl + EliteNavChrome.FabLift
                },
            ),
            verticalArrangement = Arrangement.spacedBy(EliteSpace.Md),
        ) {
            if (showTitle) {
                item {
                    EliteEnter {
                        Column {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                overline?.let {
                                    EliteSysLabel(
                                        it,
                                        modifier = Modifier.weight(1f, fill = false),
                                    )
                                }
                                identityBadge?.let { label ->
                                    EliteBadge(
                                        text = label,
                                        modifier = Modifier.testTag(
                                            if (label == "LOCAL_DEMO") "athlete_local_demo_badge"
                                            else "athlete_identity_badge",
                                        ),
                                    )
                                }
                            }
                            Text(
                                title,
                                style = MaterialTheme.typography.headlineMedium,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            if (subtitle != null) {
                                Text(
                                    subtitle,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.padding(top = EliteSpace.Xs),
                                )
                            }
                        }
                    }
                }
            }
            content()
        }
        if (floating != null) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(EliteSpace.Lg),
                contentAlignment = floatingAlignment,
                content = { floating() },
            )
        }
    }
}

@Composable
fun <T> AthleteLoad(
    result: AppResult<T>?,
    onRetry: () -> Unit,
    content: @Composable (T) -> Unit,
) {
    var generation by remember { mutableIntStateOf(0) }
    var timedOut by remember { mutableStateOf(false) }
    LaunchedEffect(result, generation) {
        timedOut = false
        if (result != null) return@LaunchedEffect
        delay(EliteSurfaceInstrument.LOAD_TIMEOUT_MS.toLong())
        timedOut = true
    }
    val retry = {
        generation += 1
        onRetry()
    }
    when {
        result is AppResult.Ok -> content(result.value)
        result is AppResult.Err -> EliteErrorView(
            title = stringResource(R.string.athlete_load_error_title),
            body = stringResource(R.string.athlete_load_error_body),
            onRetry = retry,
        )
        timedOut -> EliteErrorView(
            title = stringResource(R.string.athlete_load_timeout_title),
            body = stringResource(R.string.athlete_load_timeout_body),
            onRetry = retry,
        )
        else -> EliteLoading(modifier = Modifier.padding(EliteSpace.Xl))
    }
}

@Composable
fun ScoreBlock(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
) {
    Column(modifier = modifier) {
        Text(
            label.uppercase(),
            style = EliteMonoTextStyle,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
            value,
            style = EliteMetricTextStyle,
            color = MaterialTheme.colorScheme.primary,
        )
    }
}
