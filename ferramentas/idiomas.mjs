/* Textos e formatos das páginas geradas, nas três línguas.
   O português é a língua em que a programação é escrita; o inglês é a principal e fica na raiz do site. */

const MESES = {
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
};
const CURTOS = {
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
};
const DIAS = {
  pt: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  de: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
};

const dia = (iso) => Number(iso.slice(8, 10));
const mes = (iso) => Number(iso.slice(5, 7)) - 1;

/* Horas: na programação são escritas como 10h ou 10h30 */
export const emMinutos = (h) => {
  const m = /^(\d{1,2})h(\d{2})?$/.exec(String(h).trim());
  if (!m) throw new Error(`horário fora do formato 10h ou 10h30: ${h}`);
  return Number(m[1]) * 60 + Number(m[2] || 0);
};
const horaEn = (h) => {
  const t = emMinutos(h), H = Math.floor(t / 60) % 24, m = t % 60;
  return `${H % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${H < 12 ? "am" : "pm"}`;
};
const horaDe = (h) => {
  const t = emMinutos(h), m = t % 60;
  return `${Math.floor(t / 60)}${m ? ":" + String(m).padStart(2, "0") : ""}`;
};

/* [1,2,3,4,5] → "Monday to Friday"; aceita a volta da semana (domingo a sexta) */
function rotuloDias(dias, l) {
  if (dias.length === 7) return { en: "Daily", de: "Täglich" }[l];
  const nome = (d) => DIAS[l][d], tem = new Set(dias), n = dias.length;
  const [a, e] = { en: ["to", "and"], de: ["bis", "und"] }[l];
  if (n === 1) return nome(dias[0]);
  for (const ini of [1, 2, 3, 4, 5, 6, 0]) {
    const seq = Array.from({ length: n }, (_, i) => (ini + i) % 7);
    if (seq.every((d) => tem.has(d))) return `${nome(seq[0])} ${n === 2 ? e : a} ${nome(seq[n - 1])}`;
  }
  const ord = [1, 2, 3, 4, 5, 6, 0].filter((d) => tem.has(d)).map(nome);
  return `${ord.slice(0, -1).join(", ")} ${e} ${ord.at(-1)}`;
}

/* O Google corta títulos longos: passando de 72 letras, o final fica mais curto */
const curto = t => t.length <= 72 ? t
  : t.replace(/: dates, opening hours and map$/, ": dates and hours").replace(/: Termine, Öffnungszeiten und Karte$/, ": Termine & Zeiten");

export const IDIOMAS = {
  en: {
    cod: "en", html: "en", og: "en_GB", ogImg: "og-en.png", nome: "English",
    inicio: "/", evento: "/event/",
    porExtenso: (iso) => `${dia(iso)} ${MESES.en[mes(iso)]}`,
    curto: (iso) => `${dia(iso)} ${CURTOS.en[mes(iso)]}`,
    ate: (a, b) => `${a} to ${b}`, comAno: (d, ano) => `${d} ${ano}`,
    faixa: (a, b) => `${horaEn(a)} to ${horaEn(b)}`, decimal: ".",
    tipos: { natal: "Christmas markets", floh: "Flea markets", rua: "Street events" }, programacao: "What's on",
    titulo: (t, ano) => curto(`${t}${/munich|münchen/i.test(t) ? "" : ", Munich"}${ano ? " " + ano : ""}: ${ano ? "dates, opening hours and map" : "days, opening hours and map"}`),
    entradas: { "Gratuita": "Free", "Confira no site oficial": "Check the official website" },
    fechado: "Closed", semFeira: "No market", ultimoDia: ", last day",
    inicioAria: "Munich Calendar, home", voltar: "All events", verTudo: "See everything that's on", idioma: "Language",
    hoje: "Today", quando: "When", onde: "Where", chegar: "Getting there", entrada: "Entry", site: "Official website",
    siteNota: "Check there before you go: dates and times can change",
    todaSemana: "Every week", gratis: "Free entry", criancas: "Kid-friendly",
    oQueE: "What it is", comCriancas: "With children", horarios: "Opening hours",
    horariosNota: "These are the hours published by the organiser and they can change.",
    mapaAria: (t, local) => `${t} is at ${local}, in Munich`, rota: "Directions from here", abrirMapa: "Open in maps",
    avisoLocal: "When you tap, your browser asks for your location and opens the public transport route. If you'd rather not share it, we open the map with just the destination.",
    perto: "Other events nearby", pertoNota: (local) => `Walking distances from ${local}, not from where you are.`,
    newsTitulo: "Your Munich weekend, by email", newsTexto: "Markets, flea markets and street events for the weekend ahead, in your inbox every Thursday.",
    newsRotulo: "Your email", newsPh: "you@email.com", newsBotao: "Sign me up", newsDica: "Free. One email a week. Unsubscribe anytime.",
    rodape: (link) => `Munich Calendar gathers events in Munich in one place. All the details come from each event's own website, so check dates, venues and prices on ${link} before you go.`,
    siteOficial: "the official website",
  },
  de: {
    cod: "de", html: "de", og: "de_DE", ogImg: "og-de.png", nome: "Deutsch",
    inicio: "/de/", evento: "/de/event/",
    porExtenso: (iso) => `${dia(iso)}. ${MESES.de[mes(iso)]}`,
    curto: (iso) => `${dia(iso)}. ${CURTOS.de[mes(iso)]}`,
    ate: (a, b) => `${a} bis ${b}`, comAno: (d, ano) => `${d} ${ano}`,
    faixa: (a, b) => `${horaDe(a)} bis ${horaDe(b)} Uhr`, decimal: ",",
    tipos: { natal: "Weihnachtsmärkte", floh: "Flohmärkte", rua: "Straßenfeste" }, programacao: "Programm",
    titulo: (t, ano) => curto(`${t}${/münchen|münchner/i.test(t) ? "" : ", München"}${ano ? " " + ano : ""}: Termine, Öffnungszeiten und Karte`),
    entradas: { "Gratuita": "Frei", "Confira no site oficial": "Siehe offizielle Website" },
    fechado: "Geschlossen", semFeira: "Kein Markt", ultimoDia: ", letzter Tag",
    inicioAria: "Munich Calendar, Startseite", voltar: "Alle Termine", verTudo: "Zum ganzen Programm", idioma: "Sprache",
    hoje: "Heute", quando: "Wann", onde: "Wo", chegar: "Anfahrt", entrada: "Eintritt", site: "Offizielle Website",
    siteNota: "Schau vor dem Losgehen dort nach: Termine und Zeiten können sich ändern",
    todaSemana: "Jede Woche", gratis: "Eintritt frei", criancas: "Kinderfreundlich",
    oQueE: "Darum geht's", comCriancas: "Mit Kindern", horarios: "Öffnungszeiten",
    horariosNota: "Das sind die Öffnungszeiten des Veranstalters, sie können sich ändern.",
    mapaAria: (t, local) => `${t}: ${local}, in München`, rota: "Route von hier", abrirMapa: "Auf der Karte öffnen",
    avisoLocal: "Beim Antippen fragt dein Browser nach deinem Standort und öffnet die Route mit Bus und Bahn. Wenn du ihn nicht teilen willst, öffnen wir die Karte nur mit dem Ziel.",
    perto: "Auch in der Nähe", pertoNota: (local) => `Entfernungen zu Fuß ab ${local}, nicht ab deinem Standort.`,
    newsTitulo: "Dein Wochenende in München per E-Mail", newsTexto: "Märkte, Flohmärkte und Straßenfeste fürs Wochenende, jeden Donnerstag in deinem Postfach.",
    newsRotulo: "Deine E-Mail", newsPh: "deine@email.de", newsBotao: "Eintragen", newsDica: "Kostenlos. Eine E-Mail pro Woche. Jederzeit abbestellbar.",
    rodape: (link) => `Munich Calendar sammelt Veranstaltungen in München an einem Ort. Alle Angaben stammen von den Websites der Veranstaltungen selbst. Prüf deshalb Termine, Orte und Preise vor dem Besuch auf ${link}.`,
    siteOficial: "der offiziellen Website",
  },
  pt: {
    cod: "pt", html: "pt-BR", og: "pt_BR", ogImg: "og.png", nome: "Português",
    inicio: "/pt/", evento: "/evento/",
    porExtenso: (iso) => `${dia(iso)} de ${MESES.pt[mes(iso)]}`,
    curto: (iso) => `${dia(iso)} ${CURTOS.pt[mes(iso)]}`,
    ate: (a, b) => `${a} a ${b}`, comAno: (d, ano) => `${d} de ${ano}`,
    faixa: (a, b) => `${a} às ${b}`, decimal: ",",
    tipos: { natal: "Mercados de Natal", floh: "Feiras de pulgas", rua: "Eventos de rua" }, programacao: "Programação",
    titulo: (t, ano) => (ano ? `${t} ${ano}: datas, horários e como chegar` : `${t}: dias, horários e como chegar`),
    inicioAria: "Munich Calendar, início", voltar: "Toda a programação", verTudo: "Ver toda a programação", idioma: "Idioma",
    hoje: "Hoje", quando: "Quando", onde: "Onde", chegar: "Como chegar", entrada: "Entrada", site: "Site oficial",
    siteNota: "Confira lá antes de sair: datas e horários podem mudar",
    todaSemana: "Toda semana", gratis: "Entrada gratuita", criancas: "Bom com crianças",
    oQueE: "O que é", comCriancas: "Com crianças", horarios: "Horários",
    horariosNota: "Os horários são os publicados pelo organizador e podem mudar.",
    mapaAria: (t, local) => `${t} fica em ${local}, em Munique`, rota: "Como chegar daqui", abrirMapa: "Abrir no mapa",
    avisoLocal: "Ao tocar, o navegador pede a sua localização e abre o trajeto de transporte público. Se preferir não dar, abrimos o mapa só com o destino.",
    perto: "Outros eventos por perto", pertoNota: (local) => `Distâncias a pé a partir de ${local}, não da sua localização.`,
    newsTitulo: "O fim de semana em Munique no seu e-mail", newsTexto: "Feiras, Flohmärkte e eventos de rua, toda quinta-feira, em português.",
    newsRotulo: "Seu e-mail", newsPh: "seu@email.com", newsBotao: "Quero receber", newsDica: "Grátis. Um e-mail por semana. Cancele quando quiser.",
    rodape: (link) => `O Munich Calendar é um agregador de eventos de Munique. Todas as informações vêm dos sites dos próprios eventos, por isso confira no ${link} as datas, os locais e os valores antes de sair.`,
    siteOficial: "site oficial",
  },
};
export const ORDEM = ["en", "de", "pt"];

/* Título, lugar, descrição… do evento na língua (o português é o próprio campo) */
export const tr = (ev, k, l) => (l !== "pt" && ev[l] && ev[l][k]) || ev[k];

/* Campos de texto de detalhes.json que precisam de versão em d.en e d.de */
const TEXTOS = ["titulo", "descricao", "transporte", "transporteNota", "entradaNota", "quando", "quandoNota", "oQueE", "criancas", "horariosNota"];

/* Detalhes do evento na língua. Em en/de, o que não foi traduzido fica de fora (nunca aparece português)
   e o nome do campo volta em `faltam`. Os rótulos da tabela de horários são montados a partir das datas. */
export function detalhesEm(d, l) {
  if (l === "pt" || !d) return { d: d || {}, faltam: [] };
  const x = d[l] || {}, T = IDIOMAS[l], out = { ...d }, faltam = [];
  TEXTOS.forEach((k) => {
    const tem = Array.isArray(d[k]) ? d[k].length : d[k];
    out[k] = x[k];
    if (tem && !x[k]) faltam.push(k);
  });
  out.local = x.local || (d[l] ? d.local : undefined);
  out.endereco = x.endereco || (d[l] ? d.endereco : undefined);
  out.entrada = x.entrada || T.entradas[d.entrada];
  if (d.entrada && !out.entrada) faltam.push("entrada");
  out.horarios = (d.horarios || []).map((h) => ({
    ...h,
    rotulo: h.data ? T.porExtenso(h.data) + (/último dia/.test(h.rotulo) ? T.ultimoDia : "") : rotuloDias(h.dias, l),
    ...(h.fechado ? { fechado: /sem feira/i.test(h.fechado) ? T.semFeira : T.fechado + (/Totensonntag/.test(h.fechado) ? " (Totensonntag)" : "") } : {}),
  }));
  return { d: out, faltam };
}

/* hreflang: en, de, pt-BR e o padrão (inglês). `urls` = { en, de, pt } completos */
export const hreflang = (urls) => [
  `<link rel="alternate" hreflang="en" href="${urls.en}">`,
  `<link rel="alternate" hreflang="de" href="${urls.de}">`,
  `<link rel="alternate" hreflang="pt-BR" href="${urls.pt}">`,
  `<link rel="alternate" hreflang="x-default" href="${urls.en}">`,
].join("\n");
