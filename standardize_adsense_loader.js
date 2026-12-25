const fs = require('fs');
const path = require('path');

const root = process.cwd();
const cmpLoader = '<script async src="https://fundingchoicesmessages.google.com/i/pub-1658062441623612?ers=1"></script>';
const adsenseLoader = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1658062441623612" crossorigin="anonymous"></script>';

let updated = 0;
let alreadyPresent = 0;
let skippedPrototypes = 0;
let adsExcluded = 0;

const contentDirectories = new Set([
  'engineering', 'engineering-reference-data', 'industrial-equipment', 'industrial-processes',
]);
const supportPages = new Set([
  'contact.html', 'disclaimer.html', 'privacy.html', 'search.html', 'terms.html',
  ...Array.from(contentDirectories, (directory) => directory + '.html'),
]);
const plateDevelopmentPages = new Set([
  'rectangle-to-rectangle-transition.html', 'rectangle-to-round-transition.html', 'round-to-round-reducer.html',
]);

function excludesAds(filePath, html) {
  const relativePath = path.relative(root, filePath);
  const directory = relativePath.split(path.sep)[0];
  const isProvisionalReference = directory === 'engineering-reference-data' &&
    html.includes('Numerical values are intentionally withheld until source verification is complete.');
  return supportPages.has(relativePath) || isProvisionalReference || (
    contentDirectories.has(directory) &&
    /<main\b[^>]*class="(?:portal-main|knowledge-portal)"/i.test(html)
  );
}

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'outputs', 'tmp'].includes(entry.name)) continue;

    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (path.relative(root, filePath).split(path.sep)[0] === 'design-prototypes') {
        skippedPrototypes += 1;
        continue;
      }
      walk(filePath);
      continue;
    }
    if (!entry.isFile() || !filePath.endsWith('.html')) continue;
    if (plateDevelopmentPages.has(path.relative(root, filePath))) continue;

    let html = fs.readFileSync(filePath, 'utf8');
    const hasCmp = html.includes('fundingchoicesmessages.google.com/i/pub-1658062441623612?ers=1');
    const hasAdsense = html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1658062441623612');
    if (excludesAds(filePath, html)) {
      adsExcluded += 1;
      const withoutAds = html.replace(/\r?\n[ \t]*(?=<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js)/, '')
        .replace(adsenseLoader, '');
      if (withoutAds !== html) {
        fs.writeFileSync(filePath, withoutAds);
        updated += 1;
      }
      continue;
    }
    if (hasCmp && hasAdsense) {
      alreadyPresent += 1;
      continue;
    }
    if (!/<head[^>]*>/i.test(html)) {
      throw new Error(`Missing <head> in ${filePath}`);
    }

    const missingLoaders = [
      hasCmp ? null : cmpLoader,
      hasAdsense ? null : adsenseLoader,
    ].filter(Boolean).join('\n  ');
    html = html.replace(/<head[^>]*>/i, (head) => `${head}\n  ${missingLoaders}`);
    fs.writeFileSync(filePath, html);
    updated += 1;
  }
}

walk(root);
console.log(JSON.stringify({ updated, alreadyPresent, skippedPrototypes, adsExcluded }));
