/* Contador anônimo do Munich Calendar: avisa que houve um clique (App Store ou site oficial de um evento)
   ou uma chegada pela newsletter ou pelo Instagram. Não usa cookies nem guarda quem clicou.
   Quem recebe é a pasta relatorio/ do projeto, que soma só totais por dia. */
(function () {
  "use strict";
  if (document.documentElement.hasAttribute("data-saindo")) return; // passagem para a página na língua certa
  var URL_CONTADOR = "https://munichcalendar-numeros.agendamunique.workers.dev/c";
  var busca = location.search; // lido já: o site principal limpa o endereço logo depois

  function idioma() {
    var l = (document.documentElement.lang || "").slice(0, 2);
    return l === "pt" || l === "de" ? l : "en";
  }
  function contar(evento, detalhe) {
    if (location.hostname !== "munichcalendar.com") return;
    try { navigator.sendBeacon(URL_CONTADOR, JSON.stringify({ evento: evento, detalhe: detalhe, idioma: idioma() })); } catch (e) {}
  }

  var origem = /[?&]utm_source=(newsletter|instagram)(&|$)/.exec(busca);
  if (origem) {
    if (document.readyState === "complete") contar("chegada", origem[1]);
    else addEventListener("load", function () { contar("chegada", origem[1]); });
  }

  function aoClicar(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !/^https?:$/.test(a.protocol) || a.hostname === location.hostname) return;
    if (a.hostname === "apps.apple.com") return contar("appstore", "site");
    // As páginas de evento dizem o id em <html data-evento>, o mesmo nas três línguas; as antigas, só no endereço
    var pagina = document.documentElement.getAttribute("data-evento") || (/^\/evento\/([a-z0-9-]+)\//.exec(location.pathname) || [])[1];
    var cartao = a.closest('[id^="ev-"]');
    var oficial = pagina ? !/(^|\.)(google\.com|openstreetmap\.org|apple\.com)$/.test(a.hostname) : cartao && a.classList.contains("act");
    if (oficial) contar("oficial", pagina ? pagina : cartao.id.slice(3));
  }
  document.addEventListener("click", aoClicar, true);
  document.addEventListener("auxclick", aoClicar, true);
})();
