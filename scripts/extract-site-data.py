import json
import os
import re
import struct
import html as htmllib
from pathlib import Path

ROOT = Path(r"c:\anti gravity\shriprecast_Website")
RAW_DIR = ROOT / "scripts" / "raw_html"
IMG_DIR = ROOT / "assets" / "images"

def get_image_size(path: Path):
    data = path.read_bytes()
    ext = path.suffix.lower()
    if ext == ".png" and len(data) >= 24 and data[:8] == b"\x89PNG\r\n\x1a\n":
        w, h = struct.unpack(">II", data[16:24])
        return w, h
    if ext in (".jpg", ".jpeg"):
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                break
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return w, h
            if marker == 0xD9 or marker == 0xDA:
                break
            seg_len = struct.unpack(">H", data[i + 2:i + 4])[0]
            i += 2 + seg_len
    if ext == ".webp" and len(data) >= 30 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        chunk = data[12:16]
        if chunk == b"VP8 " and len(data) >= 30:
            w = struct.unpack("<H", data[26:28])[0] & 0x3FFF
            h = struct.unpack("<H", data[28:30])[0] & 0x3FFF
            return w, h
        if chunk == b"VP8L" and len(data) >= 25:
            b0, b1, b2, b3 = data[21:25]
            w = 1 + (((b1 & 0x3F) << 8) | b0)
            h = 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6))
            return w, h
        if chunk == b"VP8X" and len(data) >= 30:
            w = 1 + int.from_bytes(data[24:27], "little")
            h = 1 + int.from_bytes(data[27:30], "little")
            return w, h
    return 800, 600

def clean_text(s: str) -> str:
    s = re.sub(r"<[^>]+>", " ", s)
    s = htmllib.unescape(s)
    return re.sub(r"\s+", " ", s).strip()

# Build image dimensions map
image_dims = {}
for p in IMG_DIR.rglob("*"):
    if p.is_file():
        rel = p.relative_to(ROOT).as_posix()
        w, h = get_image_size(p)
        image_dims[rel] = {"width": w, "height": h, "bytes": p.stat().st_size}

# Product catalog in the exact 5-column mega-menu order
PRODUCTS_SPEC = [
    # Col 1
    ("precast-compound-wall-manufacturers-in-chennai", "Precast Compound", "Compound Walls & Fencing", "Precast Compound Wall Manufacturers in Chennai", "assets/images/products/precast-compound.webp"),
    ("precast-concrete-slab-manufacturers-in-chennai", "Precast Slabs", "Slabs & Structural", "Precast Concrete Slab Manufacturers in Chennai", "assets/images/products/precast-slabs.webp"),
    ("exhaust-ring-manufacturers-in-chennai", "Exhaust Ring", "Drainage & Chambers", "Exhaust Ring Manufacturers in Chennai", "assets/images/products/exhaust-ring.webp"),
    ("manhole-cover-frame-manufacturers-in-chennai", "Manhole Covers & Frame", "Drainage & Chambers", "Manhole Cover and Frame Manufacturers in Chennai", "assets/images/products/manhole-covers-frame.webp"),
    ("well-ring-manufacturers-in-chennai", "Well Ring", "Drainage & Chambers", "Well Ring Manufacturers in Chennai", "assets/images/products/well-ring.webp"),
    # Col 2
    ("kerb-stone-manufacturers-in-chennai", "Kerb Stone", "Kerb Stones & Paving", "Kerb Stone Manufacturers in Chennai", "assets/images/products/kerb-stone.webp"),
    ("saucer-drain-manufacturers-in-chennai", "Saucer Drain", "Drainage & Chambers", "Saucer Drain Manufacturers in Chennai", "assets/images/products/saucer-drain.webp"),
    ("precast-jali-manufacturers-in-chennai", "Precast Jali", "Compound Walls & Fencing", "Precast Jali Manufacturers in Chennai", "assets/images/products/precast-jali.webp"),
    ("fencing-post-manufacturers-in-chennai", "Fencing Post", "Compound Walls & Fencing", "Fencing Post Manufacturers in Chennai", "assets/images/products/fencing-post.webp"),
    ("grass-concrete-paver-manufacturers-in-chennai", "Grass Concrete Paver", "Kerb Stones & Paving", "Grass Concrete Paver Manufacturers in Chennai", "assets/images/products/grass-concrete-paver.webp"),
    # Col 3
    ("footrest-manhole-safety-step-manufacturers-in-chennai", "Footrest - Manhole Safety Step", "Drainage & Chambers", "Footrest - Manhole Step Manufacturers in Chennai", "assets/images/products/footrest-manhole-safety-step.webp"),
    ("park-bench-manufacturers-in-chennai", "Park Bench", "Benches & Outdoor", "Park Bench Manufacturers in Chennai", "assets/images/products/park-bench.webp"),
    ("garden-bench-manufacturers-in-chennai", "Garden Bench", "Benches & Outdoor", "Garden Bench Manufacturers in Chennai", "assets/images/products/garden-bench.webp"),
    ("bollard-manufacturers-in-chennai", "Bollards", "Kerb Stones & Paving", "Bollard Manufacturers in Chennai", "assets/images/products/bollards.webp"),
    ("outdoor-bench-manufacturers-in-chennai", "Outdoor Bench", "Benches & Outdoor", "Outdoor Bench Manufacturers in Chennai", "assets/images/products/outdoor-bench.webp"),
    # Col 4
    ("compound-wall-manufacturers-in-chennai", "Compound Wall", "Compound Walls & Fencing", "Compound Wall Manufacturers in Chennai", "assets/images/products/compound-wall.webp"),
    ("drainage-cover-slab-manufacturers-in-chennai", "Drainage Covers & Slabs", "Drainage & Chambers", "Drainage Cover and Slab Manufacturers in Chennai", "assets/images/products/drainage-covers-slabs.webp"),
    ("precast-chamber-manufacturers-in-chennai", "Precast Chamber", "Drainage & Chambers", "Precast Chamber Manufacturers in Chennai", "assets/images/products/precast-chamber.webp"),
    ("rcc-fencing-pole-manufacturers-in-chennai", "RCC Fencing Pole", "Compound Walls & Fencing", "RCC Fencing Pole Manufacturers in Chennai", "assets/images/products/rcc-fencing-pole.webp"),
    ("manhole-chamber-manufacturers-in-chennai", "Manhole Chamber", "Drainage & Chambers", "Manhole Chamber Manufacturers in Chennai", "assets/images/products/manhole-chamber.webp"),
    # Col 5
    ("concrete-fence-manufacturers-in-chennai", "Concrete Fence", "Compound Walls & Fencing", "Concrete Fence Manufacturers in Chennai", "assets/images/products/concrete-fence.webp"),
    ("concrete-slab-manufacturers-in-chennai", "Concrete Slab", "Slabs & Structural", "Concrete Slab Manufacturers in Chennai", "assets/images/products/concrete-slab.webp"),
    ("rcc-door-frame-manufacturers-in-chennai", "RCC Door Frame", "Slabs & Structural", "RCC Door Frame Manufacturers in Chennai", "assets/images/products/rcc-door-frame.webp"),
    ("encapsulated-plastic-step-manufacturers-in-chennai", "Encapsulated Plastic Step", "Drainage & Chambers", "Encapsulated Plastic Step Manufacturers in Chennai", "assets/images/products/encapsulated-plastic-step.webp"),
    ("concrete-park-bench-manufacturers-in-chennai", "Concrete Park Bench", "Benches & Outdoor", "Concrete Park Bench Manufacturers in Chennai", "assets/images/products/concrete-park-bench.webp"),
]

products = []
for idx, (slug, name, category, alt_text, default_img) in enumerate(PRODUCTS_SPEC):
    raw_file = RAW_DIR / f"{slug}.php.html"
    title_tag = f"{alt_text} | SHRI INFRATECH PRODUCTS"
    meta_desc = f"SHRI INFRATECH PRODUCTS — Leading {alt_text.lower()} supplying durable, precision-engineered precast concrete solutions across Chennai and Tamil Nadu."
    h1_text = alt_text
    h2_text = f"{name} in Chennai"
    paragraphs = []
    bullets = []

    if raw_file.exists():
        html_str = raw_file.read_text(encoding="utf-8", errors="ignore")
        tm = re.search(r"<title>(.*?)</title>", html_str, re.I | re.S)
        if tm and clean_text(tm.group(1)):
            title_tag = clean_text(tm.group(1))
        dm = re.search(r'<meta[^>]*name=["\']description["\'][^>]*content="([^"]*)"', html_str, re.I | re.S)
        if not dm:
            dm = re.search(r"<meta[^>]*name=['\"]description['\"][^>]*content='([^']*)'", html_str, re.I | re.S)
        if dm and len(clean_text(dm.group(1))) > 65:
            meta_desc = clean_text(dm.group(1))
        hm = re.search(r"<h1[^>]*>(.*?)</h1>", html_str, re.I | re.S)
        if hm and clean_text(hm.group(1)):
            h1_text = clean_text(hm.group(1))

        # Extract main product section content (between inner-header and footer)
        body_start = html_str.find("hero-inner-section-area")
        if body_start == -1:
            body_start = 0
        body_end = html_str.find("floating-buttons")
        if body_end == -1:
            body_end = len(html_str)
        chunk = html_str[body_start:body_end]

        h2m = re.search(r"<h2[^>]*>(.*?)</h2>", chunk, re.I | re.S)
        if h2m and clean_text(h2m.group(1)):
            h2_text = clean_text(h2m.group(1))

        # Ignore sidebar product menu list when scanning paragraphs/bullets
        main_col_start = chunk.find("col-lg-8")
        main_chunk = chunk[main_col_start:] if main_col_start != -1 else chunk

        for pm in re.finditer(r"<p[^>]*>(.*?)</p>", main_chunk, re.I | re.S):
            txt = clean_text(pm.group(1))
            if len(txt) > 35 and "COPYRIGHT" not in txt.upper() and "S NO 281" not in txt.upper():
                if txt not in paragraphs:
                    paragraphs.append(txt)

        for lm in re.finditer(r"<li[^>]*>(.*?)</li>", main_chunk, re.I | re.S):
            txt = clean_text(lm.group(1))
            if 18 < len(txt) < 160 and "manufacturers-in-chennai" not in txt and "Precast Compound" not in txt[:20] and txt not in bullets:
                bullets.append(txt)

    if len(meta_desc) < 70 and paragraphs:
        meta_desc = paragraphs[0][:156].rsplit(" ", 1)[0] + "..."

    if not paragraphs:
        paragraphs = [
            f"SHRI INFRATECH PRODUCTS is a trusted name among {alt_text} in Tamil Nadu, offering high-strength, weather-resistant precast concrete units built for residential, commercial, and municipal infrastructure.",
            f"Manufactured using controlled concrete mix ratios, high-frequency vibration compaction, and strict curing protocols, our {name} units deliver uniform dimensions, fast site installation, and long service life."
        ]

    if not bullets:
        bullets = [
            "High compressive strength M30–M40 grade concrete",
            "Precision steel-moulded dimensions for quick installation",
            "Weather, corrosion, and load-tested durability",
            "Custom dimensions & bulk supply across Chennai"
        ]

    products.append({
        "id": idx + 1,
        "slug": slug,
        "name": name,
        "category": category,
        "alt": alt_text,
        "image": default_img,
        "titleTag": title_tag,
        "metaDescription": meta_desc,
        "h1": h1_text,
        "h2": h2_text,
        "paragraphs": paragraphs[:4],
        "highlights": bullets[:6],
        "column": (idx // 5) + 1
    })

# About page extraction
about_paragraphs = []
about_raw = RAW_DIR / "about.php.html"
if about_raw.exists():
    ah = about_raw.read_text(encoding="utf-8", errors="ignore")
    s_idx = ah.find("about1-section-area")
    e_idx = ah.find("testimonial1-section-area")
    if s_idx != -1 and e_idx != -1:
        for pm in re.finditer(r"<p[^>]*>(.*?)</p>", ah[s_idx:e_idx], re.I | re.S):
            txt = clean_text(pm.group(1))
            if len(txt) > 40 and txt not in about_paragraphs:
                about_paragraphs.append(txt)

# Gallery images
gallery_items = [
    {"src": "assets/images/gallery/gallery.jpg", "alt": "Precast Concrete Manufacturing Yard - SHRI INFRATECH PRODUCTS", "caption": "Precast Manufacturing & Stockyard Facility", "category": "Benches & Outdoor"},
    {"src": "assets/images/gallery/gallery1.webp", "alt": "Kerb Stone Manufacturers in Chennai", "caption": "Precast Kerb Stones Ready for Dispatch", "category": "Kerb Stones & Paving"},
    {"src": "assets/images/gallery/gallery2.webp", "alt": "Precast Concrete Products Chennai", "caption": "Precision Moulded Precast Concrete Units", "category": "Drainage & Chambers"},
    {"src": "assets/images/gallery/gallery3.webp", "alt": "Precast Compound Wall Manufacturers in Chennai", "caption": "Heavy-Duty Precast Wall & Slab Range", "category": "Compound Walls & Fencing"},
    {"src": "assets/images/gallery/gallery4.webp", "alt": "Garden Bench Manufacturers in Chennai", "caption": "Outdoor Concrete Park & Garden Benches", "category": "Benches & Outdoor"},
    {"src": "assets/images/gallery/img15.webp", "alt": "Precast Chamber Manufacturers in Chennai", "caption": "Precast Chambers & Drainage Covers", "category": "Drainage & Chambers"},
    {"src": "assets/images/products/img.webp", "alt": "Precast Compound Wall Manufacturers in Chennai", "caption": "Precast Compound Wall Installation", "category": "Compound Walls & Fencing"},
    {"src": "assets/images/products/img1.webp", "alt": "Precast Concrete Slab Manufacturers in Chennai", "caption": "Precast Concrete Slabs", "category": "Compound Walls & Fencing"},
    {"src": "assets/images/products/img2.webp", "alt": "Garden Bench Manufacturers in Chennai", "caption": "Garden Concrete Bench", "category": "Benches & Outdoor"},
    {"src": "assets/images/products/img3.webp", "alt": "Manhole Cover and Frame Manufacturers in Chennai", "caption": "Manhole Covers & Frame", "category": "Drainage & Chambers"},
    {"src": "assets/images/products/img4.webp", "alt": "Well Ring Manufacturers in Chennai", "caption": "RCC Well Rings", "category": "Drainage & Chambers"},
    {"src": "assets/images/products/img5.webp", "alt": "Kerb Stone Manufacturers in Chennai", "caption": "Highway & Road Kerb Stones", "category": "Kerb Stones & Paving"}
]

client_logos = []
for i in range(1, 15):
    rel = f"assets/images/clients/{i}.webp"
    if (ROOT / rel).exists():
        client_logos.append({
            "src": rel,
            "alt": f"Esteemed Customer Logo {i} - SHRI INFRATECH PRODUCTS"
        })

site_data = {
    "brand": {
        "name": "SHRI INFRATECH PRODUCTS",
        "tagline": "Kerb Stone Manufacturers in Chennai",
        "phoneDisplay": "+91 72999 30079",
        "phoneHref": "tel:+917299930079",
        "whatsappNumber": "917299930079",
        "whatsappDefault": "https://wa.me/917299930079?text=Hello%20Shri%20Infratech%20Products%2C%20I%20would%20like%20to%20enquire%20about%20your%20precast%20concrete%20products.",
        "email": "shriinfratechproducts@gmail.com",
        "address": "S NO 281, GROUND FLOOR, OWN, PASIKAPURAM ROAD GURUVOYAL, Alamathi, Chennai, Thiruvallur, Tamilnadu -600052.",
        "facebook": "https://www.facebook.com/100088080233533/about/",
        "instagram": "https://www.instagram.com/shriprecastindustries?jplx=ajVkaDk4bTJvcGdu",
        "googleMaps": "https://maps.google.com/maps?cid=8388588711746850995",
        "googleMapsEmbed": "https://www.google.com/maps?q=S+NO+281,+Pasikapuram+Road,+Guruvoyal,+Alamathi,+Chennai,+Tamil+Nadu+600052&output=embed",
        "logo": "assets/images/logo/logo.webp",
        "favicon": "assets/images/logo/fav-icon.ico"
    },
    "aboutParagraphs": about_paragraphs,
    "products": products,
    "gallery": gallery_items,
    "clients": client_logos,
    "imageDims": image_dims
}

out_path = ROOT / "scripts" / "site-data.json"
out_path.write_text(json.dumps(site_data, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"Wrote {out_path} ({len(products)} products, {len(client_logos)} client logos, {len(image_dims)} images measured)")
