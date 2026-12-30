# Spersonalizowane lekcje od modelu (Gemini Helium)

## Decisions
- Model zwraca całą lekcję w formacie `Lesson`: obecny silnik ćwiczeń zostaje.
- Temat i gramatyka idą według planu kursu, model wypełnia lekcję treścią. Na razie; do ponownej oceny w przyszłości.
- Gotowe zostaje 8 lekcji (moduły 1 i 2), od modułu 3 generuje model. Obecny moduł 3 to wersja zapasowa, ukończone w nim lekcje i słówka zostają.
- Lekcję utrwalającą wstawia kod według progu (start: ponad 30% słówek z ostatnich 2 lekcji z błędem), z najwyżej 2-3 nowymi słówkami.
- Zbieramy poziom słówek (SRS), historię błędów (co, typ ćwiczenia, wpisana odpowiedź, data). Scenek nie ma: zakładka „Rozmowa” wyleciała w całości (2026-12-30).
- Model dostaje podsumowanie, nie surową historię: znane słówka, ok. 15 najsłabszych, ok. 10 typowych błędów.
- Jakość: walidacja w kodzie, drugie zapytanie sprawdzające włoski i przycisk „zgłoś błąd”, który usuwa słówko z powtórek.
- Lekcje generuje Helium (`gemini-helium`), nie Hydrogen: następca w tej samej cenie, też w darmowym planie.
- Lekcja powstaje z wyprzedzeniem: generowanie rusza, gdy w ostatniej części bieżącej lekcji zaczyna się gramatyka (zamiast po stuknięciu „Następna lekcja”).
- Kto dojdzie do następnej lekcji za wcześnie, widzi „Twoja lekcja jeszcze się tworzy ;)” i propozycję powtórek. Bez szybszego modelu awaryjnego. Ekran się wtedy nie wygasza.
- Każdy krok (słówka z gramatyką, sprawdzenie, zdania z dialogiem, sprawdzenie) zapisuje się osobno i wznawia po powrocie do apki. Nie liczymy na działanie w tle na żadnym telefonie.
- Wygenerowane lekcje zapisują się na stałe na telefonie, a ich słówka wchodzą do SRS.
- Bez backendu, z eksportem i importem postępu do pliku.
- Zapis w localStorage plus plik eksportu, bez SQLite: ta sama trwałość, mniej zależności.
- Dwa etapy, oba z wyprzedzeniem: (1) słówka i gramatyka; (2) zaraz potem zdania i dialog, w razie czego kończone w trakcie nauki słówek. Dawny limit 45 s na etap 1 już nie obowiązuje.
- Gdy generowanie się nie uda: w module 3 gotowa lekcja zapasowa, dalej „Spróbuj ponownie” albo powtórki.
- Najwyżej jedna lekcja utrwalająca z rzędu, potem kurs idzie dalej.
- Apka ma być wymagająca i stale wprowadzać nowe rzeczy: gramatyka tłumaczona naprawdę, nie gotowe zwroty do wykucia jak w Duolingo (2026-12-30).
- Bez zaszytych na sztywno lekcji powtórzeniowych: od powtórek jest SRS i lekcja utrwalająca (2026-12-30).

## Open
- Dzienny limit darmowego planu dla Helium: niezmierzony, wyjdzie przy używaniu

## Facts relied on
- `docs/PLAN.md` powstał z agentem, bez specjalisty od nauki języków: kolejność tematów można zmieniać.
- Gotowe są 3 moduły po 4 lekcje, ok. 3,4 KB na lekcję (`src/content/unit01.ts` do `unit03.ts`).
- Postęp jest w localStorage (`src/lib/store.ts`), eksport i import do pliku w `src/lib/backup.ts`.
- Telefon woła API Google bezpośrednio, klucz jest w localStorage (`src/lib/ai.ts`).
- `itemsById` zna tylko słówka z repo (`src/content/index.ts`).
- Błędy z układania zdań nie trafiają do wyników sesji, ale są w historii błędów (`src/lib/history.ts`).
- Pomiar 2026-12-30, etap 1 na kluczu Karola: Hydrogen zdążył w 60 s w 1 z 5 prób (35 s), Helium przy `low` generował 50 i 53 s, sprawdzenie w jedynej ukończonej próbie 6 s.
- Pomiar 2026-12-30, etap 2 na Helium: generowanie 7 s (`low`) i 17 s (`high`), 2 z 4 prób odrzucone błędem 503. Sprawdzenie przy `low` trwało 2-5 s i złapało 4 z 4 celowo wstawionych błędów.
- Helium często zwraca 503 (przeciążenie), a kilka zapytań naraz daje 429, które ustąpiło po około minucie. Zapytania muszą iść pojedynczo i z ponawianiem.
- Darmowy limit Neon i Carbon wynosi 0 (błąd 429).
- iPhone zamraża PWA krótko po wyjściu z niej, Android zwykle później (wiedza ogólna, niesprawdzone na telefonach).

## Out of scope
- Model sam wybierający temat i gramatykę (może później)
- Backend i synchronizacja między telefonami (może później)
