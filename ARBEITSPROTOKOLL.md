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

## Version 3: Günstigste Tage im Zeitraum
- Wunsch: nur in den Ferien fliegen, darin die günstigsten Tage für Hin- und Rückflug finden, Reisedauer als Spanne von bis (zweimal 9 = genau 9 Tage).
- Annahmen: Ferien sind die Schulferien NRW (BASS 12-65, gegengeprüft). An- und Abreisetag zählen mit, 9 Tage sind 8 Nächte. Das freie Wochenende davor und danach ist zuschaltbar, nicht voreingestellt.
- Quelle: Preiskalender von SerpApi (google_flights_calendar). Er nimmt nur einen Flughafen je Abfrage und kennt Handgepäck, Umstiegszeit und Flugdauer nicht. Im Test stimmte sein Preis mit dem der Flugsuche überein.
- Gleiche Angaben behalten den Verlauf, auch wenn sich die günstigsten Tage ändern. Von Hand gewählte andere Tage zählen dort nicht.

## Version 4: Vorauswahl ohne Google
- Wunsch: erst Kiwi.com und lastminute.com fragen, wann es wahrscheinlich am günstigsten ist, dann erst Google.
- Kiwi.com durchsucht den ganzen Zeitraum (höchstens 14 Anfragen, nacheinander, da es nach etwa 15 schnellen ablehnt). lastminute.com kann nur feste Tage und prüft die fünf besten gegen. Gewertet wird der Mittelwert.
- Beide laufen über die öffentlichen MCP-Server der Anbieter. In den geprüften Seiten stand keine Einschränkung für eigene Programme, aber auch keine ausdrückliche Erlaubnis.
- Findet Kiwi.com nichts, wird Google nicht automatisch gefragt. „Nur Google“ bleibt als Ersatz. Kinder zählen bei lastminute.com als 8 Jahre alt.

## Version 5: Ganzes Land, zuverlässigere Vorauswahl
- Wunsch: ein Land wählen und sehen, welcher Flughafen dort am günstigsten ist. Kiwi.com nimmt das Länderkürzel als Ziel und alle Abflughäfen in einer Anfrage (getestet mit Marokko, Georgien, Türkei). Es nennt je Stadt ein Angebot und höchstens etwa 15 je Anfrage.
- Für Kiwi.com sind Düsseldorf und Weeze dieselbe Stadt. Geht der Rückflug woanders hin, fragt die Action das Ziel einzeln nach. Findet sie nichts Passendes, steht der andere Rückflughafen dabei.
- Fehlersuche: Die letzte Suche nach Agadir scheiterte, weil Kiwi.com zweimal nacheinander „Something went wrong“ meldete und die Action vor Weeze aufhörte. Jetzt gehen alle Abflughäfen in einer Anfrage raus, es gibt drei Wiederholungen mit wachsender Pause und lastminute.com als Ersatz.
- Findet Google für die gewählten Tage nichts, zeigt die App das Angebot der Vorauswahl. Der Grund einer gescheiterten Suche bleibt unter Flüge stehen.

## Version 6: Skiplagged als dritte Quelle
- Anlass: Travel Hacking Toolkit (github.com/borski/travel-hacking-toolkit, MIT), geprüft am 01.01.2027. Kein Code übernommen, nur der dort genannte kostenlose MCP-Server von Skiplagged.
- Skiplagged prüft die fünf besten Tage der Vorauswahl gegen, gewertet wird der Mittelwert der gefundenen Preise. Kiwi.com sucht weiterhin den Zeitraum ab, die Ländersuche bleibt unverändert.
- Hidden-City-Tickets sind abgeschaltet. Im Test kamen trotz passender Einstellung selbst gebaute Umstiege zurück, zum Beispiel mit Wechsel von Bergamo nach Malpensa. Deshalb zählt nur, was auf jeder genannten Strecke als normales Ticket markiert ist. Bei „ab“-Preisen nennt Skiplagged den Rückflug nicht.
- Preise sind aus US-Dollar umgerechnet, in der App steht deshalb „etwa“. Handgepäck kennt Skiplagged nicht, bei Reisen mit Handgepäck wird es nicht gefragt. Liegt es mehr als die Hälfte über Kiwi.com, zählt der Preis nicht.
- Nicht genutzt: der Preiskalender von Skiplagged. Er hat keinen Schalter, der Hidden-City-Tickets ausschließt.

## Version 7: Gründe sichtbar
- Anlass: Eine Suche ohne Treffer zeigte nur einen allgemeinen Satz, der beim Neuladen verschwand. Darunter standen weiter die Flüge zum vorigen Ziel.
- Findet die Suche nichts, lockert die Action bei Kiwi.com die Wünsche und nennt den, der alles ausschließt, samt Preisbeispiel. Ein Knopf ändert die Angabe, gesucht wird erst nach einem weiteren Tipp.
- Der Grund bleibt stehen, bis eine neuere Suche gelingt, auch nach dem Neuladen, auf anderen Geräten und bei Suchen des Preisalarms.
- „So lief die Suche“ nennt je Quelle, was sie geliefert hat oder warum sie nicht gefragt wurde.
- Preise zu einem anderen Ziel werden ausgeblendet. Bei anderen Änderungen steht dabei, welche Angabe vorher galt.
- Annahme: Fällt Kiwi.com während der Ursachensuche aus, nennt die App keine Ursache, statt zu raten.

## Version 8: Kalender, Vergleich, Verlauf, anderer Rückflugort
- Wunsch: übersichtlicher, erst nach der Suche über das Beobachten entscheiden, zurück von einem anderen Ort (hin nach Kota Kinabalu, zurück ab Sumatra).
- Günstigste Tage als Säulen und im Kalender mit Balken und Preis je Hinflugtag. Die Höhe zeigt den Unterschied, nicht den vollen Preis. Die gewählte Reise ist als Band markiert.
- Abflughäfen als Balken (blau Flug, grau Anfahrt und Koffer, geschätzt), Flüge nur für den gewählten Flughafen, mit Zeitstrahl. SerpApi nennt die Dauer der einzelnen Flugstücke hier nicht, sie sind gleich lang gezeichnet. Umstiege sind maßstäblich.
- Verlauf: ein großes Diagramm je gewähltem Flughafen. Auf Knopfdruck holt eine Abfrage den früheren Verlauf von Google, falls es ihn gibt.
- Beobachten steht nur noch unter Flüge und Verlauf, nicht mehr in den Angaben.
- Anderer Rückflugort: Google sucht beide Strecken zusammen (type 3, multi_city_json). Die Vergleicher können das nicht, deshalb zählt die Action einzelne Hin- und Rückflüge zusammen. Kiwi.com kannte ab Medan nur einen Tag in der Woche, lastminute.com auch andere. Darum fragt die Action dort feste Tage dazu, höchstens 36 Anfragen. Skiplagged und „Nur Google“ gibt es dafür nicht.
- Eigene Gruppe „Sumatra“ in der Flughafenliste (Medan, Padang, Palembang, Pekanbaru, Banda Aceh). Die feste Tagesprüfung nutzt nur Medan, Google alle.
- Kürzere Abschnitte bei Kiwi.com (3 statt 7 Tage, weiter höchstens 6), damit mehr Tage im Kalender stehen.

## Offen
- Anderer Rückflugort: mit echten Antworten von Google noch nicht geprüft, nur mit nachgebauten.
- Auf einem echten iPhone nicht getestet, WebKit fehlt in der Bauumgebung.
