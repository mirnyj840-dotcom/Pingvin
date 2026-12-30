const fs = require("node:fs");
const path = require("node:path");

const buildDirectory = path.resolve(__dirname, "../dist");
const basePath = (process.env.GITHUB_PAGES_BASE_PATH || "/Pingvin")
  .replace(/^\/*/, "/")
  .replace(/\/*$/, "");
const indexPath = path.join(buildDirectory, "index.html");

if (!fs.existsSync(indexPath)) {
  throw new Error(`Expo web output was not found at ${indexPath}`);
}

let html = fs.readFileSync(indexPath, "utf8");
html = html.replace(/<html lang="[^"]*">/i, '<html lang="ru">');
html = html.replace(/<meta name="theme-color"[^>]*>/gi, "");
html = html.replace(/<link[^>]*rel="manifest"[^>]*>/gi, "");
html = html.replace(/<link[^>]*rel="apple-touch-icon"[^>]*>/gi, "");

const pwaHead = [
  '<meta name="theme-color" content="#158C8D" />',
  '<meta name="description" content="Короткие уроки и подготовка к ОГЭ по математике вместе с пингвином." />',
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-title" content="Пингвин ОГЭ" />',
  `<link rel="manifest" href="${basePath}/manifest.json" />`,
  `<link rel="apple-touch-icon" sizes="180x180" href="${basePath}/icons/icon-180.png" />`,
].join("\n");

html = html.replace("</head>", `${pwaHead}\n</head>`);
fs.writeFileSync(indexPath, html);
fs.copyFileSync(indexPath, path.join(buildDirectory, "404.html"));
fs.writeFileSync(path.join(buildDirectory, ".nojekyll"), "");

console.log(`Prepared mobile PWA for ${basePath}`);
