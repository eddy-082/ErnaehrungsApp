# App-Daten

- `zutaten.csv` – alle Zutaten mit BLS-Code (Nährwerte), Packungsgröße, Richtpreis (Aldi/Lidl, geschätzt) und Supermarkt-Abteilung.
- `rezepte.txt` – alle Rezepte, Mengen für 2 Portionen. Aufbau steht oben in der Datei.

Nach jeder Änderung die App-Daten neu erzeugen:

```
npm run build:data -- <Pfad zu BLS_4_0_Daten_2025_DE.xlsx>
```

Die BLS-Datei gibt es kostenlos unter https://www.blsdb.de („Download BLS-Daten“).
Quelle und Lizenz: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 – Deutsche Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0, CC BY 4.0. Die Quelle wird in der App unter „Rezepte“ und in jedem Rezept genannt.
