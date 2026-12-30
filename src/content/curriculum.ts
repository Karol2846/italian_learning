export interface LessonPlan {
  id: string
  title: string
  goal: string
  /** What the grammar card must cover. */
  grammar: string
}

export interface UnitPlan {
  id: string
  title: string
  description: string
  lessons: LessonPlan[]
}

/**
 * Topics of the generated lessons; the model fills in words, sentences and dialogue.
 * Order matters: a lesson may only use grammar from units 1-2 and earlier lessons.
 */
export const curriculum: UnitPlan[] = [
  {
    // Same slots as the hand-written unit03.ts, which is the fallback.
    id: 'u3',
    title: 'Ludzie',
    description: 'Rodzina, przyjaciele, wygląd, wiek i praca — opowiesz o sobie i o bliskich.',
    lessons: [
      {
        id: 'u3l1',
        title: 'Rodzina',
        goal: 'Powiesz, kogo masz w rodzinie.',
        grammar: 'Czasownik avere w liczbie pojedynczej: ho, hai, ha. Nieme „h”, pytanie samą intonacją, wymowa „gli” (famiglia, figlio).',
      },
      {
        id: 'u3l2',
        title: 'Kto to jest?',
        goal: 'Przedstawisz bliskich: to mój brat, to moja przyjaciółka.',
        grammar: 'Zaimki mio/mia, tuo/tua, suo/sua: zgodne z osobą lub rzeczą posiadaną. Z rodzajnikiem (il mio amico), ale bez niego przy rodzinie w liczbie pojedynczej (mio padre). Questo è… / questa è…',
      },
      {
        id: 'u3l3',
        title: 'Jaki on jest?',
        goal: 'Opiszesz, jak ktoś wygląda i jaki jest.',
        grammar: 'Przymiotniki na -o (alto, alta, alti, alte) i na -e (gentile, gentili). Miejsce po rzeczowniku, nieodmienne „molto” przed przymiotnikiem. Essere: loro sono (sono alti), ta sama forma co io sono.',
      },
      {
        id: 'u3l4',
        title: 'Wiek i praca',
        goal: 'Powiesz, ile masz lat i czym się zajmujesz.',
        grammar: 'Wiek z avere (ho trenta anni), liczby 21–59 (ventuno, ventotto, trentadue), zawód bez rodzajnika (sono medico). Wymowa „gn” (insegnante).',
      },
    ],
  },
  {
    id: 'u4',
    title: 'W mieście',
    description: 'Miejsca w mieście i pytanie o drogę — trafisz tam, gdzie chcesz.',
    lessons: [
      {
        id: 'u4l1',
        title: 'Co jest w okolicy?',
        goal: 'Zapytasz, czy w pobliżu jest bar, bankomat albo apteka.',
        grammar: "C'è + liczba pojedyncza (c'è un bar), ci sono + liczba mnoga (ci sono due bar), przeczenie non c'è / non ci sono. Krótko: uno przed z- i s+spółgłoska (uno stadio), un' przed samogłoską w rodzaju żeńskim (un'edicola).",
      },
      {
        id: 'u4l2',
        title: 'Gdzie to jest?',
        goal: 'Zapytasz, gdzie coś jest, i zrozumiesz: w prawo, w lewo, prosto.',
        grammar: "Dov'è + rodzajnik określony (dov'è la stazione?) a c'è + nieokreślony (c'è una farmacia?). Odpowiedź: è qui, è lì, è a destra, è a sinistra.",
      },
      {
        id: 'u4l3',
        title: 'Obok, naprzeciwko, blisko',
        goal: 'Opiszesz, obok czego i jak blisko coś się znajduje.',
        grammar: "Przyimek a + rodzajnik: al, allo, alla, all'. Używany po vicino a, accanto a, davanti a, di fronte a (vicino alla stazione, accanto al bar).",
      },
      {
        id: 'u4l4',
        title: 'Którędy idziesz?',
        goal: 'Zapytasz o drogę i powiesz, którędy idziesz.',
        grammar: 'Czasowniki na -are w liczbie pojedynczej: -o, -i, -a (arrivo, arrivi, arriva; giro, giri, gira), Lei ma formę lui/lei. Cercare: cerchi, z „h” dla zachowania wymowy. Pytanie: come arrivo alla stazione? Liczebniki porządkowe primo/a, secondo/a, terzo/a (la prima a destra).',
      },
      {
        id: 'u4l5',
        title: 'Skręć w lewo!',
        goal: 'Zrozumiesz wskazówki i sam wytłumaczysz drogę.',
        grammar: 'Tryb rozkazujący czasowników na -are: tu → -a (gira, attraversa, continua), Lei → -i (giri, attraversi, continui), czyli końcówki odwrotnie niż w czasie teraźniejszym. Stąd znane scusa / scusi. Zakaz: tu → non + bezokolicznik (non girare), Lei → non giri. Nieregularne od andare: vai / vada dritto (cała odmiana andare w module 8). Bez -ere i -ire.',
      },
    ],
  },
  {
    id: 'u5',
    title: 'Restauracja',
    description: 'Menu, zamawianie i upodobania — zjesz to, na co masz ochotę.',
    lessons: [
      {
        id: 'u5l1',
        title: 'Czytamy menu',
        goal: 'Zrozumiesz najważniejsze działy i dania w menu.',
        grammar: 'Rodzajniki określone w liczbie mnogiej: il → i (i primi, i dolci), la → le (le verdure, le patate). Bez gli, będzie w następnej lekcji.',
      },
      {
        id: 'u5l2',
        title: 'Przystawki i makarony',
        goal: 'Nazwiesz przystawki, makarony i dodatki.',
        grammar: "Rodzajnik gli: liczba mnoga od lo i męskiego l' (gli gnocchi, gli spaghetti, gli antipasti). Żeńskie l' → le (l'oliva, le olive).",
      },
      {
        id: 'u5l3',
        title: 'Lubię to!',
        goal: 'Powiesz, co lubisz, a czego nie, i zapytasz o to innych.',
        grammar: 'Mi piace + liczba pojedyncza (mi piace il pesce), mi piacciono + liczba mnoga (mi piacciono le olive). Przeczenie non mi piace, pytania ti piace? i grzecznie Le piace?',
      },
      {
        id: 'u5l4',
        title: 'Co jesz?',
        goal: 'Powiesz, co zwykle jecie, i zapytasz o to innych.',
        grammar: 'Cała odmiana czasowników na -are, nowa jest liczba mnoga: -iamo, -ate, -ano (mangiamo, mangiate, mangiano; ordiniamo, ordinate, ordinano). Akcent w loro jak w io: mangio, mangiano. Pisownia: mangi i mangiamo z jednym „i”, cerchiamo i paghiamo z „h”.',
      },
      {
        id: 'u5l5',
        title: 'Stolik dla dwojga',
        goal: 'Poprosisz o stolik i zamówisz cały obiad.',
        grammar: 'Essere i avere w liczbie mnogiej: siamo, siete, sono; abbiamo, avete, hanno. Siamo in due, abbiamo una prenotazione, avete un tavolo? Uwaga na sono: „jestem” albo „oni są”.',
      },
    ],
  },
  {
    id: 'u6',
    title: 'Zakupy',
    description: 'Ceny, targ i ubrania — kupisz to, czego szukasz.',
    lessons: [
      {
        id: 'u6l1',
        title: 'Większe ceny',
        goal: 'Zrozumiesz i podasz cenę do tysiąca euro.',
        grammar: 'Liczby 60–1000: sessanta, settanta, ottanta, novanta, cento, duecento, mille. Cento bez „uno” i bez zmian w liczbie mnogiej. Cena z centami: tre euro e cinquanta.',
      },
      {
        id: 'u6l2',
        title: 'Na targu',
        goal: 'Kupisz owoce i warzywa na wagę.',
        grammar: 'Quanto zgodne z rzeczownikiem: quanto pane, quanta frutta, quanti pomodori, quante mele. Ilość z di: un chilo di mele, un etto di prosciutto.',
      },
      {
        id: 'u6l3',
        title: 'Ubrania',
        goal: 'Zapytasz o cenę konkretnych ubrań.',
        grammar: 'Questo, questa, questi, queste przed rzeczownikiem (questa maglia, queste scarpe). Przy liczbie mnogiej czasownik też w mnogiej: costano, sono (quanto costano queste scarpe?).',
      },
      {
        id: 'u6l4',
        title: 'Ten czy tamten?',
        goal: 'Wybierzesz między dwiema rzeczami i wskażesz tę właściwą.',
        grammar: "Quello przed rzeczownikiem zmienia się jak rodzajnik określony: il → quel (quel vestito), lo → quello (quello zaino), l' → quell' (quell'abito), la → quella, i → quei (quei pantaloni), gli → quegli (quegli stivali), le → quelle. Bez rzeczownika tylko quello, quella, quelli, quelle (vorrei quello rosso).",
      },
      {
        id: 'u6l5',
        title: 'W przymierzalni',
        goal: 'Zapytasz o rozmiar i kolor, przymierzysz i zdecydujesz, czy bierzesz.',
        grammar: "Zaimki dopełnienia lo, la, li, le „go, ją, je, ich”: rodzaj i liczba jak zastępowany rzeczownik (il vestito → lo provo, le scarpe → le compro). Stoją przed czasownikiem, non przed zaimkiem: non lo compro. Przed samogłoską lo i la → l' (l'ordino). Przy kupowaniu: lo prendo (prendere, końcówka -o jak w -are).",
      },
    ],
  },
  {
    id: 'u7',
    title: 'Czas i dzień',
    description: 'Godziny, dni tygodnia i codzienne zwyczaje — opowiesz, jak wygląda Twój dzień.',
    lessons: [
      {
        id: 'u7l1',
        title: 'Która godzina?',
        goal: 'Zapytasz o godzinę i powiesz, o której coś jest.',
        grammar: "Godzina: sono le tre, ale è l'una; e mezza, e un quarto, meno un quarto. O której: a che ora? alle tre, all'una.",
      },
      {
        id: 'u7l2',
        title: 'Co robisz w ciągu dnia?',
        goal: 'Powiesz, kiedy pracujesz, czytasz i śpisz.',
        grammar: 'Czasowniki na -ere i -ire, formy io, tu, lui/lei: te same końcówki -o, -i, -e (leggo, leggi, legge; dormo, dormi, dorme). Noi jak zawsze -iamo. Bez typu -isc- (finire).',
      },
      {
        id: 'u7l3',
        title: 'Otwarte czy zamknięte?',
        goal: 'Zapytasz, o której otwierają i zamykają.',
        grammar: 'Formy voi i loro: -ere → -ete, -ono (chiudete, chiudono); -ire → -ite, -ono (aprite, aprono). Porównanie z -are: -ate, -ano. Przedział: dalle nove alle cinque.',
      },
      {
        id: 'u7l4',
        title: 'Poranek',
        goal: 'Opowiesz, o której wstajesz i co robisz rano.',
        grammar: 'Czasowniki zwrotne w liczbie pojedynczej: mi alzo, ti alzi, si alza (tak jak mi chiamo). Zaimek stoi przed czasownikiem, non przed zaimkiem: non mi alzo.',
      },
      {
        id: 'u7l5',
        title: 'Mój tydzień',
        goal: 'Opowiesz, co Ty i inni robicie w poszczególne dni tygodnia.',
        grammar: 'Dni tygodnia: lunedì (w ten poniedziałek) a il lunedì (w każdy poniedziałek); wszystkie męskie oprócz la domenica. Przedział: dal lunedì al venerdì. Czasowniki zwrotne w liczbie mnogiej: ci alziamo, vi alzate, si alzano.',
      },
    ],
  },
  {
    id: 'u8',
    title: 'Podróż',
    description: 'Pociąg, bilety i lotnisko — dojedziesz na miejsce bez stresu.',
    lessons: [
      {
        id: 'u8l1',
        title: 'Dokąd jedziesz?',
        goal: 'Powiesz, dokąd jedziesz, i zapytasz o to innych.',
        grammar: 'Czasownik nieregularny andare: vado, vai, va, andiamo, andate, vanno. Przed nazwą miasta przyimek a: vado a Roma.',
      },
      {
        id: 'u8l2',
        title: 'Pociągiem czy pieszo?',
        goal: 'Powiesz, czym i do jakiego kraju jedziesz.',
        grammar: 'In czy a: in + kraj i środek transportu (in Italia, in treno), a + miasto (a Milano), utarte zwroty a piedi, a casa, in centro.',
      },
      {
        id: 'u8l3',
        title: 'Skąd przyjeżdżasz?',
        goal: 'Powiesz, skąd przyjeżdżasz, i zapytasz, czy ktoś idzie z Tobą.',
        grammar: "Czasownik nieregularny venire: vengo, vieni, viene, veniamo, venite, vengono. Przyimek da „z, od”: vengo da Cracovia; z rodzajnikiem dal, dalla, dall' (vengo dalla Polonia).",
      },
      {
        id: 'u8l4',
        title: 'Bilet, proszę',
        goal: 'Kupisz bilet i zapytasz o peron oraz godzinę odjazdu.',
        grammar: 'Przyimki przy partire i arrivare: da „z” (parte da Roma, parte dal binario tre), per „do, w kierunku” (un biglietto per Napoli), a przy przyjeździe (arriva a Napoli alle due).',
      },
      {
        id: 'u8l5',
        title: 'Na lotnisku',
        goal: 'Poradzisz sobie na lotnisku: odprawa, bramka, opóźnienie.',
        grammar: 'Tryb rozkazujący czasowników na -ere i -ire: tu → -i (prendi, apri), Lei → -a (prenda, apra, metta la valigia qui), czyli odwrotnie niż w -are (gira / giri). Zakaz: non aprire (tu), non apra (Lei). Zaimek: przed formą Lei (mi mostri il passaporto), doklejony do formy tu (mostrami). Nieregularne: venga, vada.',
      },
    ],
  },
  {
    id: 'u9',
    title: 'Nocleg',
    description: 'Hotel, mieszkanie i drobne awarie — zameldujesz się i załatwisz, co trzeba.',
    lessons: [
      {
        id: 'u9l1',
        title: 'Co jest w pokoju?',
        goal: 'Opiszesz pokój i powiesz, gdzie co leży.',
        grammar: "In i su + rodzajnik, według wzoru al, alla: nel, nello, nella, nell', nei, negli, nelle (nella camera, negli armadi) oraz sul, sullo, sulla, sull', sui, sugli, sulle (sul letto).",
      },
      {
        id: 'u9l2',
        title: 'Czy mogę…?',
        goal: 'Zameldujesz się w hotelu i zapytasz, co wolno.',
        grammar: 'Potere + bezokolicznik: posso, puoi, può, possiamo, potete, possono (posso lasciare la valigia?). Grzeczna prośba: può…?',
      },
      {
        id: 'u9l3',
        title: 'Czego chcesz?',
        goal: 'Powiesz, jaki pokój chcesz i na jak długo.',
        grammar: 'Volere + rzeczownik albo bezokolicznik: voglio, vuoi, vuole, vogliamo, volete, vogliono. Voglio brzmi stanowczo, w prośbach zostaje vorrei. Zaimek lo/la/li/le przy bezokoliczniku ma dwa miejsca: la voglio vedere = voglio vederla (bez końcowego -e).',
      },
      {
        id: 'u9l4',
        title: 'Zasady w mieszkaniu',
        goal: 'Zrozumiesz zasady pobytu i zapytasz, co trzeba zrobić.',
        grammar: 'Dovere + bezokolicznik: devo, devi, deve, dobbiamo, dovete, devono (devo pagare adesso?). Non devi znaczy „nie wolno ci” albo „nie musisz”, zależnie od sytuacji.',
      },
      {
        id: 'u9l5',
        title: 'Coś nie działa',
        goal: 'Zgłosisz awarię i poprosisz o pomoc.',
        grammar: "Di + rodzajnik, według tego samego wzoru: del, dello, della, dell', dei, degli, delle (la chiave della camera). Te same formy znaczą „trochę, kilka”: vorrei degli asciugamani, c'è dell'acqua per terra. Awaria: non funziona / non funzionano.",
      },
    ],
  },
  {
    id: 'u10',
    title: 'Small talk',
    description: 'Pogoda, hobby i weekend — podtrzymasz luźną rozmowę.',
    lessons: [
      {
        id: 'u10l1',
        title: 'Jaka jest pogoda?',
        goal: 'Zapytasz o pogodę i powiesz, jaka jest.',
        grammar: "Pogoda bez osoby: fa caldo, fa freddo, c'è il sole, c'è vento, piove, nevica. Pytanie: che tempo fa? O sobie z avere: ho caldo, ho freddo.",
      },
      {
        id: 'u10l2',
        title: 'Co robisz w wolnym czasie?',
        goal: 'Opowiesz o swoim hobby i zapytasz o cudze.',
        grammar: 'Czasownik nieregularny fare: faccio, fai, fa, facciamo, fate, fanno. Zwroty: fare sport, fare una passeggiata, fare foto.',
      },
      {
        id: 'u10l3',
        title: 'Często czy nigdy?',
        goal: 'Powiesz, jak często coś robisz.',
        grammar: 'Przysłówki częstotliwości: sempre, spesso, a volte, mai. Zwykle po czasowniku (vado spesso al cinema), „nigdy” to non + czasownik + mai (non vado mai al cinema).',
      },
      {
        id: 'u10l4',
        title: 'Co wolisz?',
        goal: 'Powiesz, co wolisz, i uzasadnisz wybór.',
        grammar: 'Czasowniki na -ire z wstawką -isc-: preferisco, preferisci, preferisce, preferiamo, preferite, preferiscono; tak samo finire i znane capisco. Uzasadnienie: perché.',
      },
      {
        id: 'u10l5',
        title: 'Co teraz robisz?',
        goal: 'Powiesz, co właśnie robisz, i zaproponujesz wspólny weekend.',
        grammar: 'Stare w całości: sto, stai, sta, stiamo, state, stanno. Stare + gerundio o tym, co dzieje się teraz: -are → -ando, -ere i -ire → -endo (sto parlando, sto leggendo, sto dormendo), nieregularne facendo, bevendo. Nie o planach: o nich mówi czas teraźniejszy (sabato andiamo al mare).',
      },
    ],
  },
  {
    id: 'u11',
    title: 'Co się wydarzyło',
    description: 'Wczoraj, ostatni weekend i wakacje — opowiesz, co się działo.',
    lessons: [
      {
        id: 'u11l1',
        title: 'Wczoraj',
        goal: 'Opowiesz w kilku zdaniach o wczorajszym dniu.',
        grammar: 'Passato prossimo z avere: ho, hai, ha, abbiamo, avete, hanno + imiesłów. Tylko czasowniki na -are → -ato (ho mangiato, ho lavorato).',
      },
      {
        id: 'u11l2',
        title: 'Jak minęła noc?',
        goal: 'Opowiesz, jak minęła noc i dzień.',
        grammar: 'Imiesłowy regularne z avere: -ere → -uto (ho avuto, ho ricevuto), -ire → -ito (ho dormito, ho finito). Przeczenie: non ho dormito.',
      },
      {
        id: 'u11l3',
        title: 'Wrażenia z podróży',
        goal: 'Opowiesz o miejscach, jedzeniu i zdjęciach z podróży.',
        grammar: 'Najczęstsze imiesłowy nieregularne z avere, do zapamiętania: fatto, visto, preso, bevuto, letto, detto (ho visto il mare, ho fatto una foto).',
      },
      {
        id: 'u11l4',
        title: 'Tam i z powrotem',
        goal: 'Opowiesz o swoim wyjeździe: dokąd, kiedy i o której powrót.',
        grammar: 'Passato prossimo z essere, liczba pojedyncza: ruch i pobyt (andare, arrivare, tornare, venire, essere). Imiesłów zgodny z osobą: sono andato / sono andata. Nieregularne: venuto, stato.',
      },
      {
        id: 'u11l5',
        title: 'Moje wakacje',
        goal: 'Opowiesz o wakacjach od wyjazdu do powrotu.',
        grammar: 'Essere w liczbie mnogiej: siamo, siete, sono + imiesłów na -i albo -e (siamo andati, sono arrivate; grupa mieszana na -i). Kiedy essere: ruch z miejsca na miejsce, pobyt i czasowniki zwrotne (mi sono alzato). Kiedy avere: gdy czynność ma dopełnienie (abbiamo mangiato la pizza).',
      },
    ],
  },
  {
    id: 'u12',
    title: 'Plany i kłopoty',
    description: 'Zdrowie, apteka i umawianie się — poradzisz sobie, gdy coś się dzieje.',
    lessons: [
      {
        id: 'u12l1',
        title: 'Co Cię boli?',
        goal: 'Powiesz, co boli Ciebie i innych, i zapytasz o to samo.',
        grammar: 'Mi fa male la testa, mi fanno male i piedi, według wzoru mi piace / mi piacciono. Wszystkie zaimki „komu?”: mi, ti, gli (jemu), le (jej), Le (Panu/Pani), ci, vi, gli (im): gli fa male la schiena, le piace il mare. Różnica: lo/la „kogo, co?” (la chiamo), gli/le „komu?” (le telefono). Zwroty ho mal di testa, ho la febbre.',
      },
      {
        id: 'u12l2',
        title: 'Zaraz wychodzę',
        goal: 'Powiesz, że coś zaraz się stanie.',
        grammar: 'Stare per + bezokolicznik „zaraz, właśnie mam”: sto per uscire, il treno sta per partire. Kontrast ze stare + gerundio: sto per mangiare (zaraz zacznę) a sto mangiando (już jem).',
      },
      {
        id: 'u12l3',
        title: 'Co będziesz robić?',
        goal: 'Opowiesz o planach na przyszłość.',
        grammar: 'Czas przyszły, czasowniki regularne: -ò, -ai, -à, -emo, -ete, -anno (prenderò, partirò). W -are „a” zmienia się w „e”: parlare → parlerò.',
      },
      {
        id: 'u12l4',
        title: 'Będzie dobrze',
        goal: 'Powiesz, gdzie będziesz i co zrobisz.',
        grammar: 'Czas przyszły, nieregularne tematy ze znanymi końcówkami: essere → sarò, avere → avrò, andare → andrò, fare → farò, venire → verrò.',
      },
      {
        id: 'u12l5',
        title: 'Apteka i wizyta',
        goal: 'Kupisz lek w aptece, zrozumiesz dawkowanie i umówisz się na godzinę.',
        grammar: 'Tryb rozkazujący z zaimkami lo, la, li, le: przed formą Lei (lo prenda dopo i pasti, non la prenda la sera), doklejony do formy tu (prendilo, prendila). Umawianie się formą „my” czasowników zwrotnych, „się” = „ze sobą”: ci vediamo alle otto, ci sentiamo domani.',
      },
    ],
  },
]
