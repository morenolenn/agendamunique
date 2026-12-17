/* Páginas permanentes (guias) nas três línguas: Fasching, Flohmärkte, fim de semana, com crianças e grátis.

   As listas de eventos saem da programação a cada geração. Os textos daqui são escritos à mão, só com fatos dos
   sites oficiais; `conferido` é o dia da última conferência e aparece na página. Quem mudar um texto muda nas três
   línguas. Os endereços não mudam: são os que o Google conhece. */

import fs from "node:fs";
import path from "node:path";
import { IDIOMAS, ORDEM, tr, detalhesEm, hreflang } from "./idiomas.mjs";

const FASCHING = ["entronizacao-dos-principes-do-fasching", "desfile-de-fasching-dos-damische-ritter", "munchen-narrisch", "tanz-der-marktweiber", "geldbeutelwaschen"];
const ehFasching = (e) => FASCHING.includes(e.id) || /fasching/i.test(e.t);

const link = (url, texto) => `<a href="${url}" target="_blank" rel="noopener">${texto}</a>`;
const M = "https://www.muenchen.de/veranstaltungen/";

const GUIAS = [
  {
    id: "fasching", slug: { en: "fasching", de: "fasching", pt: "fasching" }, filtro: ehFasching, conferido: "2026-12-17",
    en: {
      nome: "Fasching 2027", h1: "Fasching in Munich 2027",
      titulo: "Fasching in Munich 2027: parade, street carnival and dates",
      descricao: "When is carnival in Munich in 2027? The parade on 31 January, street carnival from 7 to 9 February, the market women's dance and tips for children.",
      intro: ["Fasching is Munich's carnival. In 2027 it is short: Shrove Tuesday (Faschingsdienstag) is on 9 February, and on Ash Wednesday, 10 February, it is over.", "The official parade comes early, on Sunday 31 January. The street carnival in the pedestrian zone is planned for 7 to 9 February. All the outdoor events below are free."],
      lista: "The free street events",
      secoes: [
        ["Other dates to know", `<ul><li><strong>17 January:</strong> Pumuckl children's ball at the Hotel Bayerischer Hof, from 1pm. You need a ticket, sold through ${link("https://www.narrhalla.de/", "Narrhalla")}.</li><li><strong>4 February:</strong> Unsinniger Donnerstag, the Thursday when pub carnival gets going. Whether there will be a party on the Viktualienmarkt that day is not decided yet.</li><li><strong>8 to 12 February:</strong> carnival school holidays in Bavaria.</li></ul>`],
        ["With children", `<p>The enthronement on 5 January is a gentle start: a children's prince and princess are crowned alongside the adults, and it happens during the day. At the parade you can watch from the route through the old town, and costumes are welcome.</p><p>The Damische Ritter also hold a children's ball at the Löwenbräukeller, but the 2027 dates are not out yet.</p>`],
        ["Before you go", `<p>For the parade, the route is new in 2027: it starts at Isartor, goes along Rosental and ends in Kaufingerstraße, with a stage on Marienplatz afterwards.</p><p>The Viktualienmarkt gets very full on Shrove Tuesday. Come by U-Bahn or S-Bahn to Marienplatz and leave the car at home.</p><p>The stage programme for München narrisch 2027 has not been published yet. We add it here when the city does.</p>`],
      ],
    },
    de: {
      nome: "Fasching 2027", h1: "Fasching in München 2027",
      titulo: "Fasching in München 2027: Umzug, Straßenfasching, Termine",
      descricao: "Wann ist Fasching 2027 in München? Faschingszug am 31. Januar, Straßenfasching vom 7. bis 9. Februar, Tanz der Marktweiber und Tipps für Kinder.",
      intro: ["Der Fasching 2027 ist kurz: Faschingsdienstag ist schon am 9. Februar, und am Aschermittwoch, 10. Februar, ist alles vorbei.", "Der offizielle Faschingszug zieht früh, am Sonntag, 31. Januar. Der Straßenfasching in der Fußgängerzone ist vom 7. bis 9. Februar geplant. Alle Termine im Freien hier auf der Liste sind kostenlos."],
      lista: "Die kostenlosen Termine auf der Straße",
      secoes: [
        ["Weitere Termine", `<ul><li><strong>17. Januar:</strong> Pumuckl-Kinderball im Hotel Bayerischer Hof, ab 13 Uhr. Mit Ticket, erhältlich über die ${link("https://www.narrhalla.de/", "Narrhalla")}.</li><li><strong>4. Februar:</strong> Unsinniger Donnerstag, da geht der Wirtshausfasching richtig los. Ob an dem Tag auch auf dem Viktualienmarkt gefeiert wird, steht noch nicht fest.</li><li><strong>8. bis 12. Februar:</strong> Faschingsferien in Bayern.</li></ul>`],
        ["Mit Kindern", `<p>Die Inthronisation am 5. Januar ist ein entspannter Einstieg: Auch das Kinderprinzenpaar wird gekrönt, und alles findet tagsüber statt. Den Faschingszug könnt ihr entlang der Route durch die Altstadt anschauen, gern verkleidet.</p><p>Die Damischen Ritter veranstalten auch einen Kinderball im Löwenbräukeller, die Termine für 2027 stehen aber noch nicht fest.</p>`],
        ["Gut zu wissen", `<p>Der Faschingszug hat 2027 eine neue Route: Er startet am Isartor, zieht über das Rosental und endet in der Kaufingerstraße. Danach gibt es ein Bühnenprogramm am Marienplatz.</p><p>Am Faschingsdienstag wird es auf dem Viktualienmarkt sehr voll. Fahr mit U- oder S-Bahn bis Marienplatz und lass das Auto stehen.</p><p>Das Bühnenprogramm für München narrisch 2027 ist noch nicht veröffentlicht. Sobald die Stadt es bekannt gibt, steht es hier.</p>`],
      ],
    },
    pt: {
      nome: "Fasching 2027", h1: "Fasching 2027: o Carnaval de Munique",
      titulo: "Fasching 2027 em Munique: desfile, rua e datas do Carnaval",
      descricao: "Quando é o Carnaval de Munique em 2027? Desfile em 31 de janeiro, festa de rua de 7 a 9 de fevereiro, dança das feirantes e dicas com crianças.",
      intro: ["Fasching é o Carnaval de Munique. Em 2027 ele é curto: a terça-feira de Carnaval (Faschingsdienstag) cai em 9 de fevereiro, e na Quarta-feira de Cinzas, dia 10, acabou.", "O desfile oficial vem cedo, no domingo, 31 de janeiro. O Carnaval de rua na zona de pedestres está previsto para 7 a 9 de fevereiro. Todos os eventos ao ar livre desta lista são gratuitos."],
      lista: "Os eventos de rua, todos gratuitos",
      secoes: [
        ["Outras datas", `<ul><li><strong>17 de janeiro:</strong> baile infantil do Pumuckl no Hotel Bayerischer Hof, a partir das 13h. Precisa de ingresso, vendido pela ${link("https://www.narrhalla.de/", "Narrhalla")}.</li><li><strong>4 de fevereiro:</strong> Unsinniger Donnerstag, a quinta em que o Carnaval dos bares começa para valer. Ainda não está decidido se haverá festa no Viktualienmarkt nesse dia.</li><li><strong>8 a 12 de fevereiro:</strong> férias escolares de Carnaval na Baviera.</li></ul>`],
        ["Com crianças", `<p>A entronização, em 5 de janeiro, é um começo tranquilo: o casal de príncipes infantil também é coroado, e tudo acontece de dia. O desfile dá para ver ao longo do percurso pelo centro, e todo mundo pode ir fantasiado.</p><p>Os Damische Ritter também fazem um baile infantil no Löwenbräukeller, mas as datas de 2027 ainda não saíram.</p>`],
        ["Antes de sair", `<p>O desfile tem percurso novo em 2027: sai do Isartor, passa pelo Rosental e termina na Kaufingerstraße, com palco depois na Marienplatz.</p><p>Na terça de Carnaval o Viktualienmarkt fica muito cheio. Vá de U-Bahn ou S-Bahn até a Marienplatz e deixe o carro em casa.</p><p>A programação dos palcos do München narrisch 2027 ainda não foi publicada. Quando a cidade divulgar, entra aqui.</p>`],
      ],
    },
    fontes: [["muenchen.de: Fasching", M + "fasching-in-muenchen"], ["muenchen.de: Faschingsumzug", M + "faschingsumzug-der-damischen-ritter-2027"], ["muenchen.de: München narrisch", M + "muenchen-narrisch-2027"], ["Narrhalla", "https://www.narrhalla.de/"]],
  },
  {
    id: "flohmaerkte", slug: { en: "flea-markets", de: "flohmaerkte", pt: "feiras-de-pulgas" }, filtro: (e) => e.type === "floh", conferido: "2026-12-17",
    en: {
      nome: "Flea markets", h1: "Flea markets in Munich",
      titulo: "Flea markets in Munich: weekly markets and dates for 2027",
      descricao: "Riem, Olympiapark, Daglfing and the indoor night markets: days, opening hours and 2027 dates for Munich's flea markets, plus the courtyard sales.",
      intro: ["Munich has three big weekly flea markets: Riem on Saturdays, and Olympiapark and Daglfing on Fridays and Saturdays. They start early, at 6am or 7am, and in January they take a winter break.", "When it is cold, the indoor markets are the better choice. From April the courtyard sales, the Hofflohmärkte, take over a different neighbourhood each time."],
      semanais: "Every week", lista: "Coming up",
      secoes: [
        ["Which one to choose", `<p><strong>Riem</strong> is the biggest, with 75,000 m² outdoors at the trade fair grounds. Entry is free and parking costs 3 euros. Take the U2 to Messestadt Ost. In 2027 it returns on 23 January, and there is no market on 13 February.</p><p><strong>Olympiapark</strong> is run by the Bavarian Red Cross on the Parkharfe car park. It returns on 5 February 2027 and is cancelled when the park hosts big events.</p><p><strong>Daglfing</strong> is the one for antiques, at the racecourse. It has a covered antiques hall and a restaurant, so rain is less of a problem. It returns on 8 January 2027.</p>`],
        ["From spring 2027", `<ul><li><strong>Hofflohmärkte, 3 April to 23 October:</strong> neighbours sell in their own courtyards and gardens. Fridays and Saturdays usually 10am to 4pm, Sundays 11am to 4pm. The season opens in Hadern, followed by Pasing Nord on 10 April. The map of courtyards comes out about a week before each date.</li><li><strong>Auer Dult:</strong> not a flea market, but a traditional fair with around 250 stalls on Mariahilfplatz. In 2027: 24 April to 2 May, 24 July to 1 August and 16 to 24 October.</li><li><strong>Theresienwiese:</strong> the Red Cross also runs the giant flea market on the Oktoberfest grounds. It has not published the 2027 date yet.</li></ul>`],
        ["Tips", `<p>Bring cash in small notes, since many sellers have no card reader. The best finds go in the first hour. Later in the day it is calmer, which is easier with children. Haggling is part of it.</p>`],
      ],
    },
    de: {
      nome: "Flohmärkte", h1: "Flohmärkte in München",
      titulo: "Flohmärkte in München: jede Woche und alle Termine 2027",
      descricao: "Riem, Olympiapark, Daglfing und die Nachtflohmärkte in der Halle: Tage, Öffnungszeiten und Termine 2027, dazu die Hofflohmärkte ab April.",
      intro: ["München hat drei große wöchentliche Flohmärkte: Riem am Samstag, Olympiapark und Daglfing am Freitag und Samstag. Los geht es früh, um 6 oder 7 Uhr, und im Januar machen sie Winterpause.", "Wenn es kalt ist, sind die Hallenflohmärkte die bessere Wahl. Ab April kommen die Hofflohmärkte dazu, jedes Mal in einem anderen Viertel."],
      semanais: "Jede Woche", lista: "Die nächsten Termine",
      secoes: [
        ["Welcher passt zu dir?", `<p><strong>Riem</strong> ist der größte, mit 75.000 m² Freifläche am Messegelände. Der Eintritt ist frei, Parken kostet 3 Euro. Fahr mit der U2 bis Messestadt Ost. 2027 geht es am 23. Januar wieder los, am 13. Februar fällt der Markt aus.</p><p><strong>Olympiapark:</strong> Diesen Markt veranstaltet das Bayerische Rote Kreuz auf der Parkharfe. Er startet wieder am 5. Februar 2027 und fällt bei Großveranstaltungen im Park aus.</p><p><strong>Daglfing</strong> ist die Adresse für Antiquitäten, auf der Trabrennbahn. Antikhaus und Restaurant sind überdacht, Regen stört also weniger. Weiter geht es am 8. Januar 2027.</p>`],
        ["Ab Frühling 2027", `<ul><li><strong>Hofflohmärkte, 3. April bis 23. Oktober:</strong> Nachbarn verkaufen im eigenen Hof oder Garten. Freitags und samstags meist 10 bis 16 Uhr, sonntags 11 bis 16 Uhr. Den Anfang macht Hadern, am 10. April folgt Pasing Nord. Der Plan mit den Höfen erscheint etwa eine Woche vor jedem Termin.</li><li><strong>Auer Dult:</strong> kein Flohmarkt, sondern ein traditioneller Jahrmarkt mit rund 250 Standln auf dem Mariahilfplatz. 2027: 24. April bis 2. Mai, 24. Juli bis 1. August und 16. bis 24. Oktober.</li><li><strong>Theresienwiese:</strong> Das Rote Kreuz veranstaltet auch den Riesenflohmarkt auf dem Oktoberfestgelände. Den Termin für 2027 hat es noch nicht veröffentlicht.</li></ul>`],
        ["Tipps", `<p>Nimm Bargeld in kleinen Scheinen mit, viele Verkäufer haben kein Kartengerät. Die besten Stücke sind in der ersten Stunde weg. Später ist es ruhiger, das ist mit Kindern angenehmer. Handeln gehört dazu.</p>`],
      ],
    },
    pt: {
      nome: "Feiras de pulgas", h1: "Feiras de pulgas em Munique",
      titulo: "Flohmarkt em Munique: feiras de pulgas e datas de 2027",
      descricao: "Riem, Olympiapark, Daglfing e as feiras noturnas cobertas: dias, horários e datas de 2027 das feiras de pulgas de Munique, e as Hofflohmärkte.",
      intro: ["Flohmarkt é a feira de pulgas alemã. Munique tem três grandes toda semana: Riem aos sábados, Olympiapark e Daglfing às sextas e aos sábados. Começam cedo, às 6h ou 7h, e em janeiro fazem pausa de inverno.", "No frio, as feiras cobertas são a melhor escolha. A partir de abril começam as Hofflohmärkte, as vendas nos pátios dos prédios, cada vez em um bairro."],
      semanais: "Toda semana", lista: "Próximas datas",
      secoes: [
        ["Qual escolher", `<p><strong>Riem</strong> é a maior, com 75.000 m² ao ar livre no centro de exposições. A entrada é gratuita e o estacionamento custa 3 euros. Vá de U2 até Messestadt Ost. Em 2027 ela volta em 23 de janeiro, e não tem feira em 13 de fevereiro.</p><p><strong>Olympiapark</strong> é organizada pela Cruz Vermelha da Baviera no estacionamento Parkharfe. Volta em 5 de fevereiro de 2027 e não acontece quando o parque recebe grandes eventos.</p><p><strong>Daglfing</strong> é a das antiguidades, no hipódromo. A casa de antiguidades e o restaurante são cobertos, então a chuva atrapalha menos. Volta em 8 de janeiro de 2027.</p>`],
        ["A partir da primavera de 2027", `<ul><li><strong>Hofflohmärkte, de 3 de abril a 23 de outubro:</strong> os vizinhos vendem no próprio pátio ou jardim. Sextas e sábados em geral das 10h às 16h, domingos das 11h às 16h. A temporada abre em Hadern, e em 10 de abril é a vez de Pasing Nord. O mapa dos pátios sai cerca de uma semana antes de cada data.</li><li><strong>Auer Dult:</strong> não é feira de pulgas, e sim uma quermesse tradicional com cerca de 250 barracas na Mariahilfplatz. Em 2027: 24 de abril a 2 de maio, 24 de julho a 1 de agosto e 16 a 24 de outubro.</li><li><strong>Theresienwiese:</strong> a Cruz Vermelha também faz a feira gigante no terreno da Oktoberfest. A data de 2027 ainda não foi publicada por ela.</li></ul>`],
        ["Dicas", `<p>Leve dinheiro em notas pequenas, porque muitos vendedores não têm máquina de cartão. Os melhores achados saem na primeira hora. Mais tarde é mais calmo, o que ajuda com crianças. Pechinchar faz parte.</p>`],
      ],
    },
    fontes: [["flohmarkt-riem.com", "https://www.flohmarkt-riem.com/"], ["BRK München", "https://www.brk-muenchen.de/start/angebote/flohmaerkte.html"], ["flohmarkt-daglfing.de", "https://flohmarkt-daglfing.de/"], ["hofflohmaerkte.de", "https://www.hofflohmaerkte.de/pages/hofflohmarkte-munchen"], ["auerdult.de", "https://www.auerdult.de/"]],
  },
  {
    id: "fim-de-semana", slug: { en: "this-weekend", de: "dieses-wochenende", pt: "neste-fim-de-semana" }, fimDeSemana: true, filtro: () => true,
    en: {
      nome: "This weekend", h1: "What's on in Munich this weekend",
      titulo: "Munich this weekend: markets, flea markets and events",
      descricao: "What to do in Munich this weekend: markets, flea markets and street events on Saturday and Sunday, with opening hours and maps. Updated every week.",
      intro: ["Markets, flea markets and street events on Saturday and Sunday, and a look at the two weekends after that. We check the dates every Thursday."], secoes: [],
    },
    de: {
      nome: "Dieses Wochenende", h1: "Was ist los in München am Wochenende?",
      titulo: "München am Wochenende: Märkte, Flohmärkte und Feste",
      descricao: "Was tun in München an diesem Wochenende? Märkte, Flohmärkte und Straßenfeste am Samstag und Sonntag, mit Öffnungszeiten und Karte. Jede Woche neu.",
      intro: ["Märkte, Flohmärkte und Straßenfeste am Samstag und Sonntag, dazu ein Ausblick auf die zwei Wochenenden danach. Die Termine prüfen wir jeden Donnerstag."], secoes: [],
    },
    pt: {
      nome: "Neste fim de semana", h1: "O que fazer em Munique neste fim de semana",
      titulo: "O que fazer em Munique neste fim de semana",
      descricao: "Feiras, Flohmärkte e eventos de rua em Munique neste sábado e domingo, com horários e mapa, em português. Atualizado toda semana.",
      intro: ["Feiras, Flohmärkte e eventos de rua no sábado e no domingo, e uma prévia dos dois fins de semana seguintes. Conferimos as datas toda quinta-feira."], secoes: [],
    },
  },
  {
    id: "criancas", slug: { en: "with-kids", de: "mit-kindern", pt: "com-criancas" }, filtro: (e) => e.kids, dicas: true,
    en: {
      nome: "With kids", h1: "Munich with kids: what's on",
      titulo: "Munich with kids: family-friendly events and markets",
      descricao: "Family-friendly events in Munich: markets with carousels, puppet shows and crafts, and flea markets that work with a pushchair. Updated every week.",
      intro: ["These are the events on our calendar that have something for children, such as a carousel, a puppet theatre or a craft corner. Opening hours are in each description."], semanais: "Every week", lista: "Coming up",
      secoes: [["Tips for going with children", `<p>Markets are quietest in the early afternoon on weekdays. After 5pm and at weekends the big ones in the centre get crowded, and a pushchair is hard work.</p><p>At Christmas markets ask for <em>Kinderpunsch</em>, the hot punch without alcohol.</p>`]],
    },
    de: {
      nome: "Mit Kindern", h1: "München mit Kindern: Was ist los?",
      titulo: "München mit Kindern: Märkte und Feste für Familien",
      descricao: "Veranstaltungen für Familien in München: Märkte mit Karussell, Kasperltheater und Basteln und kinderwagentaugliche Flohmärkte. Jede Woche aktualisiert.",
      intro: ["Hier stehen die Termine aus unserem Programm, bei denen es etwas für Kinder gibt, zum Beispiel Karussell, Kasperltheater oder Basteln. Die Öffnungszeiten findest du in der Beschreibung."], semanais: "Jede Woche", lista: "Die nächsten Termine",
      secoes: [["Tipps mit Kindern", `<p>Am ruhigsten ist es auf den Märkten unter der Woche am frühen Nachmittag. Nach 17 Uhr und am Wochenende wird es im Zentrum voll, und der Kinderwagen kommt kaum durch.</p><p>Frag auf Weihnachtsmärkten nach <em>Kinderpunsch</em>, der ist ohne Alkohol.</p>`]],
    },
    pt: {
      nome: "Com crianças", h1: "Munique com crianças: o que fazer",
      titulo: "Munique com crianças: feiras e eventos para a família",
      descricao: "Eventos para ir com crianças em Munique: feiras com carrossel, teatro de bonecos e oficinas, e Flohmärkte bons para carrinho. Atualizado toda semana.",
      intro: ["Aqui estão os eventos da nossa programação que têm algo para crianças, como carrossel, teatro de bonecos ou oficina. Os horários estão em cada descrição."], semanais: "Toda semana", lista: "Próximas datas",
      secoes: [["Dicas para ir com crianças", `<p>As feiras são mais tranquilas no começo da tarde, em dias de semana. Depois das 17h e no fim de semana as grandes do centro enchem, e o carrinho quase não passa.</p><p>Nas feiras de Natal, peça <em>Kinderpunsch</em>, o ponche quente sem álcool.</p>`]],
    },
  },
  {
    id: "gratis", slug: { en: "free", de: "kostenlos", pt: "gratis" }, filtro: (e, d) => e.free || (d && d.entrada === "Gratuita"),
    en: {
      nome: "Free", h1: "Free things to do in Munich",
      titulo: "Free events in Munich: markets, festivals and flea markets",
      descricao: "Free events in Munich: markets, street festivals, carnival and flea markets with no entry fee, with dates and opening hours. Updated every week.",
      intro: ["You can walk into every event on this list without paying. Food, drinks and rides cost extra, and Glühwein mugs usually carry a deposit."], semanais: "Every week", lista: "Coming up", secoes: [["Good to know", `<p>We only list an event as free when the organiser or the city says so. If an event is missing here, it may still be free: check its official website.</p>`]],
    },
    de: {
      nome: "Kostenlos", h1: "Kostenlos in München: Was ist los?",
      titulo: "Kostenlos in München: Märkte, Feste und Flohmärkte",
      descricao: "Kostenlose Veranstaltungen in München: Märkte, Straßenfeste, Fasching und Flohmärkte mit freiem Eintritt, Terminen und Öffnungszeiten.",
      intro: ["Bei allen Terminen auf dieser Liste ist der Eintritt frei. Essen, Getränke und Fahrgeschäfte kosten extra, auf Glühweintassen gibt es meist Pfand."], semanais: "Jede Woche", lista: "Die nächsten Termine", secoes: [["Gut zu wissen", `<p>Als kostenlos führen wir einen Termin nur, wenn der Veranstalter oder die Stadt es so angibt. Fehlt einer hier, kann er trotzdem kostenlos sein: Schau auf der offiziellen Website nach.</p>`]],
    },
    pt: {
      nome: "Grátis", h1: "O que fazer de graça em Munique",
      titulo: "De graça em Munique: feiras, festas e Flohmärkte",
      descricao: "Eventos gratuitos em Munique: feiras, festas de rua, Carnaval e Flohmärkte sem pagar entrada, com datas e horários, em português.",
      intro: ["Em todos os eventos desta lista a entrada é gratuita. Comida, bebida e brinquedos são pagos, e a caneca de Glühwein costuma ter caução."], semanais: "Toda semana", lista: "Próximas datas", secoes: [["Bom saber", `<p>Só marcamos um evento como gratuito quando o organizador ou a cidade diz isso. Se um evento não está aqui, ele ainda pode ser de graça: confira no site oficial.</p>`]],
    },
  },
];

const UI = {
  en: { guias: "Guides", mais: "More guides", fontes: "Sources", conferido: (d) => `Dates in the text checked on ${d}. The lists are updated every week.`, lista: (d) => `List updated on ${d}.`, vazio: "Nothing on the calendar right now. New dates come in every Thursday.", so: ["Sunday only", "Saturday only"], fds: (a, b) => `${a} and ${b}` },
  de: { guias: "Themen", mais: "Mehr Themen", fontes: "Quellen", conferido: (d) => `Termine im Text geprüft am ${d}. Die Listen aktualisieren wir jede Woche.`, lista: (d) => `Liste aktualisiert am ${d}.`, vazio: "Gerade steht nichts im Programm. Jeden Donnerstag kommen neue Termine dazu.", so: ["nur Sonntag", "nur Samstag"], fds: (a, b) => `${a} und ${b}` },
  pt: { guias: "Guias", mais: "Mais guias", fontes: "Fontes", conferido: (d) => `Datas do texto conferidas em ${d}. As listas são atualizadas toda semana.`, lista: (d) => `Lista atualizada em ${d}.`, vazio: "Nada na programação por enquanto. Toda quinta entram datas novas.", so: ["só domingo", "só sábado"], fds: (a, b) => `${a} e ${b}` },
};

const endereco = (g, l) => `${IDIOMAS[l].inicio}${g.slug[l]}/`;
export const guiasURLs = () => GUIAS.map((g) => Object.fromEntries(ORDEM.map((l) => [l, endereco(g, l)])));
/* Links para os guias, usados na página inicial, nas de evento e entre os próprios guias */
export const linksGuias = (l, menos) => GUIAS.filter((g) => g.id !== menos).map((g) => `<a href="${endereco(g, l)}">${g[l].nome}</a>`).join("\n      ");
export const tituloGuias = (l) => UI[l].guias;

export function gerarGuias({ RAIZ, SITE, UPDATED, eventos, detalhes, caminho, esc, ICONE, ESTILO, SCRIPT, newsletter, horarios }) {
  const dia = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const hoje = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
  const dow = new Date(hoje + "T12:00:00Z").getUTCDay();
  const sabado = dia(hoje, dow === 0 ? -1 : 6 - dow);

  // Acontece nesse dia? Com horário por dia em detalhes.json, vale o horário; sem ele, só o período
  const abre = (e, iso) => {
    const d = detalhes[e.id] || {}, h = horarios(d.horarios, d.semFeira, IDIOMAS.pt);
    if (e.semanal ? d.calendarioAte && iso > d.calendarioAte : iso < e.s || iso > e.e) return false;
    if (iso in h.excecoes) return !!h.excecoes[iso];
    return h.semana ? !!h.semana[new Date(iso + "T12:00:00Z").getUTCDay()] : !e.semanal;
  };

  const item = (e, l, { texto = true, nota = "", dicas = false, ate } = {}) => {
    const T = IDIOMAS[l], d = detalhesEm(detalhes[e.id], l).d;
    const quando = e.semanal ? d.quando || tr(e, "when", l) : e.s === e.e ? T.curto(e.s) : T.ate(T.curto(e.s), T.curto(e.e));
    const dica = dicas && d.criancas && d.criancas[0];
    return `    <li${ate || e.e ? ` data-ate="${ate || e.e}"` : ""}>
      <h3><a href="${caminho(e.id, l)}">${esc(tr(e, "t", l))}</a></h3>
      <p class="guia-quando">${esc(quando)}${nota ? `, ${nota}` : ""} · ${esc(d.local || tr(e, "place", l))}</p>${texto ? `
      <p>${esc(tr(e, "d", l))}</p>` : ""}${dica ? `
      <p>${dica}</p>` : ""}
    </li>`;
  };
  const bloco = (titulo, itens) => itens.length ? `
  <section data-grupo>
  <h2>${titulo}</h2>
  <ul class="guia">
${itens.join("\n")}
  </ul>
  </section>` : "";

  const ordem = (a, b) => a.s.localeCompare(b.s) || a.e.localeCompare(b.e);
  for (const g of GUIAS) for (const l of ORDEM) {
    const T = IDIOMAS[l], G = g[l], U = UI[l];
    const meus = eventos.filter((e) => g.filtro(e, detalhes[e.id]));
    const datas = meus.filter((e) => !e.semanal && e.e >= hoje);
    const semanais = meus.filter((e) => e.semanal);
    let listas = "", naLista = [];
    if (g.fimDeSemana) {
      for (let i = 0; i < 3; i++) {
        const s = dia(sabado, 7 * i), d = dia(s, 1);
        const abertos = meus.map((e) => [e, abre(e, s), abre(e, d)]).filter((x) => x[1] || x[2])
          // primeiro o que só acontece agora, depois as feiras longas e as de toda semana
          .sort((x, y) => !!x[0].semanal - !!y[0].semanal || (x[0].e || "").localeCompare(y[0].e || ""));
        if (!i) naLista = abertos.map((x) => x[0]);
        listas += bloco(U.fds(T.porExtenso(s).replace(/^(\d+)(.*)$/, s.slice(5, 7) === d.slice(5, 7) ? (l === "de" ? "$1." : "$1") : "$1$2"), T.porExtenso(d)),
          abertos.map(([e, a, b]) => item(e, l, { texto: !i, ate: d, nota: a && b ? "" : e.semanal || e.s !== e.e ? U.so[a ? 1 : 0] : "" })));
      }
    } else {
      const itens = datas.sort(ordem).map((e) => item(e, l, { dicas: g.dicas }));
      const sem = semanais.map((e) => item(e, l, { dicas: g.dicas }));
      naLista = [...semanais, ...datas];
      listas = g.id === "flohmaerkte" ? bloco(G.semanais, sem) + bloco(G.lista, itens) : bloco(G.lista, itens) + bloco(G.semanais, sem);
    }
    const urls = Object.fromEntries(ORDEM.map((x) => [x, SITE + endereco(g, x)]));
    const data = (iso) => T.comAno(T.porExtenso(iso), iso.slice(0, 4));
    const linguas = ORDEM.map((x) => `<a href="${endereco(g, x)}" data-lang="${x}" hreflang="${IDIOMAS[x].html}" lang="${IDIOMAS[x].html}"${x === l ? ' aria-current="true"' : ""}>${IDIOMAS[x].nome}</a>`).join("\n    ");
    const ld = { "@context": "https://schema.org", "@graph": [
      { "@type": "CollectionPage", name: G.h1, url: urls[l], inLanguage: T.html, description: G.descricao, dateModified: UPDATED,
        mainEntity: { "@type": "ItemList", itemListElement: naLista.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: tr(e, "t", l), url: SITE + caminho(e.id, l) })) } },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Munich Calendar", item: SITE + T.inicio }, { "@type": "ListItem", position: 2, name: G.nome, item: urls[l] }] },
    ] };
    const html = `<!doctype html>
<html lang="${T.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(G.titulo)}</title>
<meta name="description" content="${esc(G.descricao)}">
<link rel="canonical" href="${urls[l]}">
${hreflang(urls)}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="${T.og}">
<meta property="og:site_name" content="Munich Calendar">
<meta property="og:title" content="${esc(G.h1)}">
<meta property="og:description" content="${esc(G.descricao)}">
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
  <p class="trilha"><a href="${T.inicio}">Munich Calendar</a> › ${esc(G.nome)}</p>

  <h1>${esc(G.h1)}</h1>
${G.intro.map((p) => `  <p>${p}</p>`).join("\n")}
${listas}
  <p id="guia-vazio"${listas ? " hidden" : ""}>${U.vazio}</p>
${newsletter(T)}${G.secoes.map(([t, c]) => `
  <h2>${t}</h2>
  <div class="guia-texto">${c}</div>`).join("")}
  <p class="nota">${g.conferido ? U.conferido(data(g.conferido)) : U.lista(data(UPDATED))}${g.fontes ? ` ${U.fontes}: ${g.fontes.map(([n, u]) => link(u, n)).join(", ")}.` : ""}</p>

  <h2>${U.mais}</h2>
  <nav class="guias-links" aria-label="${U.mais}">
      ${linksGuias(l, g.id)}
  </nav>
</main>

<footer class="foot">
  <div class="foot-in">
    <p>${T.rodape(T.siteOficial)}</p>
    <p><a href="${T.inicio}">${T.verTudo}</a></p>
  </div>
</footer>

<script type="application/ld+json">
${JSON.stringify(ld).replace(/</g, "\\u003c")}
</script>
<script src="${SCRIPT}"></script>
</body>
</html>
`;
    const destino = path.join(RAIZ, endereco(g, l));
    fs.mkdirSync(destino, { recursive: true });
    fs.writeFileSync(path.join(destino, "index.html"), html);
  }
  return GUIAS.length * ORDEM.length;
}
