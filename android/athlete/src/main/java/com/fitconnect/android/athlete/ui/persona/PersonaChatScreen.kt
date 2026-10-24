package com.fitconnect.android.athlete.ui.persona

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material3.AssistChip
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.foundation.common.AppError
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import org.json.JSONObject

private data class ChatLine(val mine: Boolean, val text: String)

private enum class PersonaIssue { NEEDS_ACCOUNT, FAILED }

/** Persona chat (mockup 22) on the real POST /api/persona/chat (Firebase bearer). Nothing is generated locally. */
@Composable
fun PersonaChatScreen() {
    val container = LocalAthleteContainer.current
    val scope = rememberCoroutineScope()
    var isDemo by remember { mutableStateOf(false) }
    var persona by remember { mutableStateOf("leo") }
    val lines = remember { mutableStateListOf<ChatLine>() }
    var input by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    var issue by remember { mutableStateOf<PersonaIssue?>(null) }
    var lastMessage by remember { mutableStateOf<String?>(null) }
    val listState = rememberLazyListState()

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_persona")
        isDemo = container.platform.sessionStore.snapshot().isLocalDemo
        if (isDemo) issue = PersonaIssue.NEEDS_ACCOUNT
    }
    LaunchedEffect(lines.size) { if (lines.isNotEmpty()) listState.animateScrollToItem(lines.size - 1) }

    fun send(text: String, echo: Boolean = true) {
        val msg = text.trim()
        if (msg.isEmpty() || sending || isDemo) return
        if (echo) lines += ChatLine(true, msg)
        lastMessage = msg
        sending = true
        issue = null
        scope.launch {
            val body = JSONObject().put("message", msg).put("persona", persona).toString()
            when (val r = container.platform.apiClient.post("/api/persona/chat", body)) {
                is AppResult.Ok -> {
                    val reply = runCatching { JSONObject(r.value).optString("message") }.getOrNull().orEmpty()
                    if (reply.isBlank()) issue = PersonaIssue.FAILED else { lines += ChatLine(false, reply); lastMessage = null }
                }
                is AppResult.Err -> issue = when (val e = r.error) {
                    is AppError.Auth -> PersonaIssue.NEEDS_ACCOUNT
                    is AppError.Api -> if (e.statusCode == 401 || e.statusCode == 403) PersonaIssue.NEEDS_ACCOUNT else PersonaIssue.FAILED
                    else -> PersonaIssue.FAILED
                }
            }
            sending = false
        }
    }

    Column(Modifier.fillMaxSize().imePadding().testTag("athlete_persona")) {
        Column(Modifier.padding(horizontal = 20.dp, vertical = 16.dp)) {
            Text(stringResource(R.string.persona_title), style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.onSurface)
            Text(stringResource(R.string.persona_subtitle), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(selected = persona == "leo", onClick = { persona = "leo" }, label = { Text("Leo") }, modifier = Modifier.testTag("persona_pick_leo"))
                FilterChip(selected = persona == "maya", onClick = { persona = "maya" }, label = { Text("Maya") }, modifier = Modifier.testTag("persona_pick_maya"))
            }
        }
        LazyColumn(
            state = listState,
            modifier = Modifier.weight(1f).fillMaxWidth(),
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (lines.isEmpty() && issue == null) {
                item {
                    Text(stringResource(R.string.persona_empty), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.testTag("persona_empty"))
                    Spacer(Modifier.height(12.dp))
                    listOf(R.string.persona_suggest_1, R.string.persona_suggest_2, R.string.persona_suggest_3).forEach { res ->
                        val s = stringResource(res)
                        AssistChip(onClick = { send(s) }, label = { Text(s) })
                    }
                }
            }
            items(lines) { line ->
                Box(Modifier.fillMaxWidth(), contentAlignment = if (line.mine) Alignment.CenterEnd else Alignment.CenterStart) {
                    Text(
                        line.text,
                        style = MaterialTheme.typography.bodyMedium,
                        color = if (line.mine) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.widthIn(max = 300.dp)
                            .background(if (line.mine) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(16.dp))
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                    )
                }
            }
            if (sending) item { Text(stringResource(R.string.persona_thinking), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            when (issue) {
                PersonaIssue.NEEDS_ACCOUNT -> item {
                    Column(Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(16.dp)).padding(16.dp).testTag("persona_needs_account")) {
                        Text(stringResource(R.string.persona_needs_account_title), style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurface)
                        Spacer(Modifier.height(4.dp))
                        Text(stringResource(R.string.persona_needs_account_body), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                PersonaIssue.FAILED -> item {
                    Column(Modifier.fillMaxWidth().testTag("persona_error")) {
                        Text(stringResource(R.string.persona_failed), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.error)
                        TextButton(onClick = { lastMessage?.let { send(it, echo = false) } }, enabled = lastMessage != null) { Text(stringResource(R.string.persona_retry)) }
                    }
                }
                null -> Unit
            }
        }
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(
                value = input,
                onValueChange = { input = it },
                enabled = !isDemo,
                placeholder = { Text(stringResource(R.string.persona_input_hint)) },
                modifier = Modifier.weight(1f).testTag("persona_input"),
                maxLines = 4,
            )
            IconButton(
                onClick = { send(input); input = "" },
                enabled = !isDemo && !sending && input.isNotBlank(),
                modifier = Modifier.testTag("persona_send"),
            ) { Icon(Icons.AutoMirrored.Filled.Send, contentDescription = stringResource(R.string.persona_send)) }
        }
    }
}
