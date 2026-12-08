/**
 * Fill missing athlete values-es keys so key sets match values/ and values-en.
 * Keeps curated Spanish entries. Missing keys are derived from pt-PT with
 * morphological PT→ES transforms (placeholders preserved).
 *
 * Run: node scripts/sync-athlete-es-strings.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("android/athlete/src/main/res");
const enPath = path.join(root, "values-en/strings.xml");
const esPath = path.join(root, "values-es/strings.xml");
const ptPath = path.join(root, "values/strings.xml");

const ENTRY_RE = /<string name="([^"]+)"([^>]*)>([\s\S]*?)<\/string>/g;

function parseEntries(text) {
  const map = new Map();
  for (const m of text.matchAll(ENTRY_RE)) {
    map.set(m[1], { attrs: m[2] || "", body: m[3] });
  }
  return map;
}

const WORD = [
  ["Health Connect", "Health Connect"],
  ["LOCAL_DEMO", "LOCAL_DEMO"],
  ["NOT_CONNECTED", "NOT_CONNECTED"],
  ["Strava", "Strava"],
  ["FitConnect", "FitConnect"],
  ["TRAIN", "TRAIN"],
  ["Ascend", "Ascend"],
  ["Persona", "Persona"],
  ["HRV", "HRV"],
  ["GPS", "GPS"],
  ["palavra-passe", "contraseña"],
  ["Palavra-passe", "Contraseña"],
  ["desporto", "deporte"],
  ["Desporto", "Deporte"],
  ["desportos", "deportes"],
  ["Desportos", "Deportes"],
  ["treino", "entrenamiento"],
  ["Treino", "Entrenamiento"],
  ["treinos", "entrenamientos"],
  ["Treinos", "Entrenamientos"],
  ["treinador", "entrenador"],
  ["Treinador", "Entrenador"],
  ["treinadores", "entrenadores"],
  ["Treinadores", "Entrenadores"],
  ["sessão", "sesión"],
  ["Sessão", "Sesión"],
  ["sessões", "sesiones"],
  ["Sessões", "Sesiones"],
  ["definições", "ajustes"],
  ["Definições", "Ajustes"],
  ["notificações", "notificaciones"],
  ["Notificações", "Notificaciones"],
  ["notificação", "notificación"],
  ["Notificação", "Notificación"],
  ["prontidão", "preparación"],
  ["Prontidão", "Preparación"],
  ["recuperação", "recuperación"],
  ["Recuperação", "Recuperación"],
  ["nutrição", "nutrición"],
  ["Nutrição", "Nutrición"],
  ["alimentação", "alimentación"],
  ["Alimentação", "Alimentación"],
  ["calorias", "calorías"],
  ["Calorias", "Calorías"],
  ["proteína", "proteína"],
  ["Proteína", "Proteína"],
  ["hidratação", "hidratación"],
  ["Hidratação", "Hidratación"],
  ["frequência", "frecuencia"],
  ["Frequência", "Frecuencia"],
  ["cardíaca", "cardíaca"],
  ["Cardíaca", "Cardíaca"],
  ["distância", "distancia"],
  ["Distância", "Distancia"],
  ["duração", "duración"],
  ["Duração", "Duración"],
  ["elevação", "altitud"],
  ["Elevação", "Altitud"],
  ["altitude", "altitud"],
  ["Altitude", "Altitud"],
  ["ritmo", "ritmo"],
  ["Ritmo", "Ritmo"],
  ["percurso", "recorrido"],
  ["Percurso", "Recorrido"],
  ["percursos", "recorridos"],
  ["Percursos", "Recorridos"],
  ["rota", "ruta"],
  ["Rota", "Ruta"],
  ["rotas", "rutas"],
  ["Rotas", "Rutas"],
  ["mapa", "mapa"],
  ["Mapa", "Mapa"],
  ["perfil", "perfil"],
  ["Perfil", "Perfil"],
  ["comunidade", "comunidad"],
  ["Comunidade", "Comunidad"],
  ["descobrir", "descubrir"],
  ["Descobrir", "Descubrir"],
  ["programas", "programas"],
  ["Programas", "Programas"],
  ["programa", "programa"],
  ["Programa", "Programa"],
  ["conquistas", "logros"],
  ["Conquistas", "Logros"],
  ["conquista", "logro"],
  ["Conquista", "Logro"],
  ["dispositivos", "dispositivos"],
  ["Dispositivos", "Dispositivos"],
  ["dispositivo", "dispositivo"],
  ["Dispositivo", "Dispositivo"],
  ["ligar", "conectar"],
  ["Ligar", "Conectar"],
  ["desligar", "desconectar"],
  ["Desligar", "Desconectar"],
  ["ligado", "conectado"],
  ["Ligado", "Conectado"],
  ["desligado", "desconectado"],
  ["Desligado", "Desconectado"],
  ["sincronizar", "sincronizar"],
  ["Sincronizar", "Sincronizar"],
  ["sincronização", "sincronización"],
  ["Sincronização", "Sincronización"],
  ["iniciar", "iniciar"],
  ["Iniciar", "Iniciar"],
  ["terminar", "terminar"],
  ["Terminar", "Terminar"],
  ["continuar", "continuar"],
  ["Continuar", "Continuar"],
  ["cancelar", "cancelar"],
  ["Cancelar", "Cancelar"],
  ["guardar", "guardar"],
  ["Guardar", "Guardar"],
  ["eliminar", "eliminar"],
  ["Eliminar", "Eliminar"],
  ["apagar", "borrar"],
  ["Apagar", "Borrar"],
  ["pesquisar", "buscar"],
  ["Pesquisar", "Buscar"],
  ["pesquisa", "búsqueda"],
  ["Pesquisa", "Búsqueda"],
  ["filtros", "filtros"],
  ["Filtros", "Filtros"],
  ["filtro", "filtro"],
  ["Filtro", "Filtro"],
  ["limpar", "borrar"],
  ["Limpar", "Borrar"],
  ["abrir", "abrir"],
  ["Abrir", "Abrir"],
  ["fechar", "cerrar"],
  ["Fechar", "Cerrar"],
  ["voltar", "volver"],
  ["Voltar", "Volver"],
  ["seguinte", "siguiente"],
  ["Seguinte", "Siguiente"],
  ["anterior", "anterior"],
  ["Anterior", "Anterior"],
  ["hoje", "hoy"],
  ["Hoje", "Hoy"],
  ["ontem", "ayer"],
  ["Ontem", "Ayer"],
  ["semana", "semana"],
  ["Semana", "Semana"],
  ["mês", "mes"],
  ["Mês", "Mes"],
  ["ano", "año"],
  ["Ano", "Año"],
  ["dia", "día"],
  ["Dia", "Día"],
  ["dias", "días"],
  ["Dias", "Días"],
  ["hora", "hora"],
  ["Hora", "Hora"],
  ["horas", "horas"],
  ["Horas", "Horas"],
  ["minuto", "minuto"],
  ["Minuto", "Minuto"],
  ["minutos", "minutos"],
  ["Minutos", "Minutos"],
  ["segundo", "segundo"],
  ["Segundo", "Segundo"],
  ["segundos", "segundos"],
  ["Segundos", "Segundos"],
  ["dados", "datos"],
  ["Dados", "Datos"],
  ["sem dados", "sin datos"],
  ["Sem dados", "Sin datos"],
  ["indisponível", "no disponible"],
  ["Indisponível", "No disponible"],
  ["disponível", "disponible"],
  ["Disponível", "Disponible"],
  ["erro", "error"],
  ["Erro", "Error"],
  ["tentar outra vez", "intentar de nuevo"],
  ["Tentar outra vez", "Intentar de nuevo"],
  ["tentar novamente", "intentar de nuevo"],
  ["Tentar novamente", "Intentar de nuevo"],
  ["carregando", "cargando"],
  ["Carregando", "Cargando"],
  ["a carregar", "cargando"],
  ["A carregar", "Cargando"],
  ["vazio", "vacío"],
  ["Vazio", "Vacío"],
  ["obrigatório", "obligatorio"],
  ["Obrigatório", "Obligatorio"],
  ["opcional", "opcional"],
  ["Opcional", "Opcional"],
  ["utilizador", "usuario"],
  ["Utilizador", "Usuario"],
  ["palavra", "palabra"],
  ["Palavra", "Palabra"],
  ["conta", "cuenta"],
  ["Conta", "Cuenta"],
  ["entrar", "entrar"],
  ["Entrar", "Entrar"],
  ["sair", "salir"],
  ["Sair", "Salir"],
  ["terminar sessão", "cerrar sesión"],
  ["Terminar sessão", "Cerrar sesión"],
  ["criar conta", "crear cuenta"],
  ["Criar conta", "Crear cuenta"],
  ["o teu", "tu"],
  ["O teu", "Tu"],
  ["a tua", "tu"],
  ["A tua", "Tu"],
  ["os teus", "tus"],
  ["Os teus", "Tus"],
  ["as tuas", "tus"],
  ["As tuas", "Tus"],
  ["teu ", "tu "],
  ["Teu ", "Tu "],
  ["tua ", "tu "],
  ["Tua ", "Tu "],
  ["não ", "no "],
  ["Não ", "No "],
  ["ainda não", "aún no"],
  ["Ainda não", "Aún no"],
  ["também", "también"],
  ["Também", "También"],
  ["agora", "ahora"],
  ["Agora", "Ahora"],
  ["aqui", "aquí"],
  ["Aqui", "Aquí"],
  ["perto", "cerca"],
  ["Perto", "Cerca"],
  ["zona", "zona"],
  ["Zona", "Zona"],
  ["zonas", "zonas"],
  ["Zonas", "Zonas"],
  ["spots", "spots"],
  ["Spots", "Spots"],
  ["spot", "spot"],
  ["Spot", "Spot"],
  ["secreto", "secreto"],
  ["Secreto", "Secreto"],
  ["secretos", "secretos"],
  ["Secretos", "Secretos"],
  ["iniciante", "principiante"],
  ["Iniciante", "Principiante"],
  ["amador", "amateur"],
  ["Amador", "Amateur"],
  ["mestre", "maestro"],
  ["Mestre", "Maestro"],
  ["todos", "todos"],
  ["Todos", "Todos"],
  ["todas", "todas"],
  ["Todas", "Todas"],
  ["nenhum", "ninguno"],
  ["Nenhum", "Ninguno"],
  ["nenhuma", "ninguna"],
  ["Nenhuma", "Ninguna"],
  ["sim", "sí"],
  ["Sim", "Sí"],
  ["com ", "con "],
  ["Com ", "Con "],
  ["sem ", "sin "],
  ["Sem ", "Sin "],
  ["para ", "para "],
  ["Para ", "Para "],
  ["pelo ", "por el "],
  ["Pelo ", "Por el "],
  ["pela ", "por la "],
  ["Pela ", "Por la "],
  ["dos ", "de los "],
  ["Dos ", "De los "],
  ["das ", "de las "],
  ["Das ", "De las "],
  ["ao ", "al "],
  ["Ao ", "Al "],
  ["à ", "a la "],
  ["À ", "A la "],
  ["você", "tú"],
  ["Você", "Tú"],
  ["vocês", "vosotros"],
  ["Vocês", "Vosotros"],
  ["nós", "nosotros"],
  ["Nós", "Nosotros"],
  ["isto", "esto"],
  ["Isto", "Esto"],
  ["isso", "eso"],
  ["Isso", "Eso"],
  ["este", "este"],
  ["Este", "Este"],
  ["esta", "esta"],
  ["Esta", "Esta"],
  ["estes", "estos"],
  ["Estes", "Estos"],
  ["estas", "estas"],
  ["Estas", "Estas"],
  ["aquele", "aquel"],
  ["Aquele", "Aquel"],
  ["aquela", "aquella"],
  ["Aquela", "Aquella"],
  ["porque", "porque"],
  ["Porque", "Porque"],
  ["quando", "cuando"],
  ["Quando", "Cuando"],
  ["onde", "dónde"],
  ["Onde", "Dónde"],
  ["como", "cómo"],
  ["Como", "Cómo"],
  ["mais", "más"],
  ["Mais", "Más"],
  ["menos", "menos"],
  ["Menos", "Menos"],
  ["muito", "muy"],
  ["Muito", "Muy"],
  ["muitos", "muchos"],
  ["Muitos", "Muchos"],
  ["muitas", "muchas"],
  ["Muitas", "Muchas"],
  ["pouco", "poco"],
  ["Pouco", "Poco"],
  ["já ", "ya "],
  ["Já ", "Ya "],
  ["só ", "solo "],
  ["Só ", "Solo "],
  ["apenas", "solo"],
  ["Apenas", "Solo"],
  ["ainda", "aún"],
  ["Ainda", "Aún"],
  ["depois", "después"],
  ["Depois", "Después"],
  ["antes", "antes"],
  ["Antes", "Antes"],
  ["durante", "durante"],
  ["Durante", "Durante"],
  ["entre", "entre"],
  ["Entre", "Entre"],
  ["sobre", "sobre"],
  ["Sobre", "Sobre"],
  ["através", "a través"],
  ["Através", "A través"],
  ["precisa", "necesita"],
  ["Precisa", "Necesita"],
  ["precisas", "necesitas"],
  ["Precisas", "Necesitas"],
  ["necessário", "necesario"],
  ["Necessário", "Necesario"],
  ["necessária", "necesaria"],
  ["Necessária", "Necesaria"],
  ["mostrar", "mostrar"],
  ["Mostrar", "Mostrar"],
  ["esconder", "ocultar"],
  ["Esconder", "Ocultar"],
  ["selecionar", "seleccionar"],
  ["Selecionar", "Seleccionar"],
  ["selecionado", "seleccionado"],
  ["Selecionado", "Seleccionado"],
  ["ativo", "activo"],
  ["Ativo", "Activo"],
  ["ativa", "activa"],
  ["Ativa", "Activa"],
  ["inativo", "inactivo"],
  ["Inativo", "Inactivo"],
  ["completo", "completo"],
  ["Completo", "Completo"],
  ["completa", "completa"],
  ["Completa", "Completa"],
  ["menu", "menú"],
  ["Menu", "Menú"],
  ["ajuda", "ayuda"],
  ["Ajuda", "Ayuda"],
  ["privacidade", "privacidad"],
  ["Privacidade", "Privacidad"],
  ["aparência", "apariencia"],
  ["Aparência", "Apariencia"],
  ["idioma", "idioma"],
  ["Idioma", "Idioma"],
  ["escuro", "oscuro"],
  ["Escuro", "Oscuro"],
  ["claro", "claro"],
  ["Claro", "Claro"],
  ["sistema", "sistema"],
  ["Sistema", "Sistema"],
  ["raio", "radio"],
  ["Raio", "Radio"],
];

WORD.sort((a, b) => b[0].length - a[0].length);

function ptToEs(body) {
  const tokens = [];
  let work = body.replace(/(%\d+\$[sd%f])|(%[sd%f])|(&#?\w+;)/g, (m) => {
    const i = tokens.length;
    tokens.push(m);
    return `\uE000${i}\uE001`;
  });

  for (const [pt, es] of WORD) {
    if (!work.includes(pt)) continue;
    work = work.split(pt).join(es);
  }

  // Morphology suffixes / digraphs after phrase pass.
  work = work
    .replace(/ções\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ciones" : "ciones"))
    .replace(/ção\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ción" : "ción"))
    .replace(/ões\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ones" : "ones"))
    .replace(/ão\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ón" : "ón"))
    .replace(/nh/g, "ñ")
    .replace(/Nh/g, "Ñ")
    .replace(/lh/g, "ll")
    .replace(/Lh/g, "Ll");

  work = work.replace(/\uE000(\d+)\uE001/g, (_, i) => tokens[Number(i)]);
  return work;
}

const en = parseEntries(fs.readFileSync(enPath, "utf8"));
const esExisting = parseEntries(fs.readFileSync(esPath, "utf8"));
const pt = parseEntries(fs.readFileSync(ptPath, "utf8"));

if (en.size !== pt.size || [...en.keys()].some((k) => !pt.has(k))) {
  const onlyEn = [...en.keys()].filter((k) => !pt.has(k));
  const onlyPt = [...pt.keys()].filter((k) => !en.has(k));
  console.error("en/pt key mismatch", { onlyEn: onlyEn.slice(0, 20), onlyPt: onlyPt.slice(0, 20) });
  process.exit(1);
}

const out = new Map();
let kept = 0;
let filled = 0;
for (const key of en.keys()) {
  if (esExisting.has(key)) {
    out.set(key, esExisting.get(key));
    kept += 1;
  } else {
    const src = pt.get(key);
    out.set(key, { attrs: src.attrs, body: ptToEs(src.body) });
    filled += 1;
  }
}

const header = `<?xml version="1.0" encoding="utf-8"?>
<!-- Spanish (es) — key-parity with values/ and values-en. Curated entries kept; gaps filled from pt-PT. -->
<resources>
`;

const lines = [];
for (const key of en.keys()) {
  const e = out.get(key);
  lines.push(`    <string name="${key}"${e.attrs}>${e.body}</string>`);
}

fs.writeFileSync(esPath, header + lines.join("\n") + "\n</resources>\n", "utf8");
console.log(`wrote ${esPath}`);
console.log(JSON.stringify({ en: en.size, es: out.size, kept, filled }));
