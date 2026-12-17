/* Comportamento das páginas de evento, nas três línguas. Cada página define EV antes de carregar este arquivo:

   EV = {
     inicio: "2026-11-20", fim: "2026-12-24",
     lat, lon,
     abre: "20 de novembro",            // já na língua da página, para "Ainda não abriu"
     horario: [[abre, fecha], ...],     // minutos desde a meia-noite, por dia da semana (0 = domingo)
     excecoes: { "2026-12-24": [600, 840], "2026-11-22": null }
   }

   horario pode vir vazio quando o organizador não publica horário fixo: aí o cartão
   mostra só se a temporada está em andamento, sem inventar hora.

   As feiras semanais não têm temporada: vêm com semanal: true, sem inicio, fim e abre.
   Aí o cartão olha só o dia da semana e as exceções (as datas sem feira).

   Os textos ficam em TEXTOS; vale a língua do <html lang> da página. */

(function () {
  "use strict";

  function dois(n) { return (n < 10 ? "0" : "") + n; }

  var TEXTOS = {
    pt: {
      dias: ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"],
      meses: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
      hora: function (h, m) { return h + "h" + (m ? dois(m) : ""); },
      semResposta: "As próximas datas saem no site oficial",
      voltaAmanha: function (h) { return "Volta amanhã às " + h; },
      voltaDia: function (d, h) { return "Volta " + (d === 0 || d === 6 ? "no " : "na ") + this.dias[d] + " às " + h; },
      proxima: function (d, m, h) { return "A próxima é em " + d + " de " + this.meses[m] + ", às " + h; },
      todaSemana: "Acontece toda semana", horarioNoSite: "O horário de cada dia está no site oficial",
      semFeira: "Hoje não tem feira", feiraAberta: "Aberta agora", jaFechou: "Já fechou hoje",
      abreAs: function (h) { return "Abre às " + h; }, abreEm: function (d) { return "Abre em " + d; }, abreAmanha: function (h) { return "Abre amanhã às " + h; },
      fechaAs: function (h) { return "Fecha às " + h; }, em: function (n) { return ", em " + n + (n === 1 ? " minuto" : " minutos"); },
      naoAbriu: "Ainda não abriu", terminou: "Já terminou", proximaEdicao: "Confira o site oficial para a próxima edição",
      acontecendo: "Está acontecendo", seloAcontecendo: "Acontecendo agora",
      aberto: "Aberto agora", fechadoHoje: "Fechado hoje", fechadoAgora: "Fechado agora",
      procurando: "Procurando a sua localização…", semLocal: "Sem a localização, abrimos o mapa só com o destino.",
      incompleto: "Esse e-mail parece incompleto. Confere?", erro: "Não deu certo agora. Tenta de novo daqui a pouco?", enviando: "Enviando…",
      jaEsta: "Esse e-mail já está na lista. Obrigado!",
      quase: "Quase lá! Abra o e-mail que mandamos e toque no link para confirmar. Não chegou? Olhe no spam."
    },
    en: {
      dias: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      meses: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      hora: function (h, m) { return (h % 12 || 12) + (m ? ":" + dois(m) : "") + (h % 24 < 12 ? "am" : "pm"); },
      semResposta: "The next dates will be on the official website",
      voltaAmanha: function (h) { return "Back tomorrow at " + h; },
      voltaDia: function (d, h) { return "Back on " + this.dias[d] + " at " + h; },
      proxima: function (d, m, h) { return "The next one is on " + d + " " + this.meses[m] + " at " + h; },
      todaSemana: "On every week", horarioNoSite: "Each day's opening hours are on the official website",
      semFeira: "No market today", feiraAberta: "Open now", jaFechou: "Closed for today",
      abreAs: function (h) { return "Opens at " + h; }, abreEm: function (d) { return "Opens on " + d; }, abreAmanha: function (h) { return "Opens tomorrow at " + h; },
      fechaAs: function (h) { return "Closes at " + h; }, em: function (n) { return ", in " + n + (n === 1 ? " minute" : " minutes"); },
      naoAbriu: "Not open yet", terminou: "This one is over", proximaEdicao: "Check the official website for the next edition",
      acontecendo: "On now", seloAcontecendo: "On now",
      aberto: "Open now", fechadoHoje: "Closed today", fechadoAgora: "Closed now",
      procurando: "Finding your location…", semLocal: "Without your location, we open the map with just the destination.",
      incompleto: "That email looks incomplete. Mind checking it?", erro: "That didn't work just now. Please try again in a moment.", enviando: "Sending…",
      jaEsta: "This email is already on the list. Thanks!",
      quase: "Almost there! Open the email we just sent and tap the link to confirm. Not there? Check your spam folder."
    },
    de: {
      dias: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
      meses: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
      hora: function (h, m) { return h + (m ? ":" + dois(m) : "") + " Uhr"; },
      semResposta: "Die nächsten Termine stehen auf der offiziellen Website",
      voltaAmanha: function (h) { return "Morgen wieder ab " + h; },
      voltaDia: function (d, h) { return "Wieder am " + this.dias[d] + " ab " + h; },
      proxima: function (d, m, h) { return "Nächster Termin: " + d + ". " + this.meses[m] + ", ab " + h; },
      todaSemana: "Findet jede Woche statt", horarioNoSite: "Die Zeiten für jeden Tag stehen auf der offiziellen Website",
      semFeira: "Heute kein Markt", feiraAberta: "Jetzt geöffnet", jaFechou: "Für heute geschlossen",
      abreAs: function (h) { return "Öffnet um " + h; }, abreEm: function (d) { return "Öffnet am " + d; }, abreAmanha: function (h) { return "Öffnet morgen um " + h; },
      fechaAs: function (h) { return "Schließt um " + h; }, em: function (n) { return ", in " + n + (n === 1 ? " Minute" : " Minuten"); },
      naoAbriu: "Noch nicht geöffnet", terminou: "Schon vorbei", proximaEdicao: "Infos zur nächsten Ausgabe stehen auf der offiziellen Website",
      acontecendo: "Läuft gerade", seloAcontecendo: "Läuft gerade",
      aberto: "Jetzt geöffnet", fechadoHoje: "Heute geschlossen", fechadoAgora: "Gerade geschlossen",
      procurando: "Dein Standort wird gesucht…", semLocal: "Ohne Standort öffnen wir die Karte nur mit dem Ziel.",
      incompleto: "Die E-Mail-Adresse sieht unvollständig aus. Magst du sie prüfen?", erro: "Das hat gerade nicht geklappt. Versuch es bitte gleich noch einmal.", enviando: "Wird gesendet…",
      jaEsta: "Diese E-Mail ist schon auf der Liste. Danke!",
      quase: "Fast geschafft! Öffne die E-Mail von uns und tippe auf den Link zum Bestätigen. Nichts angekommen? Schau im Spam-Ordner nach."
    }
  };
  var lingua = (document.documentElement.lang || "").slice(0, 2);
  if (!TEXTOS[lingua]) lingua = "pt";
  var T = TEXTOS[lingua];

  function emTexto(min) { return T.hora(Math.floor(min / 60), min % 60); }
  function diaISO(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }
  function horarioDe(d) {
    var iso = diaISO(d);
    if (EV.excecoes && Object.prototype.hasOwnProperty.call(EV.excecoes, iso)) return EV.excecoes[iso];
    return EV.horario && EV.horario[d.getDay()];
  }

  // Para conferir outros dias sem esperar: ?dia=2026-12-05T18:30
  function agoraDaPagina() {
    var m = /[?&]dia=([^&]+)/.exec(location.search);
    if (!m) return new Date();
    var d = new Date(decodeURIComponent(m[1]));
    return isNaN(d) ? new Date() : d;
  }

  /* Semanais: procura o próximo dia com feira. EV.ateQuando é a última data que o
     calendário do organizador cobre; depois dela não dá para prometer nada. */
  function proximoDia(agora) {
    for (var i = 1; i <= 60; i++) {
      var d = new Date(agora.getTime() + i * 864e5);
      if (EV.ateQuando && diaISO(d) > EV.ateQuando) return T.semResposta;
      var f = horarioDe(d);
      if (!f) continue;
      if (i === 1) return T.voltaAmanha(emTexto(f[0]));
      if (i <= 7) return T.voltaDia(d.getDay(), emTexto(f[0]));
      return T.proxima(d.getDate(), d.getMonth(), emTexto(f[0]));
    }
    return T.semResposta;
  }

  function diz(alvo, texto, detalhe) {
    alvo.textContent = texto;
    if (detalhe) alvo.insertAdjacentHTML("afterend", "<small>" + detalhe + "</small>");
  }

  // Guias: some da lista o que já passou desde a última geração da página
  Array.prototype.forEach.call(document.querySelectorAll("[data-ate]"), function (li) { li.hidden = li.getAttribute("data-ate") < diaISO(agoraDaPagina()); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-grupo]"), function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
  var vazio = document.getElementById("guia-vazio");
  if (vazio) vazio.hidden = !!document.querySelector("[data-grupo]:not([hidden])");

  // "Hoje": aberto agora e até que horas, ou quando abre de novo
  var alvo = document.getElementById("hoje");
  if (alvo) {
    var agora = agoraDaPagina(), iso = diaISO(agora), selo = document.getElementById("selo-estado");
    var faixa = horarioDe(agora);
    var minutos = agora.getHours() * 60 + agora.getMinutes();
    var temHorario = !!(EV.horario && EV.horario.length);
    var fecha = function () {
      var restam = faixa[1] - minutos;
      return T.fechaAs(emTexto(faixa[1])) + (restam <= 90 ? T.em(restam) : "");
    };
    var acende = function (texto) { if (selo) { selo.textContent = texto; selo.className = "selo aberto"; } };

    if (EV.semanal) {
      if (!temHorario) {
        diz(alvo, T.todaSemana, T.horarioNoSite);
      } else if (!faixa) {
        diz(alvo, T.semFeira, proximoDia(agora));
      } else if (minutos < faixa[0]) {
        diz(alvo, T.abreAs(emTexto(faixa[0])), "");
      } else if (minutos < faixa[1]) {
        diz(alvo, T.feiraAberta, fecha());
        acende(T.feiraAberta);
      } else {
        diz(alvo, T.jaFechou, proximoDia(agora));
      }
    } else if (iso < EV.inicio) {
      diz(alvo, T.naoAbriu, EV.abre ? T.abreEm(EV.abre) : "");
    } else if (iso > EV.fim) {
      diz(alvo, T.terminou, T.proximaEdicao);
    } else if (!temHorario) {
      diz(alvo, T.acontecendo, T.horarioNoSite);
      acende(T.seloAcontecendo);
    } else if (!faixa) {
      diz(alvo, T.fechadoHoje, "");
    } else if (minutos < faixa[0]) {
      diz(alvo, T.abreAs(emTexto(faixa[0])), "");
    } else if (minutos < faixa[1]) {
      diz(alvo, T.aberto, fecha());
      acende(T.aberto);
    } else {
      var amanha = new Date(agora.getTime() + 864e5);
      var faixaAmanha = diaISO(amanha) <= EV.fim && horarioDe(amanha); // no último dia não promete o dia seguinte
      diz(alvo, T.fechadoAgora, faixaAmanha ? T.abreAmanha(emTexto(faixaAmanha[0])) : "");
    }

    // marca a linha da tabela que vale hoje
    var tabela = document.getElementById("tabela-horarios");
    if (tabela && (EV.semanal || (iso >= EV.inicio && iso <= EV.fim))) {
      var linha = tabela.querySelector('tr[data-data="' + iso + '"]') ||
        tabela.querySelector('tr[data-dia="' + agora.getDay() + '"]') ||
        tabela.querySelector('tr[data-dia="' + (agora.getDay() === 0 ? 0 : 1) + '"]');
      if (linha) linha.classList.add("destacado");
    }
  }

  // "Como chegar daqui": pede a localização só no toque e abre o trajeto de transporte público
  var btn = document.getElementById("btn-rota"), aviso = document.getElementById("aviso-local");
  if (btn) {
    var destino = EV.lat + "," + EV.lon;
    var apple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent);
    var abrir = function (origem) {
      location.href = apple
        ? "https://maps.apple.com/?daddr=" + destino + (origem ? "&saddr=" + origem : "") + "&dirflg=r"
        : "https://www.google.com/maps/dir/?api=1&destination=" + destino + (origem ? "&origin=" + origem : "") + "&travelmode=transit";
    };
    btn.addEventListener("click", function () {
      if (!navigator.geolocation) return abrir();
      btn.disabled = true;
      if (aviso) aviso.textContent = T.procurando;
      navigator.geolocation.getCurrentPosition(
        function (p) { abrir(p.coords.latitude.toFixed(5) + "," + p.coords.longitude.toFixed(5)); },
        function () { if (aviso) aviso.textContent = T.semLocal; abrir(); },
        { timeout: 8000, maximumAge: 300000 }
      );
    });
  }

  // Trocar de língua guarda a escolha, como na página inicial
  Array.prototype.forEach.call(document.querySelectorAll(".linguas a"), function (a) {
    a.addEventListener("click", function () { try { localStorage.setItem("lang", a.getAttribute("data-lang")); } catch (e) {} });
  });

  /* Newsletter: mesmo serviço e mesmos avisos da programação. A pessoa só entra na lista depois de confirmar pelo e-mail. */
  var form = document.getElementById("news-form"), msg = document.getElementById("news-msg");
  if (form && msg) {
    form.noValidate = true; // o aviso de e-mail incompleto é o nosso, na língua da página
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var envio = form.querySelector("button"), email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = T.incompleto; form.email.focus(); return; }
      envio.disabled = true; msg.textContent = T.enviando;
      fetch(form.getAttribute("action"), { method: "POST", body: new URLSearchParams({ email: email, site: form.site.value, lang: lingua }) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.ok) { msg.textContent = res.error === "email" ? T.incompleto : T.erro; return; }
          msg.textContent = res.already ? T.jaEsta : T.quase;
          form.reset();
        })
        .catch(function () { msg.textContent = T.erro; })
        .then(function () { envio.disabled = false; });
    });
  }
})();

/* Contagem anônima, sem cookies: visitas (Cloudflare Web Analytics) e cliques (/contador.js) */
(function () {
  var visitas = document.createElement("script");
  visitas.type = "module";
  visitas.src = "https://static.cloudflareinsights.com/beacon.min.js";
  visitas.setAttribute("data-cf-beacon", '{"token": "55c137e3302c4e7780f28699d1133505"}');
  var cliques = document.createElement("script");
  cliques.src = "/contador.js";
  document.body.append(visitas, cliques);
})();
