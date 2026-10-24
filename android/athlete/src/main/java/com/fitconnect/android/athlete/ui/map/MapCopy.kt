package com.fitconnect.android.athlete.ui.map

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalConfiguration
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy

/** Map/spot copy (pt-PT default, en fallback) kept beside the map so shared strings.xml stays untouched. */
internal class MapCopy(private val pt: Boolean) {
    val noReviews = if (pt) "Sem avaliações" else "No reviews yet"
    val distance = if (pt) "Distância" else "Distance"
    val difficulty = if (pt) "Dificuldade" else "Difficulty"
    val notRated = if (pt) "Não classificado" else "Not rated"
    val directions = if (pt) "Como chegar" else "Directions"
    val like = if (pt) "Gosto" else "Like"
    val yourRating = if (pt) "A tua avaliação" else "Your rating"
    val ratingHint = if (pt) "De 0 a 5 estrelas" else "0 to 5 stars"
    val commentHint = if (pt) "Comentário (opcional, até 280 caracteres)" else "Comment (optional, up to 280 characters)"
    val save = if (pt) "Guardar" else "Save"
    val saved = if (pt) "Guardado" else "Saved"
    val saveError = if (pt) "Não foi possível guardar" else "Could not save"
    val comments = if (pt) "Comentários" else "Comments"
    val noComments = if (pt) "Ainda sem comentários" else "No comments yet"
    val noPhotos = if (pt) "Sem fotografias" else "No photos"
    val source = if (pt) "Ver fonte" else "View source"
    val close = if (pt) "Fechar" else "Close"
    val loading = if (pt) "A carregar spots…" else "Loading spots…"
    val loadError = if (pt) "Não foi possível carregar os spots" else "Could not load spots"
    val indoor = if (pt) "Interior" else "Indoor"
    val outdoor = if (pt) "Exterior" else "Outdoor"
    val webcam = if (pt) "Sem câmara disponível para este local" else "No camera available for this place"
    val attribution = "© OpenStreetMap contributors (ODbL)"
    fun spotsCount(n: Int) = if (pt) "$n spots nesta zona" else "$n spots in this area"
    @Composable
    fun sport(id: String): String = AthleteCopy.sport(id)

    companion object {
        @Composable
        fun current(): MapCopy {
            val lang = LocalConfiguration.current.locales[0]?.language ?: "pt"
            return MapCopy(pt = lang != "en")
        }
    }
}
