/* Gera uma página por evento em cada língua a partir do EVENTS da programação
   e dos complementos escritos à mão em ferramentas/detalhes.json:

     /event/<endereço>/      inglês
     /de/event/<endereço>/   alemão
     /evento/<id>/           português

   Depois atualiza os guias (guias.mjs: Fasching, Flohmärkte, fim de semana…), as páginas iniciais (gerar-inicio.mjs), o sitemap.xml e os dados do app (gerar-app.mjs).

   node ferramentas/gerar-eventos.mjs            gera tudo
   node ferramentas/gerar-eventos.mjs --listar   diz quais eventos ainda não têm detalhes ou tradução

   Em detalhes.json, cada evento tem os textos em português e as versões em `en` e `de`.
   Quem mudar um texto em português muda também nas outras duas.

   Os endereços em inglês e alemão saem do título em cada língua na primeira vez e ficam guardados em
   ferramentas/enderecos.json, para não mudarem se o título mudar.

   As coordenadas vêm do Nominatim (OpenStreetMap) e ficam guardadas em
   ferramentas/coordenadas.json, para não consultar de novo a cada geração. */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { IDIOMAS, ORDEM, tr, detalhesEm, emMinutos, hreflang } from "./idiomas.mjs";
import { gerarInicio } from "./gerar-inicio.mjs";
import { gerarGuias, guiasURLs, linksGuias, tituloGuias } from "./guias.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.join(AQUI, "..");
const SITE = "https://munichcalendar.com";

const DIAS_SCHEMA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const esc = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const idDe = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const umlaute = (t) => t.replace(/[äöüÄÖÜß]/g, (c) => ({ "ä": "ae", "ö": "oe", "ü": "ue", "Ä": "Ae", "Ö": "Oe", "Ü": "Ue", "ß": "ss" })[c]);
const resumo = (t, max) => (t.length <= max ? t : t.slice(0, max).replace(/[\s,;:]+\S*$/, "") + "…");
// O ?v= muda quando o arquivo muda, para o navegador não misturar página nova com script antigo
const versao = (arq) => `/${arq}?v=${crypto.createHash("sha1").update(fs.readFileSync(path.join(RAIZ, arq))).digest("hex").slice(0, 8)}`;

function carregarEventos() {
  const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
  const bloco = html.split("// === DADOS DOS EVENTOS: INÍCIO")[1].split("// === DADOS DOS EVENTOS: FIM")[0];
  const fn = new Function(bloco.replace(/^[^\n]*\n/, "") + "\nreturn { EVENTS, WEEKLY, UPDATED };");
  const { EVENTS, WEEKLY, UPDATED } = fn();
  // Os semanais (feiras de pulgas) não têm data de início e fim: ganham semanal = true
  // e a página mostra a recorrência no lugar do período.
  const todos = EVENTS.concat((WEEKLY || []).map((e) => Object.assign({}, e, { semanal: true })));
  todos.forEach((e) => { e.id = idDe(e.t); });
  return { todos, UPDATED };
}

const lerJSON = (nome, vazio) => {
  const p = path.join(AQUI, nome);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : vazio;
};

/* ---- endereços em inglês e alemão ---- */
function enderecos(eventos) {
  const mapa = lerJSON("enderecos.json", {});
  let novos = 0;
  for (const ev of eventos) {
    if (!mapa[ev.id]) { mapa[ev.id] = {}; novos++; }
    for (const l of ["en", "de"]) {
      if (mapa[ev.id][l]) continue;
      const base = idDe(l === "de" ? umlaute(tr(ev, "t", l)) : tr(ev, "t", l));
      const usado = (s) => Object.keys(mapa).some((id) => id !== ev.id && mapa[id][l] === s);
      let s = base;
      for (let i = 2; usado(s); i++) s = `${base}-${i}`;
      mapa[ev.id][l] = s;
    }
  }
  if (novos) fs.writeFileSync(path.join(AQUI, "enderecos.json"), JSON.stringify(mapa, null, 2) + "\n");
  return mapa;
}

/* ---- coordenadas ---- */
async function coordenadas(eventos) {
  const cache = lerJSON("coordenadas.json", {});
  let novas = 0;
  for (const ev of eventos) {
    if (cache[ev.id]) continue;
    const url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q=" + encodeURIComponent(ev.q);
    const r = await fetch(url, { headers: { "User-Agent": "MunichCalendar/1.0 (+https://munichcalendar.com)" } });
    const j = await r.json();
    cache[ev.id] = j[0] ? { lat: Number(j[0].lat), lon: Number(j[0].lon), achou: j[0].display_name } : null;
    console.log(cache[ev.id] ? `  ${ev.id} → ${cache[ev.id].lat}, ${cache[ev.id].lon}` : `  ${ev.id} → não encontrado (${ev.q})`);
    novas++;
    await new Promise((r) => setTimeout(r, 1100)); // o Nominatim pede no máximo 1 consulta por segundo
  }
  if (novas) fs.writeFileSync(path.join(AQUI, "coordenadas.json"), JSON.stringify(cache, null, 2) + "\n");
  return cache;
}

/* ---- mapa: mosaico de tiles do OpenStreetMap ---- */
function mapa(lat, lon, rotulo) {
  const z = 15, n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const lr = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2) * n;
  const x0 = Math.floor(x) - 2, y0 = Math.floor(y) - 1;
  const offx = ((x - x0) * 256).toFixed(0), offy = ((y - y0) * 256).toFixed(0);
  let tiles = "";
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++)
    tiles += `<img src="https://tile.openstreetmap.org/${z}/${x0 + i}/${y0 + j}.png" alt="" loading="lazy" decoding="async" width="256" height="256">`;
  return `  <div class="mapa">
    <div class="mapa-tiles" style="margin-left:-${offx}px;margin-top:-${offy}px" aria-hidden="true">${tiles}</div>
    <svg class="mapa-pin" viewBox="0 0 24 30" role="img" aria-label="${esc(rotulo)}"><path d="M12 29s10-9.3 10-17A10 10 0 0 0 2 12c0 7.7 10 17 10 17z"/><circle cx="12" cy="12" r="3.6" fill="#fff" stroke="none"/></svg>
    <p class="mapa-cred">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></p>
  </div>`;
}

/* ---- horários: uma só fonte vira a tabela e o EV do script ---- */
const emRelogio = (h) => {
  const m = emMinutos(h);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/* Nos semanais, as datas sem feira entram como exceção fechada sem virar linha da tabela. */
function horarios(linhas, semFeira, T) {
  if (!linhas || !linhas.length) return { tabela: "", semana: null, excecoes: {} };
  const semana = [null, null, null, null, null, null, null];
  const excecoes = {};
  (semFeira || []).forEach((iso) => { excecoes[iso] = null; });
  const tr = linhas.map((l) => {
    const faixa = l.fechado ? null : [emMinutos(l.abre), emMinutos(l.fecha)];
    const texto = l.fechado || T.faixa(l.abre, l.fecha);
    if (l.data) { excecoes[l.data] = faixa; return `      <tr data-data="${l.data}"><th>${esc(l.rotulo)}</th><td>${esc(texto)}</td></tr>`; }
    l.dias.forEach((d) => { semana[d] = faixa; });
    return `      <tr data-dia="${l.dias[0]}"><th>${esc(l.rotulo)}</th><td>${esc(texto)}</td></tr>`;
  }).join("\n");
  return { tabela: tr, semana, excecoes };
}

/* ---- eventos por perto ---- */
function perto(ev, eventos, coords, l) {
  const a = coords[ev.id], T = IDIOMAS[l];
  if (!a) return [];
  const hoje = new Date().toISOString().slice(0, 10);
  const R = 6371000, rad = (g) => (g * Math.PI) / 180;
  // O semanal acontece o ano todo: vizinho dele é qualquer evento com data que ainda não terminou.
  const coincide = (o) => (ev.semanal ? o.e >= hoje : o.s <= ev.e && o.e >= ev.s);
  return eventos
    .filter((o) => o.id !== ev.id && !o.semanal && coords[o.id] && coincide(o))
    .map((o) => {
      const b = coords[o.id];
      const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
      return { ev: o, m: Math.round(2 * R * Math.asin(Math.sqrt(h))) };
    })
    .filter((x) => x.m <= 1500)
    .sort((x, y) => x.m - y.m)
    .slice(0, 4)
    .map(({ ev: o, m }) => {
      const dist = m < 1000 ? `${Math.round(m / 50) * 50} m` : `${(m / 1000).toFixed(1).replace(".", T.decimal)} km`;
      const quando = o.s === o.e ? T.curto(o.s) : T.ate(T.curto(o.s), T.curto(o.e));
      return `    <li><a href="${caminho(o.id, l)}"><strong>${esc(tr(o, "t", l))}</strong> <span>${esc(quando)}</span> <span class="dist">${dist}</span></a></li>`;
    });
}

/* ---- convite da newsletter: o formulário fica na própria página (o envio está em evento/pagina.js) ---- */
const newsletter = (T) => `
  <section class="news" id="newsletter" aria-labelledby="news-title">
    <span class="news-selo" aria-hidden="true"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1.6"/><path d="M2.6 4.6 8 8.8l5.4-4.2"/></svg></span>
    <div class="news-texto">
      <h2 id="news-title">${T.newsTitulo}</h2>
      <p>${T.newsTexto}</p>
    </div>
    <form class="news-form" id="news-form" action="https://agendamunique.agendamunique.workers.dev/" method="post">
      <label class="so-leitor" for="news-email">${T.newsRotulo}</label>
      <input id="news-email" name="email" type="email" autocomplete="email" inputmode="email" required placeholder="${T.newsPh}">
      <input class="hp" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
      <input type="hidden" name="lang" value="${T.cod}">
      <button class="btn" type="submit">${T.newsBotao}</button>
    </form>
    <p class="news-msg" id="news-msg" role="status" aria-live="polite"></p>
    <p class="news-dica">${T.newsDica}</p>
  </section>
`;

/* ---- a página ---- */
const ICONE = `<svg viewBox="12 -1 88 88" aria-hidden="true"><rect x="10.6163" y="13.3935" width="79.6215" height="73" rx="22" transform="rotate(-9.68402 10.6163 13.3935)" fill="#a6d86a"/><circle cx="70.1856" cy="27.0938" r="15.5" fill="#f7d84a"/></svg>`;

function pagina(ev, l, d, coord, vizinhos) {
  const T = IDIOMAS[l];
  const t = tr(ev, "t", l), desc = tr(ev, "d", l);
  const rotuloTipo = T.tipos[ev.type] || T.programacao;
  const ano = ev.semanal ? "" : ev.s.slice(0, 4);
  const tituloOg = ano ? `${t} ${ano}` : t;
  const titulo = d.titulo || T.titulo(t, ano);
  const descricao = d.descricao || (l !== "pt" ? resumo(desc, 155) : ev.semanal
    ? `${t}, em português: em que dias acontece, horários, entrada e como chegar.`
    : `${t} em Munique, em português: datas, horários, entrada e como chegar.`);
  const local = d.local || tr(ev, "place", l);
  const quando = ev.semanal
    ? (d.quando || tr(ev, "when", l))
    : (ev.s === ev.e ? T.comAno(T.porExtenso(ev.s), ano) : T.comAno(T.ate(T.porExtenso(ev.s), T.porExtenso(ev.e)), ev.e.slice(0, 4)));
  const h = horarios(d.horarios, d.semFeira, T);
  // Os textos de detalhes.json podem ter <strong> e <em>; a descrição curta é texto puro
  const oQueE = (d.oQueE && d.oQueE.length ? d.oQueE : [esc(desc)]).map((p) => `  <p>${p}</p>`).join("\n");
  const urls = Object.fromEntries(ORDEM.map((x) => [x, SITE + caminho(ev.id, x)]));

  const item = (dt, dd, nota) => `    <div class="ess-item">
      <dt>${dt}</dt>
      <dd>${dd}${nota ? `<small>${nota}</small>` : ""}</dd>
    </div>`;

  const essencial = [
    `    <div class="ess-item">
      <dt>${T.hoje}</dt>
      <dd class="hoje" id="hoje">—</dd>
    </div>`,
    item(T.quando, esc(quando), esc(d.quandoNota || (ev.semanal ? tr(ev, "note", l) || "" : ""))),
    item(T.onde, esc(local), d.endereco ? esc(d.endereco) : ""),
    d.transporte ? item(T.chegar, esc(d.transporte), d.transporteNota ? esc(d.transporteNota) : "") : "",
    item(T.entrada, esc(d.entrada || entradaPadrao(ev, T)), d.entradaNota ? esc(d.entradaNota) : ""),
    ev.url ? item(T.site, `<a href="${esc(ev.url)}" target="_blank" rel="noopener">${esc(ev.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))} ↗</a>`, T.siteNota) : "",
  ].filter(Boolean).join("\n");

  const selos = [
    `<span class="selo" id="selo-estado">${esc(ev.semanal ? T.todaSemana : (ev.s === ev.e ? T.curto(ev.s) : T.ate(T.curto(ev.s), T.curto(ev.e))))}</span>`,
    ev.free ? `<span class="selo">${T.gratis}</span>` : "",
    ev.kids ? `<span class="selo">${T.criancas}</span>` : "",
  ].filter(Boolean).join("\n    ");

  // O semanal não tem início e fim: vira EventSeries com a recorrência em eventSchedule.
  const agenda = (d.horarios || []).filter((x) => x.dias && !x.fechado).map((x) => ({
    "@type": "Schedule",
    byDay: x.dias.map((n) => `https://schema.org/${DIAS_SCHEMA[n]}`),
    startTime: emRelogio(x.abre), endTime: emRelogio(x.fecha),
    repeatFrequency: "P1W", scheduleTimezone: "Europe/Berlin",
    ...(d.semFeira && d.semFeira.length ? { exceptDate: d.semFeira } : {}),
  }));

  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [{
      "@type": ev.semanal ? "EventSeries" : "Event", name: t,
      ...(ev.semanal ? (agenda.length ? { eventSchedule: agenda } : {}) : { startDate: ev.s, endDate: ev.e }),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      description: d.descricao || desc, image: `${SITE}/${T.ogImg}`, url: urls[l],
      ...(ev.free ? { isAccessibleForFree: true } : {}),
      location: {
        "@type": "Place", name: local,
        address: { "@type": "PostalAddress", ...(d.rua ? { streetAddress: d.rua, postalCode: d.cep } : {}), addressLocality: "München", addressRegion: "Bayern", addressCountry: "DE" },
        ...(coord ? { geo: { "@type": "GeoCoordinates", latitude: coord.lat, longitude: coord.lon } } : {}),
      },
      ...(ev.url ? { organizer: { "@type": "Organization", name: d.organizador || t, url: ev.url } } : {}),
    }, {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Munich Calendar", item: SITE + T.inicio },
        { "@type": "ListItem", position: 2, name: t, item: urls[l] },
      ],
    }],
  };

  const EV = {
    ...(ev.semanal
      ? { semanal: true, ...(d.calendarioAte ? { ateQuando: d.calendarioAte } : {}) }
      : { inicio: ev.s, fim: ev.e, abre: T.porExtenso(ev.s) }),
    ...(coord ? { lat: coord.lat, lon: coord.lon } : {}),
    horario: h.semana, excecoes: h.excecoes,
  };

  const linguas = ORDEM.map((x) => `<a href="${caminho(ev.id, x)}" data-lang="${x}" hreflang="${IDIOMAS[x].html}" lang="${IDIOMAS[x].html}"${x === l ? ' aria-current="true"' : ""}>${IDIOMAS[x].nome}</a>`).join("\n    ");

  return `<!doctype html>
<html lang="${T.html}" data-evento="${ev.id}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${urls[l]}">
${hreflang(urls)}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:locale" content="${T.og}">
<meta property="og:site_name" content="Munich Calendar">
<meta property="og:title" content="${esc(tituloOg)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${urls[l]}">
<meta property="og:image" content="${SITE}/${T.ogImg}?v=3">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#a5d86a">
<meta name="apple-itunes-app" content="app-id=6834726647">
<style>:root{color-scheme:light}body{margin:0}[hidden]{display:none!important}</style>
<link rel="stylesheet" href="${ESTILO}">
</head>
<body>

<div class="top">
  <a class="logo" href="${T.inicio}" aria-label="${T.inicioAria}">
    ${ICONE}
    Munich Calendar
  </a>
  <a class="voltar" href="${T.inicio}">← ${T.voltar}</a>
</div>

<main class="wrap">
  <nav class="linguas" aria-label="${T.idioma}">
    ${linguas}
  </nav>
  <p class="trilha"><a href="${T.inicio}">Munich Calendar</a> › <a href="${T.inicio}?tipo=${ev.type}">${rotuloTipo}</a> › ${esc(t)}</p>

  <h1>${esc(t)}</h1>
  <div class="selos">
    ${selos}
  </div>

  <dl class="essencial">
${essencial}
  </dl>

  <h2>${T.oQueE}</h2>
${oQueE}
${d.criancas && d.criancas.length ? `
  <h2>${T.comCriancas}</h2>
${d.criancas.map((p) => `  <p>${p}</p>`).join("\n")}
` : ""}${h.tabela ? `
  <h2>${T.horarios}</h2>
  <table class="horarios" id="tabela-horarios">
    <tbody>
${h.tabela}
    </tbody>
  </table>
  <p class="nota">${esc(d.horariosNota || T.horariosNota)}</p>
` : ""}${coord ? `
  <h2>${T.chegar}</h2>
${mapa(coord.lat, coord.lon, T.mapaAria(t, local))}
  <div class="acoes">
    <button class="btn principal" type="button" id="btn-rota">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
      ${T.rota}
    </button>
    <a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(ev.q)}" target="_blank" rel="noopener">${T.abrirMapa} ↗</a>
  </div>
  <p class="aviso-local" id="aviso-local">${T.avisoLocal}</p>
` : ""}${newsletter(T)}${vizinhos.length ? `
  <h2>${T.perto}</h2>
  <p class="nota nota-perto">${esc(T.pertoNota(local))}</p>
  <ul class="perto">
${vizinhos.join("\n")}
  </ul>
` : ""}
</main>

<footer class="foot">
  <div class="foot-in">
    <p>${T.rodape(ev.url ? `<a href="${esc(ev.url)}" target="_blank" rel="noopener">${T.siteOficial}</a>` : T.siteOficial)}</p>
    <nav class="guias-links" aria-label="${tituloGuias(l)}">
      ${linksGuias(l)}
    </nav>
    <p><a href="${T.inicio}">${T.verTudo}</a></p>
  </div>
</footer>

<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2).replace(/</g, "\\u003c")}
</script>

<script>var EV = ${JSON.stringify(EV)};</script>
<script src="${SCRIPT}"></script>
</body>
</html>
`;
}

const entradaPadrao = (ev, T) => {
  const v = ev.free ? "Gratuita" : "Confira no site oficial";
  return T.entradas ? T.entradas[v] : v;
};

/* ---- main ---- */
const { todos: eventos, UPDATED } = carregarEventos();
const detalhes = lerJSON("detalhes.json", {});
const semTraducao = () => eventos.flatMap((e) => ["en", "de"].flatMap((l) => {
  const faltam = detalhes[e.id] ? detalhesEm(detalhes[e.id], l).faltam : [];
  if (!e[l] || !e[l].d) faltam.unshift("d (no index.html)");
  return faltam.length ? [`  ${e.id} em ${l}: ${faltam.join(", ")}`] : [];
}));

if (process.argv.includes("--listar")) {
  const faltam = eventos.filter((e) => !detalhes[e.id]);
  console.log(`${eventos.length} eventos, ${eventos.length - faltam.length} com texto próprio.`);
  faltam.forEach((e) => console.log(`  falta: ${e.id}  (${e.t})`));
  const st = semTraducao();
  console.log(st.length ? "Sem tradução:\n" + st.join("\n") : "Todos os textos têm versão em inglês e alemão.");
  process.exit(0);
}

// Quem tem lat/lon escritos à mão em detalhes.json não vai ao Nominatim.
const manuais = {};
eventos.forEach((e) => {
  const d = detalhes[e.id];
  if (d && d.lat) manuais[e.id] = { lat: d.lat, lon: d.lon };
});

console.log("Coordenadas:");
const coords = Object.assign({}, await coordenadas(eventos.filter((e) => !manuais[e.id])), manuais);
const ENDERECOS = enderecos(eventos);
const ESTILO = versao("evento/estilo.css"), SCRIPT = versao("evento/pagina.js");
function caminho(id, l) { return IDIOMAS[l].evento + (l === "pt" ? id : ENDERECOS[id][l]) + "/"; }

let n = 0;
for (const ev of eventos) for (const l of ORDEM) {
  const destino = path.join(RAIZ, caminho(ev.id, l));
  fs.mkdirSync(destino, { recursive: true });
  fs.writeFileSync(path.join(destino, "index.html"), pagina(ev, l, detalhesEm(detalhes[ev.id], l).d, coords[ev.id], perto(ev, eventos, coords, l)));
  n++;
}

gerarInicio({ RAIZ, SITE, enderecos: Object.fromEntries(eventos.map((e) => [e.id, ENDERECOS[e.id]])) });

const guias = gerarGuias({ RAIZ, SITE, UPDATED, eventos, detalhes, caminho, esc, ICONE, ESTILO, SCRIPT, newsletter, horarios });

/* Cada endereço do sitemap diz quais são as versões nas outras línguas */
const noSitemap = (urls, lastmod) => ORDEM.map((l) => `  <url><loc>${urls[l]}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}
${[...ORDEM.map((x) => [IDIOMAS[x].html, urls[x]]), ["x-default", urls.en]].map(([h, u]) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${u}"/>`).join("\n")}
  </url>`).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${noSitemap(Object.fromEntries(ORDEM.map((l) => [l, SITE + IDIOMAS[l].inicio])), UPDATED)}
${guiasURLs().map((g) => noSitemap(Object.fromEntries(ORDEM.map((l) => [l, SITE + g[l]])), UPDATED)).join("\n")}
${eventos.map((e) => noSitemap(Object.fromEntries(ORDEM.map((l) => [l, SITE + caminho(e.id, l)])))).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(RAIZ, "sitemap.xml"), sitemap);
console.log(`\n${n} páginas geradas (${eventos.length} eventos em ${ORDEM.length} línguas), ${guias} guias, páginas iniciais e sitemap.xml atualizados.`);
const st = semTraducao();
if (st.length) console.log("ATENÇÃO, textos sem tradução (ficam fora da página nessa língua):\n" + st.join("\n"));

// Os dados do aplicativo saem da mesma programação: gera app/dados.json junto.
await import("./gerar-app.mjs");
