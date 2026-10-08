package com.fitconnect.android.athlete.ui.i18n

import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.community.domain.PostKind
import com.fitconnect.android.sports.domain.SportCategory
import com.fitconnect.android.sports.intelligence.HonestMetric
import com.fitconnect.android.sports.intelligence.HonestyStatus

/**
 * Presentation copy for values that arrive as stable internal ids (sport ids, session types,
 * honesty states) or as fixed engine sentences. Ids stay unchanged in data and tests; only the
 * label shown to the athlete is localized. Unknown values fall back to a readable form of the id.
 */
object AthleteCopy {
    @StringRes
    fun sportRes(id: String): Int? = when (id.lowercase()) {
        "strength", "gym" -> R.string.athlete_sport_strength
        "running", "run" -> R.string.athlete_sport_running
        "cycling", "ride" -> R.string.athlete_sport_cycling
        "swimming", "swim" -> R.string.athlete_sport_swimming
        "football" -> R.string.athlete_sport_football
        "basketball" -> R.string.athlete_sport_basketball
        "tennis" -> R.string.athlete_sport_tennis
        "padel" -> R.string.athlete_sport_padel
        "martial_arts" -> R.string.athlete_sport_martial_arts
        "crossfit" -> R.string.athlete_sport_crossfit
        "hyrox" -> R.string.athlete_sport_hyrox
        "general_fitness" -> R.string.athlete_sport_general_fitness
        "triathlon" -> R.string.athlete_sport_triathlon
        "hike", "hiking" -> R.string.athlete_sport_hiking
        "other" -> R.string.athlete_sport_other
        "yoga" -> R.string.athlete_sport_yoga
        "rowing" -> R.string.athlete_sport_rowing
        "boxing" -> R.string.athlete_sport_boxing
        "muay_thai" -> R.string.athlete_sport_muay_thai
        "kickboxing" -> R.string.athlete_sport_kickboxing
        "mma" -> R.string.athlete_sport_mma
        "bjj" -> R.string.athlete_sport_bjj
        "judo" -> R.string.athlete_sport_judo
        "karate" -> R.string.athlete_sport_karate
        "taekwondo" -> R.string.athlete_sport_taekwondo
        "wrestling" -> R.string.athlete_sport_wrestling
        "sambo" -> R.string.athlete_sport_sambo
        "sanda" -> R.string.athlete_sport_sanda
        "wushu" -> R.string.athlete_sport_wushu
        "savate" -> R.string.athlete_sport_savate
        "capoeira" -> R.string.athlete_sport_capoeira
        "silat" -> R.string.athlete_sport_silat
        "pencak_silat" -> R.string.athlete_sport_pencak_silat
        "lethwei" -> R.string.athlete_sport_lethwei
        "hapkido" -> R.string.athlete_sport_hapkido
        "aikido" -> R.string.athlete_sport_aikido
        "kung_fu" -> R.string.athlete_sport_kung_fu
        "taijiquan" -> R.string.athlete_sport_taijiquan
        "kendo" -> R.string.athlete_sport_kendo
        "iaido" -> R.string.athlete_sport_iaido
        "taekkyeon" -> R.string.athlete_sport_taekkyeon
        "kun_lbokator" -> R.string.athlete_sport_kun_lbokator
        "chidaoba" -> R.string.athlete_sport_chidaoba
        "kalaripayattu" -> R.string.athlete_sport_kalaripayattu
        "krav_maga" -> R.string.athlete_sport_krav_maga
        "wing_chun" -> R.string.athlete_sport_wing_chun
        "jeet_kune_do" -> R.string.athlete_sport_jeet_kune_do
        "sumo" -> R.string.athlete_sport_sumo
        "catch_wrestling" -> R.string.athlete_sport_catch_wrestling
        "luta_livre" -> R.string.athlete_sport_luta_livre
        "trail_run" -> R.string.athlete_sport_trail_run
        "walk" -> R.string.athlete_sport_walk
        "virtual_run" -> R.string.athlete_sport_virtual_run
        "virtual_ride" -> R.string.athlete_sport_virtual_ride
        "e_bike_ride" -> R.string.athlete_sport_e_bike_ride
        "gravel_ride" -> R.string.athlete_sport_gravel_ride
        "mountain_bike_ride" -> R.string.athlete_sport_mountain_bike_ride
        "e_mountain_bike_ride" -> R.string.athlete_sport_e_mountain_bike_ride
        "handcycle" -> R.string.athlete_sport_handcycle
        "velomobile" -> R.string.athlete_sport_velomobile
        "elliptical" -> R.string.athlete_sport_elliptical
        "stair_stepper" -> R.string.athlete_sport_stair_stepper
        "hiit" -> R.string.athlete_sport_hiit
        "pilates" -> R.string.athlete_sport_pilates
        "workout" -> R.string.athlete_sport_workout
        "weight_training" -> R.string.athlete_sport_weight_training
        "alpine_ski" -> R.string.athlete_sport_alpine_ski
        "backcountry_ski" -> R.string.athlete_sport_backcountry_ski
        "nordic_ski" -> R.string.athlete_sport_nordic_ski
        "snowboard" -> R.string.athlete_sport_snowboard
        "snowshoe" -> R.string.athlete_sport_snowshoe
        "ice_skate" -> R.string.athlete_sport_ice_skate
        "inline_skate" -> R.string.athlete_sport_inline_skate
        "roller_ski" -> R.string.athlete_sport_roller_ski
        "skateboard" -> R.string.athlete_sport_skateboard
        "canoeing" -> R.string.athlete_sport_canoeing
        "kayaking" -> R.string.athlete_sport_kayaking
        "kitesurf" -> R.string.athlete_sport_kitesurf
        "sail" -> R.string.athlete_sport_sail
        "stand_up_paddling" -> R.string.athlete_sport_stand_up_paddling
        "surfing" -> R.string.athlete_sport_surfing
        "windsurf" -> R.string.athlete_sport_windsurf
        "virtual_row" -> R.string.athlete_sport_virtual_row
        "golf" -> R.string.athlete_sport_golf
        "rock_climbing" -> R.string.athlete_sport_rock_climbing
        "badminton" -> R.string.athlete_sport_badminton
        "table_tennis" -> R.string.athlete_sport_table_tennis
        "squash" -> R.string.athlete_sport_squash
        "racquetball" -> R.string.athlete_sport_racquetball
        "pickleball" -> R.string.athlete_sport_pickleball
        "wheelchair" -> R.string.athlete_sport_wheelchair
        else -> null
    }

    @StringRes
    fun sessionTypeRes(type: String): Int? = when (type.lowercase()) {
        "recovery" -> R.string.athlete_session_type_recovery
        "deload" -> R.string.athlete_session_type_deload
        "mobility" -> R.string.athlete_session_type_mobility
        "easy" -> R.string.athlete_session_type_easy
        "intervals" -> R.string.athlete_session_type_intervals
        "strength" -> R.string.athlete_session_type_strength
        "power" -> R.string.athlete_session_type_power
        "wod" -> R.string.athlete_session_type_wod
        "hypertrophy" -> R.string.athlete_session_type_hypertrophy
        "tempo" -> R.string.athlete_session_type_tempo
        "endurance" -> R.string.athlete_session_type_endurance
        "conditioning" -> R.string.athlete_session_type_conditioning
        "drills" -> R.string.athlete_session_type_drills
        "mixed" -> R.string.athlete_session_type_mixed
        "long" -> R.string.athlete_session_type_long
        "sparring" -> R.string.athlete_session_type_sparring
        "technique" -> R.string.athlete_session_type_technique
        "skill", "skills" -> R.string.athlete_session_type_skills
        "speed" -> R.string.athlete_session_type_speed
        "cardio" -> R.string.athlete_session_type_cardio
        "match_sim", "match_play", "scrimmage", "full_sim" -> R.string.athlete_session_type_match_sim
        "station_practice" -> R.string.athlete_session_type_station_practice
        "sweet_spot" -> R.string.athlete_session_type_sweet_spot
        "pads" -> R.string.athlete_session_type_pads
        "running_focus" -> R.string.athlete_session_type_running_focus
        else -> null
    }

    @StringRes
    fun honestyRes(status: HonestyStatus): Int = when (status) {
        HonestyStatus.NOT_CONNECTED -> R.string.athlete_honesty_not_connected
        HonestyStatus.MISSING -> R.string.athlete_honesty_missing
        HonestyStatus.UNAVAILABLE -> R.string.athlete_honesty_unavailable
        HonestyStatus.LOADING -> R.string.athlete_honesty_loading
        HonestyStatus.ERROR -> R.string.athlete_honesty_error
        HonestyStatus.AVAILABLE -> R.string.athlete_honesty_available
    }

    /** Fixed sentences from PerformanceEngine; anything else is shown as received. */
    @StringRes
    fun engineLineRes(line: String): Int? = when (line.trim()) {
        "Green light for quality work — keep volume controlled." -> R.string.athlete_engine_green_light
        "Steady aerobic / skill work preferred." -> R.string.athlete_engine_steady
        "Prioritize recovery — reduce intensity." -> R.string.athlete_engine_prioritize_recovery
        "ACWR elevated — protect soft tissue and sleep." -> R.string.athlete_engine_acwr_elevated
        else -> null
    }

    /** Post kind enum stays the API value; this is the chip / post label. */
    @StringRes
    fun postKindRes(kind: PostKind): Int = when (kind) {
        PostKind.TEXT -> R.string.athlete_post_kind_text
        PostKind.WORKOUT -> R.string.athlete_post_kind_workout
        PostKind.TRAINING -> R.string.athlete_post_kind_training
        PostKind.ACHIEVEMENT -> R.string.athlete_post_kind_achievement
        PostKind.PROGRESS -> R.string.athlete_post_kind_progress
        PostKind.PHOTO -> R.string.athlete_post_kind_photo
        PostKind.VIDEO -> R.string.athlete_post_kind_video
        PostKind.ROUTE -> R.string.athlete_post_kind_route
        PostKind.LOCATION -> R.string.athlete_post_kind_location
        PostKind.SPOT -> R.string.athlete_post_kind_spot
        PostKind.MUSIC -> R.string.athlete_post_kind_music
        PostKind.PERFORMANCE -> R.string.athlete_post_kind_performance
        PostKind.MIXED -> R.string.athlete_post_kind_mixed
        PostKind.PROGRAM_UPDATE -> R.string.athlete_post_kind_program_update
        PostKind.CHALLENGE_UPDATE -> R.string.athlete_post_kind_challenge_update
        PostKind.COACH_EDUCATION -> R.string.athlete_post_kind_coach_education
        PostKind.EVENT -> R.string.athlete_post_kind_event
    }

    @Composable
    fun postKind(kind: PostKind): String = stringResource(postKindRes(kind))

    @Composable
    fun category(category: SportCategory): String = stringResource(
        when (category) {
            SportCategory.ENDURANCE -> R.string.athlete_sport_category_endurance
            SportCategory.TEAM -> R.string.athlete_sport_category_team
            SportCategory.RACKET -> R.string.athlete_sport_category_racket
            SportCategory.STRENGTH -> R.string.athlete_sport_category_strength
            SportCategory.HYBRID -> R.string.athlete_sport_category_hybrid
            SportCategory.WATER -> R.string.athlete_sport_category_water
            SportCategory.WINTER -> R.string.athlete_sport_category_winter
            SportCategory.MIND_BODY -> R.string.athlete_sport_category_mind_body
            SportCategory.COMBAT -> R.string.athlete_sport_category_combat
            SportCategory.OTHER -> R.string.athlete_sport_category_other
        },
    )

    /** Sport name for a registry entry: localized when known, else the registry display name. */
    @Composable
    fun sportOr(id: String, fallback: String): String = sportRes(id)?.let { stringResource(it) } ?: fallback

    private fun readable(id: String): String =
        id.replace('_', ' ').replaceFirstChar { it.uppercase() }

    @Composable
    fun sport(id: String): String = sportRes(id)?.let { stringResource(it) } ?: readable(id)

    @Composable
    fun sessionType(type: String): String = sessionTypeRes(type)?.let { stringResource(it) } ?: readable(type)

    @Composable
    fun honesty(status: HonestyStatus): String = stringResource(honestyRes(status))

    @Composable
    fun engineLine(line: String): String = engineLineRes(line)?.let { stringResource(it) } ?: line

    /** Same thresholds as SportIntelligenceCatalog.intentFor, rendered from ids instead of English text. */
    @Composable
    fun sessionIntent(sessionType: String, readiness: HonestMetric<Int>): String =
        sessionIntent(sessionType, readiness.value.takeIf { readiness.status == HonestyStatus.AVAILABLE })

    /** [score] is a measured or explicitly-labelled demo readiness; null means unknown. */
    @Composable
    fun sessionIntent(sessionType: String, score: Int?): String {
        val intensity = when {
            score == null ->
                stringResource(R.string.athlete_intent_unset)
            score >= 70 -> stringResource(R.string.athlete_intent_quality)
            score >= 45 -> stringResource(R.string.athlete_intent_controlled)
            else -> stringResource(R.string.athlete_intent_recovery_bias)
        }
        return "${sessionType(sessionType)} · $intensity"
    }

    /** Greeting from the repository ("Good evening, Inês", "Hello, Inês") with the name kept. */
    @Composable
    fun greeting(raw: String): String {
        val match = Regex("^(Good morning|Good afternoon|Good evening|Hello),\\s*(.+)$").find(raw.trim())
            ?: return raw
        val name = match.groupValues[2]
        return when (match.groupValues[1]) {
            "Good morning" -> stringResource(R.string.athlete_greeting_morning, name)
            "Good afternoon" -> stringResource(R.string.athlete_greeting_afternoon, name)
            "Good evening" -> stringResource(R.string.athlete_greeting_evening, name)
            else -> stringResource(R.string.athlete_greeting_hello, name)
        }
    }

    /** AdaptiveTraining what/why sentences (English in the engine for its tests) to localized copy. */
    @StringRes
    fun adaptationRes(line: String): Int? = when (line.trim()) {
        "Reduce planned volume by ~20–30% or swap to recovery session" -> R.string.athlete_adapt_what_spike
        "Acute:chronic workload ratio in SPIKE band" -> R.string.athlete_adapt_why_spike
        "Prefer recovery / technique session over high intensity" -> R.string.athlete_adapt_what_readiness
        "Readiness score below caution threshold" -> R.string.athlete_adapt_why_readiness
        "Shorten session to fit available time" -> R.string.athlete_adapt_what_time
        "Available time materially below planned duration" -> R.string.athlete_adapt_why_time
        "Extend rest intervals; keep intensity unless athlete confirms cut" -> R.string.athlete_adapt_what_load
        "Elevated training load without SPIKE" -> R.string.athlete_adapt_why_load
        "Keep planned session" -> R.string.athlete_adapt_what_keep
        "No rule-bound adaptation triggers" -> R.string.athlete_adapt_why_keep
        else -> null
    }

    @Composable
    fun adaptation(line: String): String = adaptationRes(line)?.let { stringResource(it) } ?: line
}
