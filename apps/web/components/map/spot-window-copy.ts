/** Copy for the spot floating window. pt-PT is the default; other languages fall back to English. */
export const SPOT_WINDOW_COPY = {
  pt: {
    close: "Fechar", expand: "Ver mais", collapse: "Ver menos", noPhoto: "Sem fotografias",
    noRatings: "Sem avaliações", reviews: (n: number) => (n === 1 ? "1 avaliação" : `${n} avaliações`),
    rating: "Avaliação", distance: "Distância", difficulty: "Dificuldade", unclassified: "Não classificado",
    directions: "Como chegar", directionsAlt: "Abrir no OpenStreetMap", like: "Gosto", liked: "Gostaste",
    rate: "A tua avaliação", rateHint: "De 0 a 5 estrelas", comment: "Comentário curto", save: "Guardar",
    saving: "A guardar…", saved: "Guardado", remove: "Remover", saveFailed: "Não foi possível guardar.",
    comments: "Comentários", noComments: "Ainda sem comentários.", more: "Carregar mais",
    photos: "Fotografias", addPhoto: "Adicionar fotografia", photoHint: "JPEG, PNG ou WebP até 5 MB. Os metadados (incluindo GPS) são removidos.",
    photoErrors: { unsupported_format: "Formato não suportado.", too_large: "Ficheiro demasiado grande.", dimensions_out_of_range: "Dimensões inválidas.", corrupt: "Imagem inválida.", limit_reached: "Limite de fotografias atingido.", duplicate: "Essa fotografia já foi enviada.", default: "Não foi possível enviar." } as Record<string, string>,
    webcam: "Câmara ao vivo", webcamNone: "Sem câmara disponível para este local", webcamNear: (km: number | null) => (km == null ? "Câmara próxima" : `Câmara a ${km} km (não é do próprio local)`),
    webcamView: "Ver no windy.com", details: "Detalhes", access: "Acesso", indoor: "Interior", outdoor: "Exterior",
    surface: "Superfície", hours: "Horário", address: "Morada", website: "Website", source: "Ver fonte",
    sourceLine: (when: string | null) => (when ? `Dados atualizados em ${when}` : "Fonte externa"),
    missingAtSource: "Este local já não aparece na fonte. Pode ter fechado.",
    suggest: "Sugerir correção", report: "Denunciar informação", reportSent: "Obrigado. Vamos rever.",
    reportPlaceholder: "O que está errado? (sem dados pessoais)", send: "Enviar", cancel: "Cancelar",
    loading: "A carregar…", error: "Não foi possível carregar este local.", retry: "Tentar novamente",
    accessValues: { PUBLIC: "Público", PRIVATE: "Privado", PERMISSION_REQUIRED: "Requer autorização", RESTRICTED: "Restrito", UNKNOWN: "Desconhecido" } as Record<string, string>,
    demoReadOnly: "Sessão de demonstração: só leitura."
  },
  en: {
    close: "Close", expand: "Show more", collapse: "Show less", noPhoto: "No photos",
    noRatings: "No ratings yet", reviews: (n: number) => (n === 1 ? "1 rating" : `${n} ratings`),
    rating: "Rating", distance: "Distance", difficulty: "Difficulty", unclassified: "Not graded",
    directions: "Directions", directionsAlt: "Open in OpenStreetMap", like: "Like", liked: "Liked",
    rate: "Your rating", rateHint: "0 to 5 stars", comment: "Short comment", save: "Save",
    saving: "Saving…", saved: "Saved", remove: "Remove", saveFailed: "Could not save.",
    comments: "Comments", noComments: "No comments yet.", more: "Load more",
    photos: "Photos", addPhoto: "Add photo", photoHint: "JPEG, PNG or WebP up to 5 MB. Metadata (including GPS) is removed.",
    photoErrors: { unsupported_format: "Unsupported format.", too_large: "File too large.", dimensions_out_of_range: "Invalid dimensions.", corrupt: "Invalid image.", limit_reached: "Photo limit reached.", duplicate: "That photo was already uploaded.", default: "Upload failed." } as Record<string, string>,
    webcam: "Live camera", webcamNone: "No camera available for this place", webcamNear: (km: number | null) => (km == null ? "Nearby camera" : `Camera ${km} km away (not at the spot itself)`),
    webcamView: "View on windy.com", details: "Details", access: "Access", indoor: "Indoor", outdoor: "Outdoor",
    surface: "Surface", hours: "Hours", address: "Address", website: "Website", source: "View source",
    sourceLine: (when: string | null) => (when ? `Data updated ${when}` : "External source"),
    missingAtSource: "This place no longer appears in the source. It may have closed.",
    suggest: "Suggest a correction", report: "Report information", reportSent: "Thanks. We'll review it.",
    reportPlaceholder: "What is wrong? (no personal data)", send: "Send", cancel: "Cancel",
    loading: "Loading…", error: "Could not load this place.", retry: "Retry",
    accessValues: { PUBLIC: "Public", PRIVATE: "Private", PERMISSION_REQUIRED: "Permission required", RESTRICTED: "Restricted", UNKNOWN: "Unknown" } as Record<string, string>,
    demoReadOnly: "Demo session: read only."
  }
};
export type SpotWindowCopy = (typeof SPOT_WINDOW_COPY)["pt"];
export function spotWindowCopy(lang: string): SpotWindowCopy {
  return lang === "pt" ? SPOT_WINDOW_COPY.pt : (SPOT_WINDOW_COPY.en as unknown as SpotWindowCopy);
}
