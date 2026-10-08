package com.fitconnect.android.coach.ui.programs

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import com.fitconnect.android.coach.domain.CoachProgram
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun ProgramsScreen(onOpenBuilder: (String) -> Unit) {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<List<CoachProgram>>?>(null) }
    fun reload() { scope.launch { result = container.coachRepository.programs() } }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_programs")
        reload()
    }

    CoachLoad(result, ::reload) { programs ->
        CoachScreenScaffold(
            title = stringResource(R.string.coach_programs_plans),
            subtitle = stringResource(R.string.coach_templates_drafts_publish_clone_builder),
            testTag = "coach_programs",
            showTitle = false,
        ) {
            item {
                EosPremiumCard {
                    Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                        EliteZenithHeader(
                            sysLabel = stringResource(R.string.coach_programs_command),
                            title = stringResource(R.string.coach_programs_plans),
                            subtitle = stringResource(R.string.coach_template_management_publishing_and_builder_access),
                            badge = {
                                HexBadge(
                                    text = programs.size.coerceAtMost(99).toString().padStart(2, '0'),
                                    tone = HexBadgeTone.Iris,
                                )
                            },
                        )
                        HexStatus(stringResource(R.string.coach_builder_ready))
                    }
                }
            }
            items(programs, key = { it.id }) { program ->
                EosPremiumCard(onClick = { onOpenBuilder(program.id) }) {
                    Text(program.title, style = MaterialTheme.typography.titleLarge)
                    Text(
                        stringResource(R.string.coach_prog_line, program.state.toString(), program.version, program.weeks, program.cycles).let {
                            if (program.template) stringResource(R.string.coach_prog_template_suffix, it) else it
                        },
                        style = MaterialTheme.typography.bodyMedium,
                    )
                    HexStatus(program.state.toString())
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
                        content = {
                            EliteButton(
                                label = stringResource(R.string.coach_clone),
                                variant = EliteButtonVariant.Secondary,
                                onClick = {
                                    scope.launch {
                                        container.coachRepository.cloneProgram(program.id)
                                        reload()
                                    }
                                },
                            )
                            EliteButton(
                                label = stringResource(R.string.coach_open_builder),
                                variant = EliteButtonVariant.Ghost,
                                onClick = { onOpenBuilder(program.id) },
                            )
                        },
                    )
                }
            }
        }
    }
}

@Composable
fun ProgramBuilderScreen(programId: String) {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<CoachProgram>?>(null) }
    fun reload() { scope.launch { result = container.coachRepository.program(programId) } }
    LaunchedEffect(programId) {
        container.platform.analytics.screen("coach_program_builder")
        reload()
    }

    CoachLoad(result, ::reload) { program ->
        CoachScreenScaffold(
            title = program.title,
            subtitle = stringResource(R.string.coach_weeks_cycles_warmup_exercises_supersets_intervals),
            testTag = "coach_program_builder",
            showTitle = false,
        ) {
            item {
                EosPremiumCard {
                    Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                        EliteZenithHeader(
                            sysLabel = stringResource(R.string.coach_builder_command),
                            title = program.title,
                            subtitle = stringResource(R.string.coach_weeks_blocks_warmups_cooldowns_and_media),
                            badge = {
                                HexBadge(
                                    text = program.version.toString().padStart(2, '0'),
                                    tone = HexBadgeTone.Telemetry,
                                )
                            },
                        )
                        HexStatus(program.state.toString())
                    }
                }
            }
            items(program.blocks, key = { it.id }) { block ->
                EosPremiumCard {
                    Text(stringResource(R.string.coach_prog_week, block.week, block.dayLabel, block.title), style = MaterialTheme.typography.titleMedium)
                    Text(stringResource(R.string.coach_warmup), style = MaterialTheme.typography.labelLarge)
                    block.warmup.forEach { Text("· $it", style = MaterialTheme.typography.bodyMedium) }
                    Text(stringResource(R.string.coach_exercises), style = MaterialTheme.typography.labelLarge)
                    block.exercises.forEach { ex ->
                        Text(
                            buildString {
                                append(ex.name)
                                append(" · ")
                                append(ex.detail)
                                if (ex.isSuperset) append(stringResource(R.string.coach_prog_superset))
                                ex.interval?.let { append(stringResource(R.string.coach_prog_interval, it.toString())) }
                                if (ex.restSec > 0) append(stringResource(R.string.coach_prog_rest, ex.restSec))
                            },
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                    Text(stringResource(R.string.coach_cooldown), style = MaterialTheme.typography.labelLarge)
                    block.cooldown.forEach { Text("· $it", style = MaterialTheme.typography.bodyMedium) }
                    block.notes?.let {
                        Text(stringResource(R.string.coach_prog_notes, it), style = MaterialTheme.typography.bodyMedium)
                    }
                    if (block.attachments.isNotEmpty()) {
                        Text(stringResource(R.string.coach_prog_attachments, block.attachments.joinToString()), style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            item {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
                    content = {
                        EliteButton(
                            label = stringResource(R.string.coach_publish),
                            onClick = {
                                scope.launch {
                                    container.coachRepository.publishProgram(program.id)
                                    reload()
                                }
                            },
                        )
                        EliteButton(
                            label = stringResource(R.string.coach_save_draft),
                            variant = EliteButtonVariant.Secondary,
                            onClick = {
                                scope.launch {
                                    container.coachRepository.setProgramDraft(program.id)
                                    reload()
                                }
                            },
                        )
                        EliteButton(
                            label = stringResource(R.string.coach_clone),
                            variant = EliteButtonVariant.Ghost,
                            onClick = {
                                scope.launch { container.coachRepository.cloneProgram(program.id) }
                            },
                        )
                    },
                )
            }
            item {
                Text(
                    stringResource(R.string.coach_prog_versions, program.version),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}
