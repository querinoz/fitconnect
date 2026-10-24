package com.fitconnect.android.designui.help

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import androidx.annotation.StringRes
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ExpandLess
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material.icons.outlined.OpenInNew
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import com.fitconnect.android.designui.R

/** Canonical contact and legal pages (same as the web footer: apps/web/lib/site/contact.ts). */
object HelpLinks {
    const val SUPPORT_EMAIL = "fitconnectsports@gmail.com"
    const val PRIVACY_URL = "https://fitconnect-phi.vercel.app/privacy"
    const val TERMS_URL = "https://fitconnect-phi.vercel.app/terms"
}

/** FAQ entries describe only shipped behaviour (unified account, Conexões, honest empty states, settings). */
internal val HELP_FAQ: List<Pair<Int, Int>> = listOf(
    R.string.dui_help_q_mode to R.string.dui_help_a_mode,
    R.string.dui_help_q_devices to R.string.dui_help_a_devices,
    R.string.dui_help_q_empty to R.string.dui_help_a_empty,
    R.string.dui_help_q_language to R.string.dui_help_a_language,
    R.string.dui_help_q_privacy to R.string.dui_help_a_privacy,
)

/** Ajuda (mockup 26): FAQ, support email, legal links. Shared by athlete and coach shells. */
@Composable
fun ZenithHelpScreen(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    fun open(intent: Intent) {
        try { context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (_: ActivityNotFoundException) { }
    }
    val subject = stringResource(R.string.dui_help_mail_subject)
    LazyColumn(
        modifier = modifier.fillMaxSize().testTag("screen_help"),
        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        item {
            Text(stringResource(R.string.dui_help_title), style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.onSurface)
            Spacer(Modifier.height(4.dp))
            Text(stringResource(R.string.dui_help_subtitle), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(16.dp))
            SectionLabel(R.string.dui_help_faq)
        }
        HELP_FAQ.forEachIndexed { index, (q, a) ->
            item(key = "faq_$index") { FaqRow(q, a, "help_faq_$index") }
        }
        item {
            Spacer(Modifier.height(16.dp))
            SectionLabel(R.string.dui_help_contact)
            LinkRow(stringResource(R.string.dui_help_email), HelpLinks.SUPPORT_EMAIL, "help_email") {
                open(Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:${HelpLinks.SUPPORT_EMAIL}?subject=${Uri.encode(subject)}")))
            }
            Spacer(Modifier.height(16.dp))
            SectionLabel(R.string.dui_help_legal)
            LinkRow(stringResource(R.string.dui_help_privacy), null, "help_privacy") {
                open(Intent(Intent.ACTION_VIEW, Uri.parse(HelpLinks.PRIVACY_URL)))
            }
            LinkRow(stringResource(R.string.dui_help_terms), null, "help_terms") {
                open(Intent(Intent.ACTION_VIEW, Uri.parse(HelpLinks.TERMS_URL)))
            }
        }
    }
}

@Composable
private fun SectionLabel(@StringRes res: Int) {
    Text(
        stringResource(res).uppercase(),
        style = MaterialTheme.typography.labelMedium,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        modifier = Modifier.padding(vertical = 6.dp),
    )
}

@Composable
private fun FaqRow(@StringRes q: Int, @StringRes a: Int, tag: String) {
    var open by rememberSaveable { mutableStateOf(false) }
    Column(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().heightIn(min = 52.dp).clickable(role = Role.Button) { open = !open }.testTag(tag),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(stringResource(q), style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurface, modifier = Modifier.weight(1f))
            Icon(if (open) Icons.Outlined.ExpandLess else Icons.Outlined.ExpandMore, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        if (open) {
            Text(
                stringResource(a),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(bottom = 12.dp).testTag("${tag}_answer"),
            )
        }
        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
    }
}

@Composable
private fun LinkRow(title: String, detail: String?, tag: String, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = 52.dp).clickable(role = Role.Button, onClick = onClick).testTag(tag),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurface)
            if (detail != null) Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
        }
        Icon(Icons.Outlined.OpenInNew, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
