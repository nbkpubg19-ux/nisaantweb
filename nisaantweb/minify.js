/* Conservative minifier for the readable sources.
   - CSS: strip comments, collapse whitespace (safe: no strings with /* )
   - JS:  strip block comments only (never line comments — URLs in strings),
          trim line ends, drop blank lines. */
const fs = require("fs");
const path = require("path");
const root = __dirname;

// ---- CSS ----
let css = fs.readFileSync(path.join(root, "css", "styles.css"), "utf8");
css = css.replace(/\/\*[\s\S]*?\*\//g, ""); // block comments
css = css.replace(/\s+/g, " "); // collapse whitespace
css = css.replace(/\s*([{}:;,>])\s*/g, "$1"); // tighten punctuation
css = css.replace(/;}/g, "}"); // trailing semicolons
css = css.replace(/\s*!\s*important/g, "!important");
css = css.trim();
fs.writeFileSync(path.join(root, "css", "styles.min.css"), css, "utf8");
console.log(
  "css/styles.min.css",
  (css.length / 1024).toFixed(1) + " KB",
  "(" + Math.round((1 - css.length / fs.statSync(path.join(root, "css", "styles.css")).size) * 100) + "% smaller)"
);

// ---- JS ----
let js = fs.readFileSync(path.join(root, "js", "main.js"), "utf8");
js = js.replace(/\/\*[\s\S]*?\*\//g, ""); // block comments only
js = js
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line.length > 0)
  .join("\n");
js = js.replace(/\n{2,}/g, "\n");
fs.writeFileSync(path.join(root, "js", "main.min.js"), js, "utf8");
console.log(
  "js/main.min.js",
  (js.length / 1024).toFixed(1) + " KB",
  "(" + Math.round((1 - js.length / fs.statSync(path.join(root, "js", "main.js")).size) * 100) + "% smaller)"
);
