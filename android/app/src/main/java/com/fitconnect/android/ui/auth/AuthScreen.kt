package com.fitconnect.android.ui.auth

import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material.icons.outlined.MarkEmailRead
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.activity.ComponentActivity
import androidx.activity.compose.LocalActivity
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.fitconnect.android.R
import com.fitconnect.android.auth.AndroidFederatedAuthHost
import com.fitconnect.android.auth.GoogleWebClientIds
import com.fitconnect.android.designui.atmosphere.HoneycombAtmosphere
import com.fitconnect.android.designui.brand.EosFitConnectLockup
import com.fitconnect.android.designui.components.EliteAppearancePicker
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteCardVariant
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.components.EliteTextField
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.foundation.auth.FederatedAuthHost
import com.fitconnect.android.foundation.auth.UnavailableFederatedAuthHost
import com.fitconnect.android.foundation.config.AppConfig
import com.fitconnect.android.foundation.theme.AccentPreset
import com.fitconnect.android.foundation.theme.ThemeMode
import com.fitconnect.android.ui.theme.LocalAppContainer
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Unified FitConnect login — one account, one session.
 *
 * Athlete / Coach is NEVER chosen here. Capabilities come from entitlements after
 * authentication; Active Mode is switched from Profile.
 */
@Composable
fun AuthScreen(
    config: AppConfig,
    onSignedIn: () -> Unit,
) {
    val container = LocalAppContainer.current
    val activity = checkNotNull(LocalActivity.current) as ComponentActivity
    val host = remember(activity, config.firebaseAuthConfigured) {
        if (config.firebaseAuthConfigured) {
            AndroidFederatedAuthHost(activity) { GoogleWebClientIds.resolve(activity) }
        } else {
            UnavailableFederatedAuthHost
        }
    }
    val viewModel: AuthViewModel = viewModel(factory = AuthViewModel.factory(container))
    val state by viewModel.state.collectAsState()
    val themeMode by container.themeSettings.observe().collectAsState(initial = ThemeMode.DARK)
    val accent by container.themeSettings.observeAccent().collectAsState(initial = AccentPreset.VOLTLINE)
    val scope = rememberCoroutineScope()
    val reduceMotion = reduceMotionEnabled()
    val busy = state.phase == AuthPhase.AUTHENTICATING ||
        state.phase == AuthPhase.VERIFYING ||
        state.phase == AuthPhase.SYNCHRONIZING

    LaunchedEffect(state.phase) {
        if (state.phase == AuthPhase.SUCCESS) onSignedIn()
    }

    val screenDescription = stringResource(R.string.a11y_sign_in_to_fitconnect)
    val (titleRes, bodyRes) = when (state.mode) {
        AuthFormMode.EMAIL_REGISTER -> R.string.auth_register_title to R.string.auth_register_body
        AuthFormMode.FORGOT -> R.string.auth_forgot_title to R.string.auth_forgot_body
        AuthFormMode.VERIFY_EMAIL -> R.string.auth_verify_title to null
        else -> R.string.auth_welcome_title to R.string.auth_welcome_body
    }
    Box(modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 24.dp, vertical = EliteSpace.Lg)
                .testTag("screen_auth")
                .semantics { contentDescription = screenDescription },
        ) {
            if (state.mode == AuthFormMode.EMAIL_SIGN_IN || state.mode == AuthFormMode.PROVIDERS) {
                Box(Modifier.fillMaxWidth().padding(top = EliteSpace.Xl, bottom = EliteSpace.Xl), contentAlignment = Alignment.Center) {
                    EosFitConnectLockup(
                        markSize = 40.dp,
                        assemble = !reduceMotion,
                        wordmarkSize = 20.sp,
                        modifier = Modifier.testTag("auth_brand_mark"),
                    )
                }
            } else {
                androidx.compose.material3.IconButton(
                    onClick = { viewModel.setMode(AuthFormMode.EMAIL_SIGN_IN) },
                    modifier = Modifier.size(48.dp).testTag("auth_back"),
                ) {
                    androidx.compose.material3.Icon(
                        androidx.compose.material.icons.Icons.AutoMirrored.Outlined.ArrowBack,
                        contentDescription = stringResource(R.string.nav_back),
                        tint = MaterialTheme.colorScheme.onSurface,
                    )
                }
                Spacer(Modifier.height(EliteSpace.Md))
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    androidx.compose.material3.Icon(
                        if (state.mode == AuthFormMode.VERIFY_EMAIL) androidx.compose.material.icons.Icons.Outlined.MarkEmailRead
                        else androidx.compose.material.icons.Icons.Outlined.VerifiedUser,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(44.dp),
                    )
                }
                Spacer(Modifier.height(EliteSpace.Md))
            }
            Text(
                text = stringResource(titleRes),
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.testTag("auth_welcome_title"),
            )
            bodyRes?.let {
                Spacer(modifier = Modifier.height(EliteSpace.Xs))
                Text(
                    text = stringResource(it),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Spacer(modifier = Modifier.height(EliteSpace.Lg))

            if (busy) {
                Text(
                    stringResource(AuthMessages.phaseLabel(state.phase)),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.testTag("auth_phase"),
                )
                Spacer(modifier = Modifier.height(EliteSpace.Md))
            }

            state.errorKind?.let { kind ->
                Text(
                    text = stringResource(AuthMessages.title(kind)),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error,
                    modifier = Modifier.testTag("auth_error"),
                )
                Spacer(modifier = Modifier.height(EliteSpace.Xs))
                androidx.compose.material3.TextButton(
                    onClick = { viewModel.clearError() },
                    modifier = Modifier.testTag("auth_retry"),
                ) { Text(stringResource(R.string.auth_retry), color = MaterialTheme.colorScheme.primary) }
                Spacer(modifier = Modifier.height(EliteSpace.Sm))
            }

            IdentityBody(
                config = config,
                state = state,
                busy = busy,
                viewModel = viewModel,
                host = host,
            )
        }
    }
}

@Composable
private fun IdentityBody(
    config: AppConfig,
    state: AuthUiState,
    busy: Boolean,
    viewModel: AuthViewModel,
    host: FederatedAuthHost,
) {
    val showIdentityCore = config.usesIdentityCore
    val showLocalAuth = config.allowLocalAuth && config.isDebuggable
    val failClosed = !showIdentityCore && !showLocalAuth

    if (failClosed) {
        Text(
            text = stringResource(R.string.nav_auth_unconfigured_body),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.error,
        )
        return
    }

    when (state.mode) {
        AuthFormMode.PROVIDERS,
        AuthFormMode.EMAIL_SIGN_IN,
        -> {
            // ONE login surface: email/password first. No Athlete/Coach chooser.
            EmailForm(
                body = null,
                submitLabel = stringResource(R.string.auth_submit),
                confirm = false,
                busy = busy,
                onSubmit = { email, password, _ -> viewModel.signInEmail(email, password) },
            )
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                androidx.compose.material3.TextButton(
                    onClick = { viewModel.setMode(AuthFormMode.FORGOT) },
                    modifier = Modifier.height(48.dp).testTag("auth_forgot_link"),
                ) { Text(stringResource(R.string.auth_forgot_link), color = MaterialTheme.colorScheme.primary) }
            }
            if (showIdentityCore) {
                Spacer(modifier = Modifier.height(EliteSpace.Sm))
                OrDivider()
                Spacer(modifier = Modifier.height(EliteSpace.Md))
                EliteButton(
                    label = stringResource(R.string.auth_continue_google),
                    variant = EliteButtonVariant.Secondary,
                    onClick = { viewModel.continueWithGoogle(host) },
                    loading = busy,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("auth_google"),
                )
                Spacer(modifier = Modifier.height(EliteSpace.Sm))
                EliteButton(
                    label = stringResource(R.string.auth_continue_apple),
                    variant = EliteButtonVariant.Ghost,
                    onClick = { viewModel.continueWithApple(host) },
                    loading = busy,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("auth_apple"),
                )
            }
            Spacer(modifier = Modifier.height(EliteSpace.Lg))
            FooterSwitch(
                prompt = stringResource(R.string.auth_no_account),
                action = stringResource(R.string.auth_register_cta),
                tag = "auth_signup_link",
                onClick = { viewModel.setMode(AuthFormMode.EMAIL_REGISTER) },
            )
        }
        AuthFormMode.EMAIL_REGISTER -> {
            EmailForm(
                body = null,
                submitLabel = stringResource(R.string.auth_signup_submit),
                confirm = true,
                busy = busy,
                onSubmit = { email, password, confirmPw -> viewModel.register(email, password, confirmPw) },
            )
            Spacer(modifier = Modifier.height(EliteSpace.Lg))
            FooterSwitch(
                prompt = stringResource(R.string.auth_have_account),
                action = stringResource(R.string.auth_sign_in_cta),
                tag = "auth_signin_link",
                onClick = { viewModel.setMode(AuthFormMode.EMAIL_SIGN_IN) },
            )
        }
        AuthFormMode.FORGOT -> {
            ForgotForm(busy = busy) { email -> viewModel.sendPasswordReset(email) }
        }
        AuthFormMode.VERIFY_EMAIL -> {
            Text(
                text = stringResource(R.string.auth_verify_body, state.pendingEmail.orEmpty()),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(modifier = Modifier.height(EliteSpace.Md))
            EliteButton(
                label = stringResource(R.string.auth_verify_refresh),
                onClick = { viewModel.refreshVerification() },
                loading = busy,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(modifier = Modifier.height(EliteSpace.Sm))
            EliteButton(
                label = stringResource(R.string.auth_verify_resend),
                variant = EliteButtonVariant.Secondary,
                onClick = { viewModel.resendVerification() },
                loading = busy,
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }

    when (state.status) {
        "RESET_QUEUED" -> {
            Spacer(modifier = Modifier.height(EliteSpace.Md))
            Text(
                stringResource(R.string.auth_reset_queued),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.primary,
            )
        }
        "VERIFY_SENT" -> {
            Spacer(modifier = Modifier.height(EliteSpace.Md))
            Text(
                stringResource(R.string.auth_verify_sent),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.primary,
            )
        }
    }
}

@Composable
private fun EmailForm(
    body: String?,
    submitLabel: String,
    confirm: Boolean,
    busy: Boolean,
    onSubmit: (email: String, password: String, confirm: String) -> Unit,
) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var confirmPassword by remember { mutableStateOf("") }

    var showPassword by remember { mutableStateOf(false) }
    if (body != null) {
        Text(
            text = body,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(modifier = Modifier.height(EliteSpace.Lg))
    }
    EliteTextField(
        value = email,
        onValueChange = { email = it },
        label = stringResource(R.string.auth_email_label),
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
        modifier = Modifier.testTag("auth_email"),
    )
    Spacer(modifier = Modifier.height(12.dp))
    EliteTextField(
        value = password,
        onValueChange = { password = it },
        label = stringResource(R.string.auth_password_label),
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
        visualTransformation = if (showPassword) androidx.compose.ui.text.input.VisualTransformation.None else PasswordVisualTransformation(),
        trailingIcon = { PasswordToggle(showPassword) { showPassword = !showPassword } },
        modifier = Modifier.testTag("auth_password"),
    )
    if (confirm) {
        Spacer(modifier = Modifier.height(EliteSpace.Md))
        EliteTextField(
            value = confirmPassword,
            onValueChange = { confirmPassword = it },
            label = stringResource(R.string.auth_confirm_password_label),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
            visualTransformation = if (showPassword) androidx.compose.ui.text.input.VisualTransformation.None else PasswordVisualTransformation(),
            modifier = Modifier.testTag("auth_confirm_password"),
        )
    }
    Spacer(modifier = Modifier.height(EliteSpace.Xl))
    EliteButton(
        label = submitLabel,
        onClick = { onSubmit(email.trim(), password, confirmPassword) },
        enabled = !busy && email.isNotBlank() && password.length >= 8,
        loading = busy,
        modifier = Modifier
            .fillMaxWidth()
            .testTag("auth_submit"),
    )
}

@Composable
private fun ForgotForm(busy: Boolean, onSubmit: (email: String) -> Unit) {
    var email by remember { mutableStateOf("") }
    EliteTextField(
        value = email,
        onValueChange = { email = it },
        label = stringResource(R.string.auth_email_label),
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
        modifier = Modifier.testTag("auth_forgot_email"),
    )
    Spacer(modifier = Modifier.height(EliteSpace.Md))
    EliteButton(
        label = stringResource(R.string.auth_forgot_submit),
        onClick = { onSubmit(email.trim()) },
        enabled = !busy && email.isNotBlank(),
        loading = busy,
        modifier = Modifier
            .fillMaxWidth()
            .testTag("auth_forgot_submit"),
    )
}

@Composable
private fun OrDivider() {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        androidx.compose.material3.HorizontalDivider(Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
        Text(
            stringResource(R.string.auth_or),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(horizontal = EliteSpace.Md),
        )
        androidx.compose.material3.HorizontalDivider(Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
    }
}

@Composable
private fun FooterSwitch(prompt: String, action: String, tag: String, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
        Text(prompt, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        androidx.compose.material3.TextButton(onClick = onClick, modifier = Modifier.height(48.dp).testTag(tag)) {
            Text(action, color = MaterialTheme.colorScheme.primary)
        }
    }
}

@Composable
private fun PasswordToggle(visible: Boolean, onToggle: () -> Unit) {
    androidx.compose.material3.IconButton(onClick = onToggle, modifier = Modifier.size(44.dp).testTag("auth_password_toggle")) {
        androidx.compose.material3.Icon(
            if (visible) androidx.compose.material.icons.Icons.Outlined.VisibilityOff else androidx.compose.material.icons.Icons.Outlined.Visibility,
            contentDescription = stringResource(if (visible) R.string.auth_hide_password else R.string.auth_show_password),
        )
    }
}
