// Baut die Web-Version der App als EINE HTML-Datei (JS inline),
// damit sie als Claude-Artifact-Vorschau veröffentlicht werden kann.
// Nutzung: npm run build:preview [Zielpfad]   (Standard: preview/index.html)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'preview', 'index.html'));

execSync('npx expo export --platform web --clear', {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, EXPO_OFFLINE: '1' },
});

const dist = path.join(root, 'dist');
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// Externe Bundle-Skripte durch Inline-Skripte ersetzen
html = html.replace(/<script src="([^"]+)" defer><\/script>/g, (_, src) => {
  const js = fs.readFileSync(path.join(dist, src), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script>${js}</script>`;
});
html = html.replace(/<link rel="icon"[^>]*>/g, '');
html = html.replace('<html lang="en">', '<html lang="de">');
html = html.replace(
  '</title>',
  '</title>\n    <meta name="claude:search" content="Live-Vorschau der Ernährungsplaner-App im iOS-Stil. Zeigt den aktuellen Stand der App so, wie sie auf einem iPhone aussieht. Wochenplaner für Mahlzeiten nach Budget und Ernährungsweise, mit Einkaufsliste.">'
);
// Auf breiten Bildschirmen die App in iPhone-Breite zentrieren
html = html.replace(
  '</style>',
  '  html{background:#E5E5EA}#root{max-width:430px;margin:0 auto;box-shadow:0 0 0 1px rgba(0,0,0,.06)}\n    </style>'
);

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('Vorschau geschrieben:', out, `(${Math.round(html.length / 1024)} KB)`);
