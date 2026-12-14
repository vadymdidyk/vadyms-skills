#!/usr/bin/env node
// Start a new explain-visually page: copy a layout and inline the shared CSS and script,
// so the page is one self-contained file. Or refresh a page made earlier: swap its inlined
// CSS and script for the current ones, leaving its content alone.
//
//   node new-page.mjs <layout> <output directory>
//   node new-page.mjs walkthrough ~/repo/tmp/explain/12-reminder-sent-twice
//   node new-page.mjs --refresh <page>
//   node new-page.mjs --refresh ~/repo/tmp/explain/12-reminder-sent-twice/index.html
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const layouts = readdirSync(join(here, 'layouts')).map(f => f.replace(/\.html$/, ''));
const asset = name => readFileSync(join(here, 'assets', name), 'utf8');
const style = () => `<style>\n${asset('explain.css')}</style>`;
const script = () => `<script>\n${asset('explain.js')}</script>`;
const fail = message => {
  console.error(message);
  process.exit(1);
};

const [first, second] = process.argv.slice(2);

if (first === '--refresh') {
  if (!second || !existsSync(second)) fail('Usage: node new-page.mjs --refresh <page>');
  const out = resolve(second);
  const html = readFileSync(out, 'utf8');

  // The page's own stylesheet is the first <style> of <head>; mock templates hold the others.
  const styleStart = html.indexOf('<style>');
  const styleEnd = html.indexOf('</style>', styleStart) + '</style>'.length;
  if (styleStart < 0 || styleEnd > html.indexOf('</head>')) fail(`${out}: no <style> in <head>. Not an explain-visually page.`);

  // The page's own script is the last <script>; explain.js opens with its name.
  const scriptStart = html.lastIndexOf('<script>');
  const scriptEnd = html.lastIndexOf('</script>') + '</script>'.length;
  if (scriptStart < 0 || !html.slice(scriptStart, scriptEnd).includes('explain-visually')) fail(`${out}: the last <script> is not the explain-visually script.`);

  const refreshed = html.slice(0, styleStart) + style() + html.slice(styleEnd, scriptStart) + script() + html.slice(scriptEnd);
  if (refreshed !== html) writeFileSync(out, refreshed);
  console.log(refreshed === html ? `${out} (already current)` : `${out} (refreshed)`);
  process.exit(0);
}

const [layout, outDir] = [first, second];
if (!layouts.includes(layout) || !outDir) {
  fail(`Usage: node new-page.mjs <${layouts.join(' | ')}> <output directory>\n       node new-page.mjs --refresh <page>`);
}

const out = join(resolve(outDir), 'index.html');
if (existsSync(out)) {
  fail(`${out} already exists. Update that page (update.md), or pick another directory.`);
}

const page = readFileSync(join(here, 'layouts', `${layout}.html`), 'utf8')
  .replace('<link rel="stylesheet" href="../assets/explain.css">', style)
  .replace('<script src="../assets/explain.js"></script>', script);

if (page.includes('../assets/')) {
  fail(`layouts/${layout}.html still links to ../assets/ after inlining. Fix the layout's link or script tag.`);
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, page);
console.log(out);
