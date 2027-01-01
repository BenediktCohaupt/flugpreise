# Sicherheit

Statische Web-App ohne eigenen Server. Sie verbindet sich nur mit `api.github.com`, und nur wenn sie eingerichtet ist.

- **SerpApi-Schlüssel:** liegt als Secret im privaten Repository `flugpreise-daten`, nie in dieser App. Nur die Action dort kann ihn nutzen.
- **GitHub-Schlüssel:** gibt der Nutzer ein, er bleibt im lokalen Speicher und kommt nie in Sicherung oder Abgleich. Fine-grained, nur `flugpreise-daten`, nur Contents, mit Ablaufdatum. Er kann keine Workflows ändern. Die Action prüft ihr Skript vor dem Start gegen eine feste Prüfsumme.
- **Anfragen:** höchstens 5 je Sekunde, bei 429/503 höchstens 3 Wiederholungen, Zeitlimit 45 s.
- **Kontingent:** Die App zeigt die Kosten vor der Suche und fragt bei mehr als 8 Abfragen nach. Der Alarm lässt 20 Abfragen frei.
- **Eingaben:** Speicher, Abgleich, Sicherungen und Antworten laufen durch `cleanS`, `cleanE`, `cleanB` und `cleanK` (nur bekannte Felder, begrenzt). Fremde Texte werden mit `esc` maskiert, Links nur zu Google Flights und Kiwi.com zugelassen. Die Content-Security-Policy sperrt alle anderen Dienste und eingebettete Skripte.
- **Privates:** Wohnort und Reisen stehen nur auf dem Gerät und im privaten Repository.
- **Vorauswahl der Tage:** Die Action schickt Abflughäfen, Ziel oder Land, Zeitraum, Personenzahl und Filter an die öffentlichen MCP-Server von Kiwi.com, lastminute.com und Skiplagged. Keine Namen, kein Wohnort, kein Schlüssel. Deren Antworten werden auf Datum, Zahl und Flughafenkürzel geprüft. Findet eine Suche nichts, folgen wenige weitere Anfragen an Kiwi.com mit gelockerten Wünschen.
- **Gemeinsamer Speicher:** Alle Apps unter `benediktcohaupt.github.io` teilen sich Speicher und Caches. Diese App nutzt nur `flugpreise.*` und `flugpreise-app-*`.
