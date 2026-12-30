# Italiano

Własna apka (PWA) do nauki włoskiego od zera. Plan i program kursu: [docs/PLAN.md](docs/PLAN.md).

```bash
npm install
npm run dev     # lokalnie
npm test        # testy silnika (sprawdzanie odpowiedzi, powtórki)
npm run build   # wersja produkcyjna do dist/
```

Push na `main` wdraża apkę na GitHub Pages. Treść lekcji jest w `src/content/`.

Klucz API do Google AI Studio (model Gemini Helium, na razie przygotowany pod
generowane lekcje) wpisuje się w zakładce „Ustawienia” i zostaje tylko na danym
telefonie. Tam też zapisuje się postęp do pliku i wczytuje z powrotem.
