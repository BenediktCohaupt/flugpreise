# Arbeitsprotokoll

## Projektauftrag
Ziel eingeben und die günstigsten Flüge ab allen Flughäfen in der Nähe sehen, dazu den Preisverlauf je Flughafen. Personen, Gepäck und Umstiege sind wählbar, Flughäfen lassen sich ausschließen. Bei einem besonders günstigen Preis kommt eine Meldung.

## Messlatte (Annahme, aus dem Auftrag abgeleitet)
1. Jeder Abflughafen hat eigene günstigste Flüge und einen eigenen Preisverlauf.
2. Vor jeder Suche ist klar, wie viele Abfragen sie kostet.
3. Geschätztes (Fahrt, Aufgabegepäck) ist immer als geschätzt erkennbar.
4. Auf keinen Fall: Schlüssel, Wohnort oder Reisen im öffentlichen Code, erfundene Preise, unbemerkt verbrauchtes Kontingent.

## 01.01.2027: erste Fassung
- SerpApi erlaubt keine Aufrufe aus dem Browser. Eine Action im privaten Repository `flugpreise-daten` fragt ab, der Schlüssel liegt dort als Secret.
- Design-Check in drei Größen und Technik-Check durchgeführt. Behoben: gemeinsame Preisachse drückte günstige Flughäfen platt, abgekürzte Beschriftungen, Flughafenliste wird beim Laden geprüft.
- Echte Abfragen ab Dortmund, Düsseldorf, Köln/Bonn und Frankfurt: Google liefert Verlauf und übliche Spanne nur für manche Strecken und Termine. Fehlt er, baut die App ihn aus eigenen Abfragen auf. Mit Handgepäck-Filter fallen Airlines ohne Preisangabe weg, zum Beispiel Eurowings.
- Ganzer Ablauf mit nachgebauten Antworten von GitHub und SerpApi getestet.
- Unabhängige Zweitmeinung: 10 Funde, alle nachgestellt und behoben. Unter anderem: Änderungen zweier Geräte an derselben Reise bleiben erhalten, der Alarm prüft jeden Flughafen gegen seinen eigenen Verlauf und auch die Nachbartage, die Lupe nennt zuerst die Kosten, ein pausierter Alarm ist sichtbar.

## Eigene Entscheidungen
- Umkreis 150 km Luftlinie um die Postleitzahl, 0,30 € je km Fahrt, 35 € je Koffer und Strecke. Alles einstellbar.
- „Günstig“ heißt: Wunschpreis erreicht, mindestens 20 % unter dem mittleren Preis oder laut Google unter der üblichen Spanne.
- Meldung als Issue im Daten-Repository, GitHub verschickt dazu die Mail. Der Alarm lässt immer 20 Abfragen frei.
- Der Verlauf beginnt neu, wenn sich Ziel, Tage, Personen oder Filter ändern, sonst wären die Preise nicht vergleichbar.
- Jeder Flughafen hat im Verlauf eine eigene Preisachse, die Zeitachse ist gleich.

## Rechts-Check
Technischer Check, keine Rechtsberatung. Stufe A, privat (Annahme): nur eigener Haushalt, `noindex` gesetzt. Beim Öffnen keine Anfrage an fremde Server, keine Cookies, keine Statistik, keine Logos.

## Version 2: Tastatur
Auf dem iPhone rutschte das Suchfeld beim Öffnen der Tastatur aus dem Bild. Blätter passen sich jetzt an den sichtbaren Teil über der Tastatur an (`visualViewport`), das Suchblatt hat eine feste Höhe mit dem Feld oben und wird nur eingeblendet. Geprüft mit nachgestellter Tastatur in Chromium.

## Offen
- Auf einem echten iPhone nicht getestet, WebKit fehlt in der Bauumgebung.
