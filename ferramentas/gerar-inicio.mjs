/* Páginas iniciais nas três línguas: / (inglês), /de/ e /pt/.

   O index.html da raiz é ao mesmo tempo a fonte (programação, textos em TEXT, estilos e scripts) e a página em
   inglês. Este arquivo:
     1. escreve no próprio index.html os textos em inglês e a lista de eventos já pronta em HTML;
     2. cria de/index.html e pt/index.html a partir dele, com os textos, o título e o endereço de cada língua.
   Assim quem lê sem rodar o script (buscadores, por exemplo) já encontra tudo na língua certa. No navegador, o
   script da página refaz a lista com a data do dia.

   Quem chama é o gerar-eventos.mjs. NÃO edite de/index.html nem pt/index.html à mão, nem o que fica entre os
   comentários <!--g:nome--> e <!--/g:nome--> do index.html: tudo isso é reescrito a cada geração. */

import fs from "node:fs";
import path from "node:path";
import { IDIOMAS, ORDEM, hreflang } from "./idiomas.mjs";
import { linksGuias, tituloGuias } from "./guias.mjs";

process.env.TZ = "Europe/Berlin"; // "hoje" é o dia de Munique

const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const INICIO_SCRIPT = "<script>\n// === DADOS DOS EVENTOS";

function trocar(html, nome, conteudo) {
  const a = `<!--g:${nome}-->`, b = `<!--/g:${nome}-->`, i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < i) throw new Error(`index.html sem a marcação ${a} … ${b}`);
  return html.slice(0, i + a.length) + conteudo + html.slice(j);
}

/* Roda a parte do script da página que monta as listas, sem navegador */
function montar(script, l) {
  const fim = script.indexOf("\nvar shareCtx = null;");
  if (fim < 0) throw new Error("index.html: não achei o fim das funções que montam a lista (var shareCtx)");
  const { TEXT, saida, data } = new Function("document", "location", `${script.slice(0, fim)}
    EVENTS.concat(WEEKLY).forEach(function (e) { e.id = idDe(e.t); });
    return { TEXT: TEXT, saida: build(new Date()), data: textoAtualizado() };`)(
    { documentElement: { lang: IDIOMAS[l].html } }, { search: "", hash: "", pathname: "/" });
  return { L: TEXT[l], saida, data };
}

function traduzir(corpo, L) {
  const valor = (k) => { if (typeof L[k] !== "string") throw new Error(`TEXT sem o texto "${k}"`); return L[k]; };
  return corpo
    .replace(/(<(\w+)\b[^>]*\sdata-i18n="(\w+)"[^>]*>)[^<]*(<\/\2>)/g, (_, a, tag, k, b) => a + esc(valor(k)) + b)
    .replace(/(<(\w+)\b[^>]*\sdata-i18n-html="(\w+)"[^>]*>)[\s\S]*?(<\/\2>)/g, (_, a, tag, k, b) => a + valor(k) + b)
    .replace(/<\w+\b[^>]*\sdata-i18n-(?:aria|ph|alt)="[^>]*>/g, (tag) => {
      for (const [dado, attr] of [["aria", "aria-label"], ["ph", "placeholder"], ["alt", "alt"]]) {
        const k = new RegExp(`\\sdata-i18n-${dado}="(\\w+)"`).exec(tag);
        if (k) tag = tag.replace(new RegExp(`(\\s${attr}=")[^"]*"`), (_, a) => a + esc(valor(k[1])) + '"');
      }
      return tag;
    });
}

function cabeca(l, L, SITE) {
  const T = IDIOMAS[l], url = SITE + T.inicio, img = `${SITE}/${T.ogImg}?v=3`;
  const urls = Object.fromEntries(ORDEM.map((x) => [x, SITE + IDIOMAS[x].inicio]));
  const ld = { "@context": "https://schema.org", "@type": "WebSite", name: "Munich Calendar", url, inLanguage: T.html, description: L.metaDesc };
  return `
<title>${esc(L.title)}</title>
<meta name="description" content="${esc(L.metaDesc)}">
<link rel="canonical" href="${url}">
${hreflang(urls)}
<meta property="og:type" content="website">
<meta property="og:locale" content="${T.og}">
${ORDEM.filter((x) => x !== l).map((x) => `<meta property="og:locale:alternate" content="${IDIOMAS[x].og}">`).join("\n")}
<meta property="og:site_name" content="Munich Calendar">
<meta property="og:title" content="${esc(L.ogTitle)}">
<meta property="og:description" content="${esc(L.metaDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:secure_url" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(L.ogAlt)}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
`;
}

export function gerarInicio({ RAIZ, SITE, enderecos }) {
  const arquivo = path.join(RAIZ, "index.html");
  let fonte = fs.readFileSync(arquivo, "utf8");
  // Endereços das páginas de evento em inglês e alemão, para o link "Detalhes" de cada card
  fonte = fonte.replace(/\/\*g:paginas\*\/[\s\S]*?\/\*\/g:paginas\*\//, () =>
    `/*g:paginas*/${JSON.stringify(Object.fromEntries(Object.entries(enderecos).map(([id, e]) => [id, [e.en, e.de]])))}/*/g:paginas*/`);
  const corte = fonte.indexOf(INICIO_SCRIPT);
  if (corte < 0) throw new Error("index.html: não achei o script com a programação");
  const script = fonte.slice(corte + "<script>\n".length, fonte.indexOf("</script>", corte));

  for (const l of ["de", "pt", "en"]) {
    const T = IDIOMAS[l], { L, saida, data } = montar(script, l);
    let topo = traduzir(fonte.slice(0, corte), L);
    topo = topo.replace(/<html lang="[^"]*"/, `<html lang="${T.html}"`);
    topo = topo.replace(/(<a class="logo" href=")[^"]*"/, `$1${T.inicio}"`);
    topo = topo.replace(/<a [^>]*data-lang="(\w+)"[^>]*>/g, (tag, x) =>
      tag.replace(/ aria-current="true"/, "").replace(/>$/, x === l ? ' aria-current="true">' : ">"));
    topo = trocar(topo, "cabeca", cabeca(l, L, SITE));
    topo = trocar(topo, "idioma", l.toUpperCase());
    topo = trocar(topo, "data", esc(data));
    topo = trocar(topo, "numeros", saida.stats);
    // Os cards completos já estão na lista; aqui ficam só as linhas, que o script completa
    topo = trocar(topo, "agora", saida.now.replace(/<\/summary><ul class="list">[\s\S]*?<\/ul><\/details>/g, "</summary></details>"));
    topo = trocar(topo, "periodos", saida.periods);
    topo = trocar(topo, "lista", saida.list);
    topo = trocar(topo, "guias", `<nav class="guias-links" aria-label="${tituloGuias(l)}">
      ${linksGuias(l)}
    </nav>`);
    const html = topo + fonte.slice(corte);
    const destino = l === "en" ? arquivo : path.join(RAIZ, l, "index.html");
    fs.writeFileSync(destino, html);
  }
}
