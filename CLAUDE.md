# Ernährungsplaner – Regeln für Claude

Allgemeine Expo-Hinweise stehen in [AGENTS.md](AGENTS.md) – lies sie zuerst.

## Oberste Regel: Alles im iOS-Stil

Die App folgt durchgehend Apples [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines).
Jede Änderung und jedes neue Feature wird im iOS-Stil umgesetzt – auch wenn die Anfrage das nicht ausdrücklich sagt.

### Pflicht: zentrale Designvorgabe nutzen

- **Farben, Schriften, Abstände, Radien und Größen** kommen nur aus `src/theme` über `useTheme()`.
  Keine eigenen Hex-Farben, Schriftgrößen oder „krummen“ Abstände im UI-Code.
  Einzige Ausnahme: weißer Text/Symbole auf farbigem Grund (`#FFFFFF`).
- **Bausteine** kommen aus `src/components/ios`:
  - `Screen` – jeder Bildschirm, mit Large Title und Safe Area
  - `ListSection` + `ListRow` (+ `ListIcon`) – Listen im Stil „Grouped Inset“ wie in den iOS-Einstellungen
  - `Button` – `filled` (eine Hauptaktion pro Bildschirm), `tinted`, `plain`
  - `AppText` – jeder Text, mit iOS-Textstil (`largeTitle`, `headline`, `body`, `footnote` …)
- Kein `<Text>` / `<Pressable>` direkt in Bildschirmen, wenn ein Baustein passt.
- Fehlt ein Baustein (z. B. Tab Bar, Segmented Control, Sheet, Suchfeld, Switch), wird er **zuerst** in
  `src/components/ios` nach HIG gebaut und in `index.ts` exportiert – dann im Bildschirm verwendet.

### iOS-Muster, an die wir uns halten

- Navigation: Tab Bar unten für die Hauptbereiche, Push-Navigation mit Zurück-Pfeil, Sheets für Eingaben.
- Large Title oben links auf Hauptbildschirmen; beim Hineinnavigieren kleiner Titel in der Mitte.
- Inhalte als Grouped-Inset-Listen auf `systemGroupedBackground`; Abschnittsköpfe in `footnote`, Großbuchstaben, grau.
- Seitenrand 16 pt, Listenzeilen mind. 44 pt hoch, alle Tippflächen mind. 44 × 44 pt.
- Akzentfarbe `tint` für Aktionen und Links; Rot (`systemRed`) nur für destruktive Aktionen.
- Symbole möglichst im Stil von SF Symbols, Texte kurz, deutsch, in Satzschreibung.
- Hell- und Dunkelmodus: Farben nur über Tokens, dann funktioniert beides automatisch.

## Nach jeder Änderung

1. `npx tsc --noEmit` muss fehlerfrei sein.
2. Live-Vorschau neu bauen: `node scripts/build-preview.js /mnt/project-files/vorschau/index.html`
   und als Claude-Artifact „Ernährungsplaner – Live-Vorschau“ neu veröffentlichen (Link bleibt gleich).

## Zusammenarbeit

Julian schreibt Deutsch und programmiert nicht selbst: Antworten auf Deutsch, ohne Fachjargon.
