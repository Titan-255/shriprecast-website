import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'site-data.json'), 'utf8'));

const htmlFiles = [];
for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.html')) {
    htmlFiles.push(path.join(ROOT, entry.name));
  }
}
const productsDir = path.join(ROOT, 'products');
for (const entry of fs.readdirSync(productsDir, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.html')) {
    htmlFiles.push(path.join(productsDir, entry.name));
  }
}

const errors = [];
let checkedRefs = 0;

for (const file of htmlFiles) {
  const relFile = path.relative(ROOT, file).replace(/\\/g, '/');
  const dir = path.dirname(file);
  const html = fs.readFileSync(file, 'utf8');

  // 1. Check for markdown bracket artifacts in href/src/content
  if (/(?:href|src|content)=["']\[https?:/.test(html)) {
    errors.push(`${relFile}: contains markdown bracket artifact in attribute`);
  }

  // 2. Check exactly one page-level <h1> outside <dialog>
  const htmlNoDialogs = html.replace(/<dialog[\s\S]*?<\/dialog>/gi, '');
  const h1Matches = htmlNoDialogs.match(/<h1\b[^>]*>/gi) || [];
  if (h1Matches.length !== 1) {
    errors.push(`${relFile}: expected 1 page <h1> outside <dialog>, found ${h1Matches.length}`);
  }

  // 3. Check SEO metadata
  if (!/<title>[^<]{10,}<\/title>/i.test(html)) {
    errors.push(`${relFile}: missing or too short <title>`);
  }
  if (!/<meta\s+name="description"\s+content="[^"]{30,}"/i.test(html)) {
    errors.push(`${relFile}: missing or too short meta description`);
  }
  if (!/<link\s+rel="canonical"\s+href="https:\/\/www\.shriprecast\.com\//i.test(html)) {
    errors.push(`${relFile}: missing canonical URL`);
  }
  if (/shriprecastslab\.com/i.test(html)) {
    errors.push(`${relFile}: contains leftover shriprecastslab.com reference`);
  }
  if (!/<script\s+type="application\/ld\+json">/i.test(html)) {
    errors.push(`${relFile}: missing JSON-LD`);
  }

  // 4. Verify required external social/map/WhatsApp links
  const requiredUrls = [
    'https://www.facebook.com/100088080233533/about/',
    'https://www.instagram.com/shriprecastindustries?jplx=ajVkaDk4bTJvcGdu',
    'https://www.google.com/maps?q=13.2349544,80.0575335&z=17&hl=en',
    'https://wa.me/917299930079',
  ];
  for (const url of requiredUrls) {
    if (!html.includes(url)) {
      errors.push(`${relFile}: missing required external URL ${url}`);
    }
  }

  // 5. Verify product-specific WhatsApp link on product detail pages
  if (relFile.startsWith('products/')) {
    const slug = path.basename(relFile, '.html');
    const prod = DATA.products.find((p) => p.slug === slug);
    if (!prod) {
      errors.push(`${relFile}: unknown product slug`);
    } else {
      const expectedSnippet = encodeURIComponent(`interested in ${prod.name}`);
      if (!html.includes(expectedSnippet)) {
        errors.push(`${relFile}: missing product-specific WhatsApp quote URL`);
      }
    }
  }

  // 6. Verify all local href and src targets exist
  const refRegex = /(?:href|src)=["']([^"']+)["']/gi;
  let m;
  while ((m = refRegex.exec(html)) !== null) {
    const ref = m[1].split('#')[0].split('?')[0];
    if (!ref || ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('mailto:') || ref.startsWith('tel:') || ref.startsWith('data:')) {
      continue;
    }
    checkedRefs++;
    const target = path.resolve(dir, ref);
    if (!fs.existsSync(target)) {
      errors.push(`${relFile}: broken local ref "${m[1]}" -> ${target}`);
    }
  }
}

// 7. Verify all image files in assets/images are valid (>100B and not HTML)
let imgCount = 0;
function walkImgs(folder) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      walkImgs(full);
    } else {
      imgCount++;
      const buf = fs.readFileSync(full);
      if (buf.length < 100) {
        errors.push(`Image too small (<100B): ${full}`);
      } else {
        const head = buf.subarray(0, 64).toString('ascii');
        if (/<html|<!DOCTYPE|humans_21909/i.test(head)) {
          errors.push(`Invalid image (contains HTML/challenge): ${full}`);
        }
      }
    }
  }
}
walkImgs(path.join(ROOT, 'assets', 'images'));

for (const requiredFile of ['sitemap.xml', 'robots.txt', 'vercel.json', '.gitignore']) {
  const full = path.join(ROOT, requiredFile);
  if (!fs.existsSync(full)) {
    errors.push(`Missing production file: ${requiredFile}`);
  } else if ((requiredFile === 'sitemap.xml' || requiredFile === 'robots.txt') && /shriprecastslab\.com/i.test(fs.readFileSync(full, 'utf8'))) {
    errors.push(`${requiredFile}: contains leftover shriprecastslab.com reference`);
  }
}

if (errors.length) {
  console.error('VERIFICATION FAILED:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

console.log(`VERIFICATION PASSED:`);
console.log(`- ${htmlFiles.length} HTML pages checked (including ${DATA.products.length} product pages)`);
console.log(`- ${checkedRefs} local href/src references verified, 0 broken`);
console.log(`- ${imgCount} image assets verified valid (>100B, non-HTML)`);
console.log(`- Every page has 1 page <h1>, valid <title>, <meta description>, canonical, JSON-LD, and social/WhatsApp/Google Maps URLs`);
