# Ernährungsplaner

App, die anhand deiner Ernährung und deines Budgets einen ausgewogenen Wochenplan erstellt und die Einkaufsliste für deinen Supermarkt zusammenstellt.

Aktueller Stand: leeres Grundgerüst im iOS-Stil mit dem Titel „Ernährungsplaner“.

## iOS-Design

Die App folgt Apples Human Interface Guidelines. Farben, Schriften und Abstände liegen zentral in `src/theme`,
die wiederverwendbaren Bausteine (Bildschirm, Liste, Zeile, Button, Text) in `src/components/ios`.
Die Regeln dazu stehen in [CLAUDE.md](CLAUDE.md).

## Technik

- [Expo](https://expo.dev) (React Native, TypeScript)
- Läuft als Web-App im Browser und später auch als echte iOS-/Android-App aus demselben Code.

## Lokal starten

```bash
npm install
npm run web        # öffnet die App im Browser
npm start          # Expo-Dev-Server, z. B. für die Expo-Go-App auf dem iPhone
npm run build:web  # statische Web-Version nach dist/
npm run typecheck
```

## Live-Vorschau in Claude

`npm run build:preview` baut die Web-Version als eine einzige HTML-Datei (`preview/index.html`).
Diese wird nach jeder Änderung als Claude-Artifact „Ernährungsplaner – Live-Vorschau“ neu veröffentlicht.
