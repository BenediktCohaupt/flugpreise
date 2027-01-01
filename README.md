# Flugpreise

Günstige Flüge ab den Flughäfen in der Nähe: Preise je Abflughafen, Preisverlauf, Gesamtpreis mit Anfahrt und Alarm.

**App öffnen:** https://benediktcohaupt.github.io/flugpreise/

## Auf dem iPhone installieren
Safari → App öffnen → Share → „Add to Home Screen“.

## Einrichten
1. Im privaten Repository `flugpreise-daten` das Secret `SERPAPI_KEY` anlegen (Settings → Secrets and variables → Actions).
2. Zugangsschlüssel erstellen: https://github.com/settings/personal-access-tokens/new
   - Repository access: **Only select repositories** → `flugpreise-daten`
   - Permissions → **Contents: Read and write**, sonst nichts, mit Ablaufdatum
3. In der App: Optionen → GitHub → Schlüssel einfügen → **Verbinden**. Auf jedem Gerät einmal.

## So läuft eine Suche
Die App legt einen Auftrag ins Daten-Repository. Eine GitHub Action fragt Google Flights über SerpApi ab und legt die Antwort zurück. Jede Abfrage zählt gegen das Kontingent bei SerpApi.

- **Je Flughafen:** eine Abfrage pro Abflughafen, mit Preisverlauf von Google
- **Überblick:** eine Abfrage für alle zusammen, ohne Verlauf von Google
- **Günstigste Tage:** Schulferien NRW oder eigener Zeitraum, dazu Reisedauer von bis in Tagen. Zuerst suchen Kiwi.com, lastminute.com und Skiplagged (nur normale Tickets, kein Hidden-City) ohne Abfrage die wahrscheinlich günstigsten Tage, dann holt Google die Flüge dazu (sparsam: eine Abfrage, sonst eine je Flughafen). „Nur Google“ nutzt den Preiskalender und braucht mehrere Abfragen je Flughafen.
- **Anderer Rückflugort:** zum Beispiel hin nach Kota Kinabalu, zurück ab Sumatra. Google sucht beide Strecken zusammen, eine Abfrage.
- **Beobachten:** nach der Suche unter Flüge oder Verlauf einschalten, auf Wunsch mit Wunschpreis.
- **Gründe:** Findet eine Suche nichts, steht dort, welche Angabe schuld ist, mit Knopf zum Ändern. „So lief die Suche“ zeigt, was jede Quelle geliefert hat oder warum sie nicht gefragt wurde.
- **Ganzes Land:** als Ziel ein Land wählen. Kiwi.com sucht das günstigste Angebot je Zielflughafen, lastminute.com prüft die besten sechs gegen. Kostet keine Abfrage. Ein Tipp auf einen Flughafen holt die Flüge dorthin bei Google (eine Abfrage).
- **± Tage:** eine weitere Abfrage je Nachbartag

## Dateien
- `index.html` Aufbau und Gestaltung, `app.js` Oberfläche, `sync.js` Abgleich und Aufträge
- `flughafen.json` Flughäfen mit Linienverkehr (OurAirports, Wikidata, gemeinfrei), `plz.json` Lage der Postleitzahlen (WZB plz_geocoord, Apache 2.0, auf zwei Stellen gerundet)
- `sw.js` startet aus dem gespeicherten Stand. Bei jeder Änderung `APP` hochzählen, sonst kommt sie nie an.

Preise ohne Gewähr.
