/**
 * Production build
 * ------------------------------------------------------------
 * - Minifies CSS and JS with esbuild (no source maps)
 * - Minifies index.html with html-minifier-terser
 * - Copies images, fonts and the CV into dist/
 * - Adds security headers (_headers) for Netlify
 *
 * The readable source stays in the project root.
 * The `dist/` folder is what gets published.
 */
import { build } from "esbuild";
import { minify } from "html-minifier-terser";
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");

async function kb(file) {
  const s = await stat(file);
  return Math.round(s.size / 1024) + " KB";
}

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, "assets", "css"), { recursive: true });
await mkdir(path.join(dist, "assets", "js"), { recursive: true });

// CSS
await build({
  entryPoints: [path.join(root, "assets", "css", "style.css")],
  outfile: path.join(dist, "assets", "css", "style.css"),
  minify: true,
  legalComments: "none",
  logLevel: "warning",
});

// JS
await build({
  entryPoints: [path.join(root, "assets", "js", "main.js")],
  outfile: path.join(dist, "assets", "js", "main.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2019"],
  legalComments: "none",
  logLevel: "warning",
});

// Static assets
await cp(path.join(root, "assets", "img"), path.join(dist, "assets", "img"), { recursive: true });
await cp(path.join(root, "assets", "fonts"), path.join(dist, "assets", "fonts"), { recursive: true });
await cp(path.join(root, "assets", "Umair-Ahmad-CV.pdf"), path.join(dist, "assets", "Umair-Ahmad-CV.pdf"));

// HTML
let html = await readFile(path.join(root, "index.html"), "utf8");
html = html.replace('<html lang="en">', '<html lang="en" class="js">');
html = html.replace(/\s*<script>document\.documentElement\.classList\.add\('js'\);<\/script>/, "");

const minified = await minify(html, {
  collapseWhitespace: "conservative",
  removeComments: true,
  removeRedundantAttributes: false,
  removeEmptyAttributes: false,
  useShortDoctype: true,
  collapseBooleanAttributes: true,
  removeAttributeQuotes: false,
  minifyCSS: false,
  minifyJS: false,
  sortAttributes: false,
  sortClassName: false,
});

await writeFile(path.join(dist, "index.html"), minified, "utf8");

// Netlify files
await cp(path.join(root, "_headers"), path.join(dist, "_headers"));
await cp(path.join(root, "robots.txt"), path.join(dist, "robots.txt"));

console.log("Build complete → dist/");
console.log("  index.html      " + (await kb(path.join(dist, "index.html"))));
console.log("  assets/css      " + (await kb(path.join(dist, "assets", "css", "style.css"))));
console.log("  assets/js       " + (await kb(path.join(dist, "assets", "js", "main.js"))));
