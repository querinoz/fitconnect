package com.fitconnect.android.athlete.ui

import androidx.compose.runtime.mutableStateOf

/**
 * Full athlete menu (former bottom-bar "Mais"). Owner decision 30 moved its entry into Perfil;
 * the scaffold renders [AthleteMaisSheet] while [open] is true.
 */
object AthleteFullMenu {
    val open = mutableStateOf(false)
}
