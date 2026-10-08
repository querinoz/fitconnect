package com.fitconnect.android.foundation.i18n

import com.fitconnect.android.foundation.storage.KeyValueStore
import com.fitconnect.android.foundation.storage.PreferenceKeys
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.text.NumberFormat
import java.util.Locale

enum class AppLocale(
    val bcp47: String,
    val displayName: String,
    val rtl: Boolean = false,
) {
    EN("en", "English"),
    PT("pt", "Português"),
    PT_PT("pt-PT", "Português (Portugal)"),
    ES("es", "Español"),
    FR("fr", "Français"),
    DE("de", "Deutsch"),
}

/**
 * Default interface language when the athlete has not picked one: European Portuguese.
 * Mirrors the web, whose default dictionary is `pt` (apps/web/lib/i18n).
 */
val DEFAULT_APP_LOCALE: AppLocale = AppLocale.PT_PT

interface LocaleManager {
    suspend fun current(): AppLocale
    fun observe(): Flow<AppLocale>

    /** The athlete's explicit choice, or null when nothing was picked yet. */
    fun observeExplicit(): Flow<AppLocale?> = observe()
    suspend fun set(locale: AppLocale)
    fun formatNumber(value: Number, locale: AppLocale = DEFAULT_APP_LOCALE): String
    fun isRtl(locale: AppLocale): Boolean = locale.rtl
}

class DefaultLocaleManager(
    private val keyValueStore: KeyValueStore,
) : LocaleManager {
    override suspend fun current(): AppLocale {
        val raw = keyValueStore.get(PreferenceKeys.LOCALE) ?: return DEFAULT_APP_LOCALE
        return parse(raw) ?: DEFAULT_APP_LOCALE
    }

    override fun observe(): Flow<AppLocale> =
        keyValueStore.observe(PreferenceKeys.LOCALE).map { raw -> parse(raw) ?: DEFAULT_APP_LOCALE }

    override fun observeExplicit(): Flow<AppLocale?> =
        keyValueStore.observe(PreferenceKeys.LOCALE).map { raw -> parse(raw) }

    private fun parse(raw: String?): AppLocale? =
        raw?.let { value -> AppLocale.entries.firstOrNull { it.bcp47 == value } }

    override suspend fun set(locale: AppLocale) {
        keyValueStore.set(PreferenceKeys.LOCALE, locale.bcp47)
    }

    override fun formatNumber(value: Number, locale: AppLocale): String =
        NumberFormat.getInstance(Locale.forLanguageTag(locale.bcp47)).format(value)
}
