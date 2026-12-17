#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SITE_ORIGIN = "https://www.kairosia.digital";
const BUILD_VERSION = "20261217-holiday-v5";
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/og-kairos.jpg`;

// Seasonal Winter Tech motif toggle — set enabled: false to remove all holiday elements in 1 line.
const HOLIDAY_MODE = {
  enabled: true,
  expiresAt: "2027-01-07T00:00:00+01:00"
};
// Add verified official external profile URLs (LinkedIn, Turistec, ParcBit, Crunchbase, GBP) when active.
const OFFICIAL_SAME_AS = [
  "https://www.crunchbase.com/organization/kair%C3%B3s-ia",
  "https://www.youtube.com/@kairosiadigital",
  "https://www.linkedin.com/company/kairos-ia-agentic-solutions/"
];

function buildOrganizationSchema(lang, description) {
  const org = {
    "@type": "Organization",
    "@id": `${SITE_ORIGIN}/#organization`,
    "name": "Kairós IA",
    "alternateName": ["Kairós IA y Kaito", "Kairos IA"],
    "url": `${SITE_ORIGIN}/`,
    "logo": `${SITE_ORIGIN}/logo2.png`,
    "image": DEFAULT_OG_IMAGE,
    "email": "info@kairosia.digital",
    "telephone": "+34695420273",
    "description": description,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Palma de Mallorca",
      "addressRegion": "Illes Balears",
      "addressCountry": "ES"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 39.5696,
      "longitude": 2.6502
    },
    "areaServed": [
      { "@type": "City", "name": "Palma de Mallorca" },
      { "@type": "AdministrativeArea", "name": "Illes Balears" },
      { "@type": "Country", "name": "España" }
    ],
    "knowsAbout": lang === "en"
      ? [
          "Enterprise data governance",
          "Intelligent document automation",
          "Enterprise AI governance",
          "Enterprise AI agents",
          "ERP, PMS & CRM integration",
          "Hotel back-office operations"
        ]
      : [
          "Gobierno del dato",
          "Automatización documental",
          "Gobierno de la IA empresarial",
          "Agentes de IA empresarial",
          "Integración con ERP, PMS y CRM",
          "Back-office hotelero"
        ],
    "contactPoint": [
      {
        "@type": "ContactPoint",
        "telephone": "+34695420273",
        "email": "info@kairosia.digital",
        "contactType": "sales",
        "areaServed": "ES",
        "availableLanguage": ["es", "en"]
      },
      {
        "@type": "ContactPoint",
        "telephone": "+34619920747",
        "email": "info@kairosia.digital",
        "contactType": "sales",
        "areaServed": "ES",
        "availableLanguage": ["es", "en"]
      }
    ]
  };
  if (OFFICIAL_SAME_AS.length) {
    org.sameAs = OFFICIAL_SAME_AS;
  }
  return org;
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8").replace(/^\uFEFF/, "");
}

function loadSiteConstants() {
  const src = readText("js/site.js");
  const textsBlock = src.match(/const DEFAULT_TEXTS = \{[\s\S]*?\n\};/);
  const uiBlock = src.match(/const DEFAULT_UI = \{[\s\S]*?\n\};/);
  const aboutBlock = src.match(/const DEFAULT_ABOUT = \{[\s\S]*?\n\};/);
  const iconsBlock = src.match(/const SVG_ICONS = \{[\s\S]*?\n\};/);
  if (!textsBlock || !uiBlock || !aboutBlock || !iconsBlock) {
    throw new Error("Could not extract site constants from js/site.js");
  }
  const code = `
    ${textsBlock[0]}
    ${uiBlock[0]}
    ${aboutBlock[0]}
    ${iconsBlock[0]}
    ({ DEFAULT_TEXTS, DEFAULT_UI, DEFAULT_ABOUT, SVG_ICONS });
  `;
  return vm.runInNewContext(code, {});
}

function loadBlogData() {
  const postsCtx = { window: {} };
  vm.runInNewContext(readText("blog/posts.js"), postsCtx);
  const allPosts = Array.isArray(postsCtx.window.KAIROS_BLOG_POSTS)
    ? postsCtx.window.KAIROS_BLOG_POSTS.filter((p) => p.published === true)
    : [];
  const posts = [...allPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const blogSrc = readText("blog/blog.js");
  const tagOrderMatch = blogSrc.match(/const tagOrder = \[[\s\S]*?\];/);
  const tagLabelsMatch = blogSrc.match(/const tagLabels = \{[\s\S]*?\n  \};/);
  const uiMatch = blogSrc.match(/const ui = \{[\s\S]*?\n  \};/);
  if (!tagOrderMatch || !tagLabelsMatch || !uiMatch) {
    throw new Error("Could not extract blog constants from blog/blog.js");
  }
  const blogMeta = vm.runInNewContext(
    `${tagOrderMatch[0]}\n${tagLabelsMatch[0]}\n${uiMatch[0]}\n({ tagOrder, tagLabels, ui });`,
    {}
  );
  return { posts, ...blogMeta };
}

function loadLegalData() {
  const ctx = { window: {} };
  vm.runInNewContext(readText("js/legal-translations.js"), ctx);
  const enLegal = ctx.window.KAIROS_LEGAL_TRANSLATIONS || {};

  function extractSpanishMain(relPath) {
    const html = readText(relPath);
    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || "";
    const description = (html.match(/<meta name="description" content="([^"]+)">/) || [])[1] || "";
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/);
    return { title, description, html: mainMatch ? mainMatch[1].trim() : "" };
  }

  return {
    es: {
      "terminos.html": extractSpanishMain("terminos.html"),
      "privacidad.html": extractSpanishMain("privacidad.html")
    },
    en: enLegal
  };
}

function mergeDeep(base, override) {
  if (Array.isArray(base)) return Array.isArray(override) ? override : base;
  if (!base || typeof base !== "object") return override ?? base;
  const result = { ...base };
  if (!override || typeof override !== "object") return result;
  Object.keys(override).forEach((key) => {
    result[key] = key in base ? mergeDeep(base[key], override[key]) : override[key];
  });
  return result;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function emphasizeLeadingBrand(value, brand) {
  const text = String(value ?? "");
  if (!text.startsWith(brand)) return escapeHtml(text);
  return `<strong>${escapeHtml(brand)}</strong>${escapeHtml(text.slice(brand.length))}`;
}

function emphasizeBrands(value) {
  return escapeHtml(value)
    .replaceAll("Kairós IA", "<strong>Kairós IA</strong>")
    .replaceAll("Kaito", "<strong>Kaito</strong>");
}

function cssNumber(value, fallback, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function cssLength(value, fallback) {
  const text = String(value ?? "").trim();
  return /^-?\d+(\.\d+)?(px|rem|em|%)$/.test(text) ? text : fallback;
}

function assetUrl(relPath) {
  const clean = String(relPath || "").replace(/^\.\.\//, "").replace(/^\/+/, "");
  return `/${escapeHtml(clean)}?v=${BUILD_VERSION}`;
}

function langPrefix(lang) {
  return lang === "en" ? "/en" : "";
}

function routePath(lang, subPath) {
  const clean = subPath.replace(/^\/+/, "");
  if (!clean) return lang === "en" ? "/en/" : "/";
  return `${langPrefix(lang)}/${clean}`;
}

function canonicalUrl(lang, subPath) {
  return `${SITE_ORIGIN}${routePath(lang, subPath)}`;
}

function copyRecursive(srcRel, destRel = srcRel) {
  const src = path.join(ROOT, srcRel);
  const dest = path.join(DIST, destRel);
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(srcRel, entry), path.join(destRel, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function writeOut(distRelPath, content) {
  const full = path.join(DIST, distRelPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function main() {
  const t0 = Date.now();
  const { DEFAULT_TEXTS, DEFAULT_UI, DEFAULT_ABOUT, SVG_ICONS } = loadSiteConstants();
  const blogData = loadBlogData();
  const legalData = loadLegalData();

  const textsByLang = {
    es: mergeDeep(DEFAULT_TEXTS, JSON.parse(readText("textos.txt"))),
    en: mergeDeep(DEFAULT_TEXTS, JSON.parse(readText("textos-en.txt")))
  };
  textsByLang.es.about = DEFAULT_ABOUT;

  function uiOf(lang) {
    return mergeDeep(DEFAULT_UI, textsByLang[lang].ui || {});
  }

  function icon(name, className = "") {
    const iconName = String(name || "check_circle");
    const paths = SVG_ICONS[iconName] || SVG_ICONS.check_circle;
    const extraClass = className ? ` ${escapeHtml(className)}` : "";
    return `<svg class="svg-icon${extraClass}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths}</svg>`;
  }

  function chipList(items) {
    return (items || []).map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join("");
  }

  function paragraphs(items, fallback = "") {
    const list = Array.isArray(items) && items.length ? items : [fallback].filter(Boolean);
    return list.map((item) => {
      const formatted = escapeHtml(item).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      return `<p>${formatted}</p>`;
    }).join("");
  }

  function benefitFlipCard(item, index, lang) {
    const ui = uiOf(lang);
    const number = item.number || String(index + 1).padStart(2, "0");
    const title = item.title || item.text || "";
    const backTitle = item.backTitle || title;
    const description = item.description || item.text || "";
    return `
      <article class="benefit-card" tabindex="0" role="button" aria-pressed="false" aria-label="${escapeHtml(title)}. ${escapeHtml(ui.aria.benefitDetailSuffix)}" data-benefit-card>
        <div class="benefit-card-inner">
          <div class="benefit-face benefit-front">
            <span class="benefit-number">${escapeHtml(number)}</span>
            <span class="benefit-icon">${icon(item.icon || "check_circle")}</span>
            <h3>${escapeHtml(title)}</h3>
            ${icon("screen_rotation", "flip-indicator")}
          </div>
          <div class="benefit-face benefit-back">
            <span class="benefit-number">${escapeHtml(number)}</span>
            <h3>${escapeHtml(backTitle)}</h3>
            <p>${escapeHtml(description)}</p>
          </div>
        </div>
      </article>
    `;
  }

  function benefitGrid(items, lang) {
    return `<div class="benefit-grid">${(items || []).map((item, i) => benefitFlipCard(item, i, lang)).join("")}</div>`;
  }

  function pageHref(slugPath) {
    if (!slugPath) return "contacto.html";
    return String(slugPath).replace(/(?:^|\/)index\.html$/, (m) => (m.startsWith("/") ? "/" : ""));
  }

  const HOLIDAY_SNOWFLAKE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5"/></svg>`;

  function renderHolidayBanner(lang) {
    if (!HOLIDAY_MODE.enabled) return "";
    const isEn = lang === "en";
    const textHtml = isEn
      ? `<strong>Season’s Greetings</strong> and a prosperous 2027 from the Kairós IA team`
      : `<strong>Felices Fiestas</strong> y próspero 2027 de parte de todo el equipo de Kairós IA`;
    const dismissLabel = isEn ? "Dismiss holiday banner" : "Cerrar aviso navideño";
    return `<div class="holiday-banner" role="region" aria-label="${escapeHtml(isEn ? "Holiday greeting" : "Felicitación navideña")}">
      <div class="holiday-banner-inner">
        <span class="holiday-banner-icon" aria-hidden="true">${HOLIDAY_SNOWFLAKE_SVG}</span>
        <p class="holiday-banner-text">${textHtml}</p>
        <button type="button" class="holiday-banner-close" data-holiday-dismiss aria-label="${escapeHtml(dismissLabel)}" title="${escapeHtml(dismissLabel)}">&times;</button>
      </div>
    </div>`;
  }

  function renderHolidayLogoAccent() {
    if (!HOLIDAY_MODE.enabled) return "";
    return `<svg class="holiday-logo-accent" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <g transform="rotate(-14 14 14)">
            <path d="M6 19C7.5 11.5 12.5 6.5 19.5 5.5C18.2 9.2 19.2 14.5 21 18.5H6Z" fill="#dc2626" stroke="#991b1b" stroke-width="1"/>
            <rect x="4.5" y="17.5" width="18" height="4.2" rx="2.1" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
            <circle cx="21" cy="6.2" r="2.6" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
          </g>
        </svg>`;
  }

  function renderHolidaySanta(lang) {
    if (!HOLIDAY_MODE.enabled) return "";
    const label = lang === "en"
      ? "Click Santa to drop a gift"
      : "Haz clic en Papá Noel para lanzar un regalo";
    return `<div class="holiday-santa" data-holiday-santa role="button" tabindex="-1" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">
      <svg viewBox="0 0 220 68" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <g class="holiday-santa-sparkle">
          <path d="M10 39L11.4 42.4L14.8 43.8L11.4 45.2L10 48.6L8.6 45.2L5.2 43.8L8.6 42.4Z" fill="#f5d08a"/>
          <path d="M26 27L27 29.5L29.5 30.5L27 31.5L26 34L25 31.5L22.5 30.5L25 29.5Z" fill="#38bdf8"/>
          <circle cx="19" cy="48" r="1.8" fill="#65d3d6"/>
          <circle cx="34" cy="42" r="1.5" fill="#f5d08a"/>
          <circle cx="7" cy="29" r="1.3" fill="#38bdf8"/>
        </g>
        <path d="M88 37L136 33M94 39L180 25" stroke="#94a3b8" stroke-width="1.15" stroke-linecap="round"/>
        <g>
          <path d="M40 55H98C105 55 110 50 111 44" stroke="#d97706" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M56 55V48M88 55V48" stroke="#f5d08a" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="60" cy="34" rx="7.5" ry="9" fill="#b91c1c"/>
          <path d="M55 26H64" stroke="#f5d08a" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="74" cy="24" r="4.8" fill="#fde68a"/>
          <path d="M67 39C67 31.5 70 28 75 28C80 28 83 32 83 39Z" fill="#dc2626"/>
          <path d="M69 22.5C71 17 76 15.5 81 17.5L78 22.5Z" fill="#dc2626"/>
          <rect x="68.5" y="21.5" width="11" height="2.6" rx="1.3" fill="#ffffff"/>
          <circle cx="82.2" cy="18.2" r="1.8" fill="#ffffff"/>
          <path d="M71 26C73 29.5 78.5 29.5 80 26Z" fill="#ffffff"/>
          <path d="M46 31C50 45 58 49 74 49H94C100 49 104 44 104 38H84C77 38 73 41 67 41C58 41 53 35 50 28Z" fill="#dc2626" stroke="#991b1b" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M50 30C55 36 60 39 67 39H103" stroke="#f5d08a" stroke-width="1.4" stroke-linecap="round"/>
        </g>
        <g transform="translate(116 14)">
          <path d="M8 25C13 21 22 21 28 24L34 15L39 14L41 16L36 20L32 28C28 31 18 32 10 30Z" fill="#475569"/>
          <path d="M12 29L4 37M16 30L12 39M28 29L35 37M31 28L39 33M9 25L5 22" stroke="#475569" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M35 14L33 6M33 10L29 8M33 9L37 7M38 14L39 7M39 10L43 8" stroke="#64748b" stroke-width="1.4" stroke-linecap="round"/>
        </g>
        <g transform="translate(159 7)">
          <path d="M8 25C13 21 22 21 28 24L34 15L39 14L42 16.5L36 20L32 28C28 31 18 32 10 30Z" fill="#1e293b"/>
          <path d="M12 29L4 37M16 30L12 39M28 29L35 37M31 28L40 33M9 25L5 22" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M35 14L33 5M33 9.5L29 7.5M33 8.5L37 6.5M38 14L39 6.5M39 9.5L43 7.5" stroke="#334155" stroke-width="1.45" stroke-linecap="round"/>
          <circle cx="42.5" cy="16.5" r="3.4" fill="#fca5a5" fill-opacity="0.55"/>
          <circle cx="42.5" cy="16.5" r="2.1" fill="#ef4444"/>
        </g>
      </svg>
    </div>`;
  }

  function renderHeader(lang, texts) {
    const ui = uiOf(lang);
    const p = langPrefix(lang);
    const useCaseLinks = (texts.useCases || [])
      .map((item) => `<a href="${p}/${pageHref(item.slug)}">${escapeHtml(item.title)}</a>`)
      .join("");
    const casesHeading = lang === "en" ? "Use cases" : "Casos de uso";
    const assistantLabel = lang === "en" ? "Intelligent Platform" : "Plataforma Inteligente";

    return `${renderHolidayBanner(lang)}<header class="site-header">
      <nav class="nav" aria-label="${escapeHtml(ui.aria.mainNav)}">
        <a class="brand" href="${p}/" aria-label="${escapeHtml(texts.common.brand)}">
          ${renderHolidayLogoAccent()}<img src="/logo2.png?v=${BUILD_VERSION}" alt="${escapeHtml(texts.common.brand)}">
          <span>${escapeHtml(texts.common.brand)}</span>
        </a>
        <button class="mobile-menu-toggle" type="button" aria-label="${escapeHtml(ui.aria.openMenu)}" data-open-label="${escapeHtml(ui.aria.openMenu)}" data-close-label="${escapeHtml(ui.aria.closeMenu)}" aria-expanded="false"><span class="menu-glyph" aria-hidden="true">☰</span></button>
        <div class="nav-links">
          <a href="${p}/">${escapeHtml(ui.nav.home)}</a>
          <div class="nav-dropdown" data-what-does-menu>
            <button class="nav-dropdown-toggle" type="button" aria-expanded="false" aria-controls="what-does-menu-panel-0"><span data-does-label>${escapeHtml(ui.nav.does)}</span><span class="nav-dropdown-caret" aria-hidden="true">⌄</span></button>
            <div class="nav-dropdown-panel" id="what-does-menu-panel-0">
              <a class="nav-dropdown-primary" href="${p}/#casos-de-uso" data-assistant-link>${escapeHtml(assistantLabel)}</a>
              <span class="nav-dropdown-heading" data-cases-label>${escapeHtml(casesHeading)}</span>
              <div class="nav-dropdown-cases" data-case-links>${useCaseLinks}</div>
            </div>
          </div>
          <a href="${p}/kaito/" data-nav-kaito>${escapeHtml(ui.nav.kaito)}</a>
          <a href="${p}/#beneficios">${escapeHtml(ui.nav.benefits)}</a>
          <a href="${p}/blog/" data-nav-blog>${escapeHtml(ui.nav.blog)}</a>
          <a href="${p}/contacto.html">${escapeHtml(ui.nav.demo)}</a>
          <div class="language-switcher" data-language-switcher>
            <button type="button" data-lang-choice="es" aria-label="Ver web en español"${lang === "es" ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"'}>ES</button>
            <button type="button" data-lang-choice="en" aria-label="View website in English"${lang === "en" ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"'}>EN</button>
          </div>
        </div>
      </nav>
    </header>`;
  }

  function renderFooter(lang, texts) {
    const ui = uiOf(lang);
    const p = langPrefix(lang);
    const holidayNote = HOLIDAY_MODE.enabled
      ? `\n          <span class="holiday-footer-note">${HOLIDAY_SNOWFLAKE_SVG}<span>${escapeHtml(lang === "en" ? "Season’s Greetings · 2026–2027" : "Felices Fiestas · 2026–2027")}</span></span>`
      : "";
    return `<footer class="footer">
      <div class="container">
        <div class="footer-meta">
          <span class="footer-copy">${escapeHtml(texts.common.footerCopy)}</span>
          <address class="footer-location">Palma de Mallorca · Illes Balears</address>${holidayNote}
        </div>
        <nav class="footer-links" aria-label="${escapeHtml(ui.aria.legalNav)}">
          <a href="${p}/quienes-somos.html">${escapeHtml(ui.footer.about)}</a>
          <a href="${p}/agentes-ia-empresas-mallorca/">${lang === "en" ? "AI Agents Mallorca" : "Agentes IA Mallorca"}</a>
          <a href="${p}/soluciones/inteligencia-artificial-hoteles-mallorca/">${lang === "en" ? "Hotels" : "Hoteles"}</a>
          <a href="${p}/soluciones/digitalizacion-automatica-albaranes-ia/">${lang === "en" ? "AI Delivery Notes" : "Albaranes IA"}</a>
          <a href="${p}/ethic-by-design.html" data-footer-ethic>${escapeHtml(ui.footer.ethic)}</a>
          <a href="${p}/terminos.html" data-footer-terms>${escapeHtml(ui.footer.terms || texts.common.termsLabel)}</a>
          <a href="${p}/privacidad.html" data-footer-privacy>${escapeHtml(ui.footer.privacy || texts.common.privacyLabel)}</a>
        </nav>
      </div>
    </footer>`;
  }

  function renderPageShell({
    lang,
    subPath,
    title,
    description,
    ogType = "website",
    ogImage = DEFAULT_OG_IMAGE,
    publishedTime = "",
    noindex = false,
    preloadHero = false,
    includeBlogAssets = false,
    jsonLd = null,
    mainHtml,
    texts
  }) {
    const esUrl = canonicalUrl("es", subPath);
    const enUrl = canonicalUrl("en", subPath);
    const selfUrl = lang === "en" ? enUrl : esUrl;
    const ogLocale = lang === "en" ? "en_GB" : "es_ES";

    const holidayHtmlAttr = HOLIDAY_MODE.enabled
      ? ` data-holiday-expires="${escapeHtml(HOLIDAY_MODE.expiresAt)}"`
      : "";

    return `<!DOCTYPE html>
<html lang="${lang}"${holidayHtmlAttr}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">\n  <link rel="canonical" href="${escapeHtml(selfUrl)}">`}
  <meta name="geo.region" content="ES-PM">
  <meta name="geo.placename" content="Palma de Mallorca">
  <meta name="geo.position" content="39.5696;2.6502">
  <meta name="ICBM" content="39.5696, 2.6502">
  <link rel="alternate" hreflang="es" href="${escapeHtml(esUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(esUrl)}">
  <link rel="alternate" type="text/plain" title="LLMs Context" href="${SITE_ORIGIN}/llms.txt">
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:site_name" content="Kairós IA">
  <meta property="og:locale" content="${ogLocale}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(selfUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  ${publishedTime ? `<meta property="article:published_time" content="${escapeHtml(publishedTime)}">` : ""}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  ${preloadHero ? `<link rel="preload" as="image" href="${assetUrl("assets/hero-principal.webp")}">` : ""}
  <link rel="stylesheet" href="/_external/fonts.googleapis.com/css2__174028bd7d.css">
  <link rel="stylesheet" href="/css/styles.css?v=${BUILD_VERSION}">
  <link rel="stylesheet" href="/css/current-design.css?v=${BUILD_VERSION}">
  ${includeBlogAssets ? `<link rel="stylesheet" href="/css/blog.css?v=${BUILD_VERSION}">` : ""}
  ${HOLIDAY_MODE.enabled ? `<link rel="stylesheet" href="/css/holiday.css?v=${BUILD_VERSION}">\n  <script src="/js/holiday.js?v=${BUILD_VERSION}"></script>` : ""}
  <link rel="icon" href="/favicon.ico?v=${BUILD_VERSION}" sizes="any">
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png?v=${BUILD_VERSION}">
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png?v=${BUILD_VERSION}">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=${BUILD_VERSION}">
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
</head>
<body data-root="" data-prerendered="true" data-page-lang="${lang}">
  <div class="page-shell">
    ${HOLIDAY_MODE.enabled ? '<div class="holiday-snow" aria-hidden="true"></div>\n    ' : ""}${renderHolidaySanta(lang)}${renderHeader(lang, texts)}
    ${mainHtml}
    ${renderFooter(lang, texts)}
  </div>
  <script src="/js/site.js?v=${BUILD_VERSION}"></script>
  <script defer src="/js/analytics.js?v=${BUILD_VERSION}"></script>
  ${includeBlogAssets ? `<script src="/blog/posts.js?v=${BUILD_VERSION}"></script>\n  <script src="/blog/blog.js?v=${BUILD_VERSION}"></script>` : ""}
</body>
</html>
`;
  }

  function renderHomeMain(lang, texts) {
    const h = texts.home;
    const k = texts.kaito;
    const ui = uiOf(lang);
    const p = langPrefix(lang);
    const visibleCases = (texts.useCases || []).filter((item) => item.id !== "informacion-decision");

    const useCaseCards = visibleCases.map((item) => {
      const href = `${p}/${pageHref(item.slug)}`;
      const ctaText = item.ctaText || "Ver caso de uso";
      return `
        <article class="use-case-card">
          <span class="num">${escapeHtml(item.number)}</span>
          <div class="use-case-icon">${icon(item.icon || "hub")}</div>
          <h3>${escapeHtml(item.title)}</h3>
          <p class="use-case-microclaim">${escapeHtml(item.cardText || item.microclaim)}</p>
          <a class="use-case-link" href="${escapeHtml(href)}">
            <span>${escapeHtml(ctaText)}</span>
            ${icon("arrow_forward")}
          </a>
        </article>
      `;
    }).join("");

    const kaitoCards = (h.kaitoCards || k.examples || []).map((example, index) => `
      <article class="use-case-card">
        <span class="num">${String(index + 1).padStart(2, "0")}</span>
        <div class="use-case-icon">${icon(["query_stats", "monitoring", "timer"][index] || "psychology")}</div>
        <h3>${escapeHtml(example.title)}</h3>
        <p class="use-case-microclaim">${escapeHtml(example.text || example.prompts?.[0])}</p>
        <a class="use-case-link" href="${p}/kaito/">
          <span>${escapeHtml(h.kaitoSectionButton)}</span>
          ${icon("arrow_forward")}
        </a>
      </article>
    `).join("");

    return `<main data-page="home">
      <section id="producto" class="hero">
        <div class="container hero-grid">
          <div>
            <span class="eyebrow">${escapeHtml(h.heroEyebrow)}</span>
            <h1 class="joint-hero-title">
              <span>${escapeHtml(h.heroTitleLine1 || h.heroTitle)}</span>
              ${h.heroTitleLine2 ? `<span>${escapeHtml(h.heroTitleLine2)}</span>` : ""}
            </h1>
            ${h.heroStatement ? `<p class="hero-statement"><strong>${escapeHtml(h.heroStatement)}</strong></p>` : ""}
            <p class="lead">${emphasizeBrands(h.heroLead)}</p>
            ${h.heroExample ? `<p class="lead hero-example"><strong><em>“${escapeHtml(h.heroExample)}${h.heroExampleEmphasis ? ` ${escapeHtml(h.heroExampleEmphasis)}` : ""}”</em></strong></p>` : ""}
            <div class="button-row">
              <a class="btn" href="${p}/contacto.html?origen=home-hero" data-track-cta="home_hero_demo">${icon("calendar_month")}${escapeHtml(h.primaryButton)}</a>
              <a class="btn secondary" href="${p}/soluciones/inteligencia-artificial-hoteles-mallorca/" data-track-cta="home_hero_hotels">${icon("arrow_forward")}${escapeHtml(h.secondaryButton)}</a>
            </div>
          </div>
          <div class="hero-visual" aria-label="${escapeHtml(ui.aria.heroVisual)}">
            <div class="tech-card assistant-panel">
              <span class="corner-b"></span><span class="corner-c"></span>
              <div class="assistant-screen video-screen">
                <video class="hero-video" data-intro-video controls playsinline preload="metadata" controlslist="nodownload" poster="${assetUrl("assets/hero-principal.webp")}" aria-label="${escapeHtml(ui.aria.heroVideo)}">
                  <source src="${assetUrl("assets/videos/video-home-kairos.mp4")}" type="video/mp4">
                </video>
              </div>
              ${h.heroVideoCta ? `<p class="hero-video-cta">${escapeHtml(h.heroVideoCta)}</p>` : ""}
            </div>
          </div>
        </div>
      </section>

      ${Array.isArray(h.dualCards) && h.dualCards.length ? `
        <section id="propuesta-dual" class="section-tight home-dual-section">
          <div class="container">
            <div class="home-dual-grid">
              ${h.dualCards.map((card, idx) => `
                <article class="home-dual-card${idx === 1 ? " home-dual-card--kaito" : ""}">
                  <span class="home-dual-badge">${escapeHtml(card.badge)}</span>
                  <h2>${escapeHtml(card.title)}</h2>
                  <p>${escapeHtml(card.text)}</p>
                  <a class="use-case-link" href="${p}/${escapeHtml(card.subPath)}" data-track-cta="${escapeHtml(card.trackId || "home_dual")}">
                    <span>${escapeHtml(card.cta)}</span>${icon("arrow_forward")}
                  </a>
                </article>
              `).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section id="que-es-kairos" class="section">
        <div class="container">
          <span id="casos-de-uso" class="section-anchor" aria-hidden="true"></span>
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(h.useCasesEyebrow)}</span>
            <h2>${escapeHtml(h.useCasesTitle)}</h2>
            ${h.useCasesIntroTitle ? `<p class="section-copy use-cases-intro-copy">${escapeHtml(h.useCasesIntroTitle)}</p>` : ""}
            ${h.useCasesIntroText ? `<p class="section-copy use-cases-intro-copy">${escapeHtml(h.useCasesIntroText)}</p>` : ""}
            ${h.useCasesSubtitle ? `<p class="section-copy">${escapeHtml(h.useCasesSubtitle)}</p>` : ""}
            ${h.useCasesClaim ? `<p class="section-claim">${escapeHtml(h.useCasesClaim)}</p>` : ""}
          </div>
          <div class="use-case-grid">${useCaseCards}</div>
        </div>
      </section>

      <section id="que-hace-kaito" class="section kaito-home-section">
        <div class="container">
          <div class="section-head kaito-home-head">
            <span class="eyebrow">${escapeHtml(h.kaitoSectionEyebrow)}</span>
            <h2>${escapeHtml(h.kaitoSectionTitle)}</h2>
            <p class="lead">${emphasizeLeadingBrand(h.kaitoSectionLead, "Kaito")}</p>
          </div>
          <div class="use-case-grid">${kaitoCards}</div>
          <div class="kaito-home-actions">
            <a class="btn secondary" href="${p}/kaito/">${icon("arrow_forward")}${escapeHtml(h.kaitoSectionButton)}</a>
          </div>
        </div>
      </section>

      <section id="beneficios" class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(h.benefitsEyebrow)}</span>
            <h2>${escapeHtml(h.benefitsTitle)}</h2>
          </div>
          ${benefitGrid(texts.benefits, lang)}
        </div>
      </section>

      <section id="recursos-y-faq" class="section home-seo-section">
        <div class="container">
          ${blogData.posts.length ? `
            <div class="section-head">
              <span class="eyebrow">${escapeHtml(h.resourcesEyebrow || (lang === "en" ? "Applied knowledge" : "Conocimiento aplicado"))}</span>
              <h2>${escapeHtml(h.resourcesTitle || (lang === "en" ? "Featured applied AI resources" : "Recursos destacados de IA aplicada"))}</h2>
            </div>
            <div class="home-resources-grid">
              ${blogData.posts.filter((post) => !post.slug.includes("odoo")).slice(0, 3).map((post) => {
                const pc = post.content[lang] || post.content.es;
                const readCta = lang === "en" ? "Read guide" : "Leer guía";
                return `
                  <article class="home-resource-card">
                    <span class="home-resource-meta">${escapeHtml(blogTagLabel(post.category, lang))} · ${escapeHtml(pc.readingTime || "")}</span>
                    <h3>${escapeHtml(pc.title)}</h3>
                    <p>${escapeHtml(pc.excerpt)}</p>
                    <a class="use-case-link" href="${p}/blog/${escapeHtml(post.slug)}/">
                      <span>${escapeHtml(readCta)}</span>
                      ${icon("arrow_forward")}
                    </a>
                  </article>
                `;
              }).join("")}
            </div>
          ` : ""}
          ${Array.isArray(h.faqItems) && h.faqItems.length ? `
            <div class="section-head home-faq-head">
              <span class="eyebrow">${escapeHtml(h.faqEyebrow || "FAQ")}</span>
              <h2>${escapeHtml(h.faqTitle || "")}</h2>
            </div>
            <div class="home-faq-list">
              ${h.faqItems.map((item, idx) => `
                <details class="home-faq-item"${idx === 0 ? " open" : ""}>
                  <summary>${escapeHtml(item.question)}</summary>
                  <p>${escapeHtml(item.answer)}</p>
                </details>
              `).join("")}
            </div>
          ` : ""}
        </div>
      </section>

      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${lang === "en" ? "INTERACTIVE 2D CHALLENGE · 60 SECONDS" : "RETO INTERACTIVO 2D · 60 SEGUNDOS"}</span>
            <h2>${lang === "en" ? "Put Kairós &amp; Kaito to the test" : "Pon a prueba a Kairós y Kaito en directo"}</h2>
            <p class="cta-copy">${lang === "en"
              ? "Sort invoices, delivery notes and contracts before your back-office collapses, catch disguised anomalies and see Kairós IA &amp; Kaito in action."
              : "Clasifica facturas, albaranes y contratos antes de que colapse el back-office, detecta anomalías camufladas y comprueba cómo actúan Kairós IA y Kaito."}</p>
          </div>
          <a class="btn secondary" href="${lang === "en" ? "/juego/?lang=en" : "/juego/"}">${icon("arrow_forward")}${lang === "en" ? "Play Kairós Drop" : "Jugar a Kairós Drop"}</a>
        </div>
      </section>

      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${escapeHtml(h.ctaEyebrow)}</span>
            <h2>${escapeHtml(h.ctaTitle)}</h2>
            ${h.ctaText ? `<p class="cta-copy">${escapeHtml(h.ctaText)}</p>` : ""}
          </div>
          <a class="btn" href="${p}/contacto.html">${icon("arrow_forward")}${escapeHtml(h.ctaButton)}</a>
        </div>
      </section>
    </main>`;
  }

  function renderKaitoMain(lang, texts) {
    const k = texts.kaito;
    const ui = uiOf(lang);
    const p = langPrefix(lang);
    return `<main data-kaito-page>
      <section class="cap-hero kaito-page-hero">
        <div class="container cap-layout kaito-hero-layout">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(k.eyebrow)}</span>
            <h1>${escapeHtml(k.title)}</h1>
            <p class="lead">${escapeHtml(k.lead)}</p>
            <div class="button-row">
              <a class="btn" href="${p}/contacto.html?producto=kaito">${icon("calendar_month")}${escapeHtml(k.primaryButton)}</a>
              <a class="btn secondary" href="${p}/#que-hace-kaito">${icon("arrow_back")}${escapeHtml(texts.home.secondaryButton)}</a>
            </div>
          </div>
          <figure class="kaito-hero-visual">
            <video class="kaito-hero-video" data-intro-video controls playsinline preload="metadata" controlslist="nodownload" poster="${assetUrl("assets/kaito/kaito-dashboard-grupo-nevaro.webp")}" aria-label="${escapeHtml(k.heroVideoAlt)}">
              <source src="${assetUrl("assets/kaito/video-kaito-agente-ia-16x9.mp4")}" type="video/mp4">
            </video>
            ${k.heroVideoCta ? `<figcaption class="hero-video-cta kaito-video-cta">${escapeHtml(k.heroVideoCta)}</figcaption>` : ""}
          </figure>
        </div>
      </section>

      <section class="section kaito-connection-section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(k.connectionEyebrow)}</span>
            <h2>${escapeHtml(k.connectionTitle)}</h2>
            <p class="section-copy">${escapeHtml(k.connectionText)}</p>
          </div>
          <div class="kaito-architecture" aria-label="${escapeHtml(k.connectionTitle)}">
            <aside class="kaito-audience-panel">
              <span class="kaito-architecture-kicker">${escapeHtml(k.architectureAudienceTitle)}</span>
              <div class="kaito-audience-grid">
                ${(k.architectureAreas || []).map((area) => `
                  <article class="kaito-audience-item">
                    <span class="kaito-audience-icon">${icon(area.icon)}</span>
                    <strong>${escapeHtml(area.title)}</strong>
                  </article>
                `).join("")}
              </div>
            </aside>
            <div class="kaito-system-map">
              <div class="kaito-agent-bar">
                <span class="kaito-agent-symbol">${icon("psychology")}</span>
                <div>
                  <strong>${escapeHtml(k.architectureKaitoTitle)}</strong>
                  <span>${escapeHtml(k.architectureKaitoSubtitle)}</span>
                </div>
              </div>
              <article class="kaito-core-card">
                <span class="kaito-core-label">${escapeHtml(k.architectureDataTitle)}</span>
                <h3>${escapeHtml(k.architectureKairosTitle)}</h3>
                <strong>${escapeHtml(k.architectureCapabilitiesTitle)}</strong>
                <div class="kaito-capability-row">
                  ${(k.architectureCapabilities || []).map((capability) => `<span>${escapeHtml(capability)}</span>`).join("")}
                </div>
              </article>
              <div class="kaito-data-flow" aria-hidden="true"><span></span><span></span></div>
              <span class="kaito-apps-label">${escapeHtml(k.architectureAppsTitle)}</span>
              <div class="kaito-apps-grid">
                <article>${icon("apps")}<strong>${escapeHtml(k.architecturePrimaryApps)}</strong></article>
                <article>${icon("device_hub")}<strong>${escapeHtml(k.architectureOtherApps)}</strong></article>
              </div>
            </div>
          </div>
          <div class="kaito-contextual-link kaito-contextual-links">
            <a class="use-case-link" href="${p}/casos-de-uso/informacion-decision/">
              <span>${escapeHtml(ui.kaitoLinks.decisionCase)}</span>
              ${icon("arrow_forward")}
            </a>
            <a class="use-case-link" href="${p}/agentes-ia-empresas-mallorca/">
              <span>${escapeHtml(lang === "en" ? "Enterprise AI Agents in Mallorca" : "Agentes de IA para Empresas en Mallorca")}</span>
              ${icon("arrow_forward")}
            </a>
          </div>
        </div>
      </section>

      <section class="section-tight kaito-examples-section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(k.examplesEyebrow)}</span>
            <h2>${escapeHtml(k.examplesTitle)}</h2>
            <p class="lead">${escapeHtml(k.examplesLead)}</p>
          </div>
          <div class="kaito-example-grid">
            ${(k.examples || []).map((example, index) => `
              <article class="kaito-example-card">
                <span class="num">${String(index + 1).padStart(2, "0")}</span>
                <h3>${escapeHtml(example.title)}</h3>
                <div class="kaito-example-prompts">
                  ${(example.prompts || []).map((prompt) => `<div class="chat-message user"><span>${escapeHtml(prompt)}</span></div>`).join("")}
                </div>
                <p>${escapeHtml(example.text)}</p>
              </article>
            `).join("")}
          </div>
          ${k.managementExampleTitle ? `
            <aside class="kaito-management-example">
              <div class="kaito-management-copy">
                <span class="eyebrow">${escapeHtml(k.managementExampleEyebrow)}</span>
                <h3>${escapeHtml(k.managementExampleTitle)}</h3>
                <p>${escapeHtml(k.managementExampleText)}</p>
              </div>
              <div class="chat-message user kaito-management-prompt"><span>${escapeHtml(k.managementExamplePrompt)}</span></div>
            </aside>
          ` : ""}
        </div>
      </section>

      <section id="gobernabilidad-ia" class="section kaito-governance-section">
        <div class="container">
          <div class="section-head kaito-governance-head">
            <span class="eyebrow">${escapeHtml(k.governanceEyebrow)}</span>
            <h2>${escapeHtml(k.governanceTitle)}</h2>
            <p class="lead">${escapeHtml(k.governanceLead)}</p>
          </div>
          <div class="kaito-governance-panel">
            <div class="kaito-governance-summary">
              <span class="kaito-governance-symbol">${icon("verified_user")}</span>
              <p>${escapeHtml(k.governanceFreedom)}</p>
              <div class="kaito-governance-controls">
                ${(k.governanceControls || []).map((control) => `<span>${icon("check_circle")}${escapeHtml(control)}</span>`).join("")}
              </div>
              <a class="use-case-link kaito-ethic-link" href="${p}/ethic-by-design.html">
                <span>${escapeHtml(ui.kaitoLinks.ethicPage)}</span>
                ${icon("arrow_forward")}
              </a>
            </div>
            <div class="kaito-governance-main">
              <div class="kaito-governance-questions">
                ${(k.governanceQuestions || []).map((question) => `
                  <article class="kaito-governance-question">
                    <span class="kaito-question-icon">${icon("fact_check")}</span>
                    <div>
                      <h3>${escapeHtml(question.title)}</h3>
                      <p>${escapeHtml(question.text)}</p>
                    </div>
                  </article>
                `).join("")}
              </div>
              <div class="kaito-engine-grid">
                ${(k.governanceOptions || []).map((option, index) => `
                  <article class="kaito-engine-card${index === 1 ? " is-coming-soon" : ""}">
                    <div class="kaito-engine-card-head">
                      <span class="kaito-engine-icon">${icon(option.icon)}</span>
                      <span class="kaito-engine-status">${escapeHtml(option.status)}</span>
                    </div>
                    <h3>${escapeHtml(option.title)}</h3>
                    <p>${escapeHtml(option.text)}</p>
                  </article>
                `).join("")}
              </div>
              ${k.governanceScopeNote ? `<p class="kaito-governance-scope">${escapeHtml(k.governanceScopeNote)}</p>` : ""}
            </div>
          </div>
        </div>
      </section>

      ${Array.isArray(k.faqItems) && k.faqItems.length ? `
        <section id="preguntas-frecuentes-kaito" class="section home-resources-section">
          <div class="container">
            <div class="section-head home-faq-head">
              <span class="eyebrow">${escapeHtml(k.faqEyebrow || "FAQ")}</span>
              <h2>${escapeHtml(k.faqTitle || "")}</h2>
            </div>
            <div class="home-faq-list">
              ${k.faqItems.map((item, idx) => `
                <details class="home-faq-item"${idx === 0 ? " open" : ""}>
                  <summary>${escapeHtml(item.question)}</summary>
                  <p>${escapeHtml(item.answer)}</p>
                </details>
              `).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${lang === "en" ? "INTERACTIVE 2D CHALLENGE · 60 SECONDS" : "RETO INTERACTIVO 2D · 60 SEGUNDOS"}</span>
            <h2>${lang === "en" ? "Put Kairós &amp; Kaito to the test" : "Pon a prueba a Kairós y Kaito en directo"}</h2>
            <p class="cta-copy">${lang === "en"
              ? "Sort invoices, delivery notes and contracts before your back-office collapses, catch disguised anomalies and see Kairós IA &amp; Kaito in action."
              : "Clasifica facturas, albaranes y contratos antes de que colapse el back-office, detecta anomalías camufladas y comprueba cómo actúan Kairós IA y Kaito."}</p>
          </div>
          <a class="btn secondary" href="${lang === "en" ? "/juego/?lang=en" : "/juego/"}">${icon("arrow_forward")}${lang === "en" ? "Play Kairós Drop" : "Jugar a Kairós Drop"}</a>
        </div>
      </section>

      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${escapeHtml(k.ctaEyebrow)}</span>
            <h2>${escapeHtml(k.ctaTitle)}</h2>
            <p class="cta-copy">${escapeHtml(k.ctaText)}</p>
          </div>
          <a class="btn" href="${p}/contacto.html?producto=kaito">${icon("arrow_forward")}${escapeHtml(k.ctaButton)}</a>
        </div>
      </section>
    </main>`;
  }

  function renderUseCaseMain(lang, texts, item) {
    const ui = uiOf(lang);
    const labels = ui.useCase;
    const p = langPrefix(lang);
    const items = item.galleryItems;
    const galleryHtml = Array.isArray(items) && items.length
      ? `<section class="section-tight use-case-gallery-section">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">${escapeHtml(item.galleryEyebrow || item.title)}</span>
              <h2>${escapeHtml(item.galleryTitle || labels.galleryTitleFallback)}</h2>
              ${item.galleryIntro ? `<p class="section-copy use-cases-intro-copy">${escapeHtml(item.galleryIntro)}</p>` : ""}
            </div>
            <div class="case-gallery-grid">
              ${items.map((g, index) => {
                const hasImage = Boolean(g.image);
                const imageClass = g.imageClass ? ` class="${escapeHtml(g.imageClass)}"` : "";
                return `
                  <article class="case-gallery-card${hasImage ? "" : " case-gallery-card-summary"}">
                    ${hasImage ? `
                      <figure class="case-gallery-visual">
                        <img${imageClass} src="${assetUrl(g.image)}" alt="${escapeHtml(g.alt || g.title)}" loading="lazy">
                        <figcaption>${escapeHtml(g.caption || g.title)}</figcaption>
                      </figure>
                    ` : ""}
                    <div class="case-gallery-copy">
                      <span class="num">${String(index + 1).padStart(2, "0")}</span>
                      <h3>${escapeHtml(g.title)}</h3>
                      <p class="case-gallery-subtitle">${escapeHtml(g.subtitle)}</p>
                      <p>${escapeHtml(g.description)}</p>
                      ${!hasImage && g.caption ? `<strong>${escapeHtml(g.caption)}</strong>` : ""}
                    </div>
                  </article>
                `;
              }).join("")}
            </div>
          </div>
        </section>`
      : "";

    return `<main data-use-case-page="${escapeHtml(item.id)}">
      <section class="cap-hero">
        <div class="container cap-layout">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(item.number)} / ${escapeHtml(labels.eyebrowSuffix)}</span>
            <h1>${escapeHtml(item.title)}</h1>
            <p class="lead">${escapeHtml(item.microclaim)}</p>
            ${item.capabilitiesNote
              ? `<p class="capabilities-note">${escapeHtml(item.capabilitiesNote)}</p>`
              : `<div class="chip-row">${chipList(item.capabilities)}</div>`}
            <div class="button-row">
              <a class="btn" href="${p}/contacto.html">${icon("calendar_month")}${escapeHtml(texts.common.demoButton)}</a>
              <a class="btn secondary" href="${p}/#casos-de-uso">${icon("arrow_back")}${escapeHtml(texts.home.useCasesEyebrow)}</a>
            </div>
          </div>
          <div id="proceso-combinado" class="cap-visual">
            <div class="k-core">${icon(item.icon || "hub")}</div>
            <span class="eyebrow">${escapeHtml(labels.combinedProcess)}</span>
            <div class="quote-box${item.id === "centralizacion-documental-datos" ? " document-process-copy" : ""}">${paragraphs(item.paragraphs, item.description)}</div>
          </div>
        </div>
      </section>
      ${galleryHtml}
      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${escapeHtml(labels.nextEyebrow)}</span>
            <h2>${escapeHtml(labels.nextTitle)}</h2>
          </div>
          <a class="btn" href="${p}/contacto.html">${icon("arrow_forward")}${escapeHtml(labels.nextButton)}</a>
        </div>
      </section>
    </main>`;
  }

  function renderDemoFormCard(lang, texts, privacyInputId = "privacy-consent", defaultCategory = "") {
    const formLabels = uiOf(lang).form;
    const p = langPrefix(lang);
    return `<aside class="demo-form-card tech-card">
      <span class="corner-b"></span><span class="corner-c"></span>
      <div class="form-head">
        <div>
          <span class="eyebrow">${escapeHtml(formLabels.eyebrow)}</span>
          <h2>${escapeHtml(formLabels.title)}</h2>
          <p>${escapeHtml(formLabels.ref)}</p>
        </div>
        <span class="form-dots" aria-hidden="true">•••</span>
      </div>
      <form class="demo-form" data-demo-form data-msg-sending="${escapeHtml(formLabels.sending)}" data-msg-status="${escapeHtml(formLabels.status)}" data-msg-error="${escapeHtml(formLabels.error)}">
        <div class="hp-field" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <div class="form-grid">
          <label>
            <span>${escapeHtml(formLabels.name)} <strong>*</strong></span>
            <input type="text" name="nombre" autocomplete="name" placeholder="${escapeHtml(formLabels.namePlaceholder)}" required>
          </label>
          <label>
            <span>${escapeHtml(formLabels.email)} <strong>*</strong></span>
            <input type="email" name="email" autocomplete="email" placeholder="${escapeHtml(formLabels.emailPlaceholder)}" required>
          </label>
        </div>
        <label>
          <span>${escapeHtml(formLabels.company)}</span>
          <input type="text" name="empresa" autocomplete="organization" placeholder="${escapeHtml(formLabels.companyPlaceholder)}">
        </label>
        <label>
          <span>${escapeHtml(formLabels.category)}</span>
          <select name="categoria">
            ${(formLabels.options || []).map((option) => `<option${defaultCategory && option === defaultCategory ? " selected" : ""}>${escapeHtml(option)}</option>`).join("")}
          </select>
        </label>
        <label>
          <span>${escapeHtml(formLabels.message)}</span>
          <textarea name="mensaje" rows="5" placeholder="${escapeHtml(formLabels.messagePlaceholder)}"></textarea>
        </label>
        <div class="form-footer">
          <div class="privacy-check">
            <input id="${escapeHtml(privacyInputId)}" type="checkbox" name="privacidad" required>
            <span><label for="${escapeHtml(privacyInputId)}">${escapeHtml(formLabels.privacy)}</label> <a href="${p}/privacidad.html">${escapeHtml(formLabels.privacyLinkText)}</a>.</span>
          </div>
          <button class="btn submit-btn" type="submit">${escapeHtml(formLabels.submit)} ${icon("arrow_forward")}</button>
        </div>
        <p class="form-status" data-form-status role="status" aria-live="polite"></p>
      </form>
    </aside>`;
  }

  function renderContactMain(lang, texts) {
    const c = texts.contact || {};
    const cf = c.croForm || {};
    const formLabels = uiOf(lang).form;
    const p = langPrefix(lang);
    const products = Array.isArray(cf.products) ? cf.products : [];
    const trustItems = Array.isArray(c.trustItems) ? c.trustItems : [];
    const formatProductValue = (prod) => (prod.sub ? `${prod.label} (${prod.sub})` : prod.label);
    const defaultProduct = products.find((item) => item.key === "ambos") || products[0] || { key: "ambos", label: "Kairós IA + Kaito", sub: "" };
    const defaultProductVal = formatProductValue(defaultProduct);

    return `<main data-page="contact">
      <section class="cap-hero contact-hero">
        <div class="container contact-layout">
          <div class="contact-copy-col">
            <div class="section-head">
              <span class="eyebrow">${escapeHtml(c.eyebrow)}</span>
              <h1>${escapeHtml(c.title)}</h1>
              <p class="lead">${escapeHtml(c.lead)}</p>
            </div>
            ${trustItems.length ? `
              <div class="contact-trust-block">
                <p class="contact-trust-heading">${escapeHtml(c.trustTitle || "")}</p>
                <ul class="contact-trust-list">
                  ${trustItems.map((item) => `
                    <li class="contact-trust-item">
                      <span class="contact-trust-icon">${icon(item.icon || "verified_user")}</span>
                      <div>
                        <strong>${escapeHtml(item.title)}</strong>
                        <p>${escapeHtml(item.text)}</p>
                      </div>
                    </li>
                  `).join("")}
                </ul>
              </div>
            ` : ""}
            <div class="contact-direct-strip">
              <span class="contact-direct-title">${escapeHtml(c.directTitle || "")}</span>
              <div class="contact-direct-links">
                <a class="contact-direct-link" href="mailto:info@kairosia.digital" data-track-cta="contact_email">${icon("mail")}<span>info@kairosia.digital</span></a>
                <a class="contact-direct-link" href="tel:+34695420273" data-track-cta="contact_phone_1">${icon("call")}<span>+34 695 420 273</span></a>
                <a class="contact-direct-link" href="tel:+34619920747" data-track-cta="contact_phone_2">${icon("call")}<span>+34 619 920 747</span></a>
              </div>
              <p class="contact-direct-location">${escapeHtml(c.directLocation || "")}</p>
            </div>
          </div>

          <aside class="demo-form-card tech-card cro-demo-card">
            <span class="corner-b"></span><span class="corner-c"></span>
            <div class="form-head">
              <div>
                <span class="eyebrow">${escapeHtml(cf.eyebrow || formLabels.eyebrow)}</span>
                <h2>${escapeHtml(cf.title || formLabels.title)}</h2>
                <p>${escapeHtml(cf.ref || formLabels.ref)}</p>
              </div>
              <span class="form-dots" aria-hidden="true">•••</span>
            </div>
            <form class="demo-form" data-demo-form data-msg-sending="${escapeHtml(formLabels.sending)}" data-msg-status="${escapeHtml(formLabels.status)}" data-msg-error="${escapeHtml(formLabels.error)}">
              <div class="hp-field" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
              <input type="hidden" name="producto" value="${escapeHtml(defaultProductVal)}">
              ${products.length ? `
                <div class="product-selector" data-product-selector>
                  <span class="product-selector-label">${escapeHtml(cf.productLabel || "")}</span>
                  <div class="product-selector-grid">
                    ${products.map((prod) => {
                      const val = formatProductValue(prod);
                      const isActive = prod.key === defaultProduct.key;
                      return `<button type="button" class="product-pill${isActive ? " is-active" : ""}" data-product-choice="${escapeHtml(prod.key)}" data-product-value="${escapeHtml(val)}" aria-pressed="${isActive ? "true" : "false"}">
                        <strong>${escapeHtml(prod.label)}</strong>
                        <span>${escapeHtml(prod.sub || "")}</span>
                      </button>`;
                    }).join("")}
                  </div>
                </div>
              ` : ""}
              <div class="form-grid">
                <label>
                  <span>${escapeHtml(cf.nameLabel || formLabels.name)} <strong>*</strong></span>
                  <input type="text" name="nombre" autocomplete="name" placeholder="${escapeHtml(cf.namePlaceholder || formLabels.namePlaceholder)}" required>
                </label>
                <label>
                  <span>${escapeHtml(cf.emailLabel || formLabels.email)} <strong>*</strong></span>
                  <input type="email" name="email" autocomplete="email" placeholder="${escapeHtml(cf.emailPlaceholder || formLabels.emailPlaceholder)}" required>
                </label>
              </div>
              <div class="form-grid">
                <label>
                  <span>${escapeHtml(cf.companyLabel || formLabels.company)}</span>
                  <input type="text" name="empresa" autocomplete="organization" placeholder="${escapeHtml(cf.companyPlaceholder || formLabels.companyPlaceholder)}">
                </label>
                <label>
                  <span>${escapeHtml(cf.processLabel || formLabels.category)}</span>
                  <select name="categoria">
                    ${(cf.processOptions || formLabels.options || []).map((option) => `<option>${escapeHtml(option)}</option>`).join("")}
                  </select>
                </label>
              </div>
              <details class="cro-optional-note">
                <summary>${escapeHtml(cf.optionalSummary || formLabels.message)}</summary>
                <textarea name="mensaje" rows="3" placeholder="${escapeHtml(cf.messagePlaceholder || formLabels.messagePlaceholder)}"></textarea>
              </details>
              <div class="form-footer">
                <div class="privacy-check">
                  <input id="privacy-consent" type="checkbox" name="privacidad" required>
                  <span><label for="privacy-consent">${escapeHtml(formLabels.privacy)}</label> <a href="${p}/privacidad.html">${escapeHtml(formLabels.privacyLinkText)}</a>.</span>
                </div>
                <button class="btn submit-btn cro-submit-btn" type="submit">${icon("calendar_month")}${escapeHtml(cf.submitButton || formLabels.submit)}</button>
              </div>
              ${cf.reassurance ? `<p class="form-reassurance">${escapeHtml(cf.reassurance)}</p>` : ""}
              <p class="form-status" data-form-status role="status" aria-live="polite"></p>
            </form>
          </aside>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(c.benefitsEyebrow)}</span>
            <h2>${escapeHtml(c.benefitsTitle)}</h2>
          </div>
          ${benefitGrid((texts.benefits || []).slice(0, 8), lang)}
        </div>
      </section>
    </main>`;
  }

  function renderHotelInlineFormCard(lang, texts, h, privacyInputId, originTag, cardTitleOverride = "") {
    const formLabels = uiOf(lang).form;
    const inf = h.inlineForm || {};
    const p = langPrefix(lang);
    const defaultProduct = lang === "en"
      ? "Full platform (Kairós IA + Kaito)"
      : "Plataforma completa (Kairós IA + Kaito)";
    return `<aside class="demo-form-card tech-card cro-demo-card">
      <span class="corner-b"></span><span class="corner-c"></span>
      <div class="form-head">
        <div>
          <span class="eyebrow">${escapeHtml(inf.eyebrow || formLabels.eyebrow)}</span>
          <h2>${escapeHtml(cardTitleOverride || inf.title || formLabels.title)}</h2>
          <p>${escapeHtml(inf.ref || formLabels.ref)}</p>
        </div>
        <span class="form-dots" aria-hidden="true">•••</span>
      </div>
      <form class="demo-form" data-demo-form data-msg-sending="${escapeHtml(formLabels.sending)}" data-msg-status="${escapeHtml(formLabels.status)}" data-msg-error="${escapeHtml(formLabels.error)}">
        <div class="hp-field" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <input type="hidden" name="producto" value="${escapeHtml(defaultProduct)}">
        <input type="hidden" name="origen" value="${escapeHtml(originTag)}">
        <label>
          <span>${escapeHtml(inf.nameCompanyLabel || formLabels.name)} <strong>*</strong></span>
          <input type="text" name="nombre" autocomplete="name" placeholder="${escapeHtml(inf.nameCompanyPlaceholder || formLabels.namePlaceholder)}" required>
        </label>
        <label>
          <span>${escapeHtml(inf.emailLabel || formLabels.email)} <strong>*</strong></span>
          <input type="email" name="email" autocomplete="email" placeholder="${escapeHtml(inf.emailPlaceholder || formLabels.emailPlaceholder)}" required>
        </label>
        <label>
          <span>${escapeHtml(inf.processLabel || formLabels.category)}</span>
          <select name="categoria">
            ${(inf.processOptions || formLabels.options || []).map((option) => `<option>${escapeHtml(option)}</option>`).join("")}
          </select>
        </label>
        <div class="form-footer">
          <div class="privacy-check">
            <input id="${escapeHtml(privacyInputId)}" type="checkbox" name="privacidad" required>
            <span><label for="${escapeHtml(privacyInputId)}">${escapeHtml(formLabels.privacy)}</label> <a href="${p}/privacidad.html">${escapeHtml(formLabels.privacyLinkText)}</a>.</span>
          </div>
          <button class="btn submit-btn cro-submit-btn" type="submit" data-track-cta="${escapeHtml(originTag)}">${icon("calendar_month")}${escapeHtml(inf.submitButton || formLabels.submit)}</button>
        </div>
        ${inf.reassurance ? `<p class="form-reassurance">${escapeHtml(inf.reassurance)}</p>` : ""}
        <p class="form-status" data-form-status role="status" aria-live="polite"></p>
      </form>
    </aside>`;
  }

  function renderHotelLandingMain(lang, texts) {
    const h = texts.hotelLanding || {};
    const p = langPrefix(lang);
    const impactBand = Array.isArray(h.impactBand) ? h.impactBand : [];
    const arch = h.architecture || {};
    const archSteps = Array.isArray(arch.steps) ? arch.steps : [];
    const inf = h.inlineForm || {};
    const dec = h.decisionLinks || {};
    const decItems = Array.isArray(dec.items) ? dec.items : [];

    return `<main data-page="hotel-landing">
      <section class="cap-hero contact-hero">
        <div class="container contact-layout">
          <div class="contact-copy-col">
            <div class="section-head">
              <span class="eyebrow">${escapeHtml(h.eyebrow)}</span>
              <h1>${escapeHtml(h.title)}</h1>
              <p class="lead">${escapeHtml(h.lead)}</p>
              ${Array.isArray(h.chips) && h.chips.length ? `<div class="chip-row">${chipList(h.chips)}</div>` : ""}
              <div class="button-row">
                <a class="btn" href="#procesos-hoteles">${icon("apps")}${escapeHtml(h.primaryButton)}</a>
                <a class="btn secondary" href="${p}/blog/ia-back-office-hotelero-6-procesos-automatizables-2026/">${icon("arrow_forward")}${escapeHtml(h.secondaryButton)}</a>
              </div>
            </div>
            ${impactBand.length ? `
              <div class="hotel-impact-band">
                ${impactBand.map((item) => `
                  <article class="hotel-impact-card">
                    <span class="contact-trust-icon">${icon(item.icon || "verified_user")}</span>
                    <div>
                      <strong>${escapeHtml(item.label)}</strong>
                      <p>${escapeHtml(item.text)}</p>
                    </div>
                  </article>
                `).join("")}
              </div>
            ` : ""}
          </div>
          <div id="diagnostico-hoteles-hero">
            ${renderHotelInlineFormCard(lang, texts, h, "privacy-consent-hoteles", "landing-hoteles-mallorca-hero")}
          </div>
        </div>
      </section>

      <section id="procesos-hoteles" class="section-tight use-case-gallery-section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(h.processesEyebrow)}</span>
            <h2>${escapeHtml(h.processesTitle)}</h2>
            <p class="section-copy use-cases-intro-copy">${escapeHtml(h.processesIntro)}</p>
          </div>
          <div class="case-gallery-grid">
            ${(h.processes || []).map((proc, index) => `
              <article class="case-gallery-card">
                <figure class="case-gallery-visual">
                  <img src="${assetUrl(proc.image)}" alt="${escapeHtml(proc.alt || proc.title)}" loading="lazy">
                  <figcaption>${escapeHtml(proc.caption || proc.title)}</figcaption>
                </figure>
                <div class="case-gallery-copy">
                  <span class="num">${String(index + 1).padStart(2, "0")}</span>
                  <h3>${escapeHtml(proc.title)}</h3>
                  <p class="case-gallery-subtitle">${escapeHtml(proc.subtitle)}</p>
                  <p>${escapeHtml(proc.description)}</p>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      ${archSteps.length ? `
        <section id="arquitectura-hotelera" class="section-tight">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">${escapeHtml(arch.eyebrow || "")}</span>
              <h2>${escapeHtml(arch.title || "")}</h2>
              ${arch.subtitle ? `<p class="section-copy">${escapeHtml(arch.subtitle)}</p>` : ""}
            </div>
            <div class="hotel-arch-grid">
              ${archSteps.map((st) => `
                <article class="hotel-arch-step">
                  <div class="hotel-arch-top">
                    <span class="num">${escapeHtml(st.step)}</span>
                    <span class="hotel-arch-layer">${escapeHtml(st.layer)}</span>
                  </div>
                  <h3>${escapeHtml(st.title)}</h3>
                  <p>${escapeHtml(st.text)}</p>
                </article>
              `).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(h.pillarsEyebrow)}</span>
            <h2>${escapeHtml(h.pillarsTitle)}</h2>
          </div>
          <div class="use-case-grid">
            ${(h.pillars || []).map((pillar) => `
              <article class="use-case-card">
                <span class="num">${escapeHtml(pillar.number)}</span>
                <div class="use-case-icon">${icon(pillar.icon || "hub")}</div>
                <h3>${escapeHtml(pillar.title)}</h3>
                <p class="use-case-microclaim">${escapeHtml(pillar.text)}</p>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      ${Array.isArray(h.faqItems) && h.faqItems.length ? `
        <section id="preguntas-frecuentes-hoteles" class="section home-resources-section">
          <div class="container">
            <div class="section-head home-faq-head">
              <span class="eyebrow">${escapeHtml(h.faqEyebrow || "FAQ")}</span>
              <h2>${escapeHtml(h.faqTitle || "")}</h2>
            </div>
            <div class="home-faq-list">
              ${h.faqItems.map((item, idx) => `
                <details class="home-faq-item"${idx === 0 ? " open" : ""}>
                  <summary>${escapeHtml(item.question)}</summary>
                  <p>${escapeHtml(item.answer)}</p>
                </details>
              `).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section id="diagnostico-hoteles-cierre" class="section-tight">
        <div class="container hotel-closing-layout">
          <div class="hotel-decision-col">
            <div class="section-head">
              <span class="eyebrow">${escapeHtml(dec.eyebrow || h.ctaEyebrow)}</span>
              <h2>${escapeHtml(dec.title || h.ctaTitle)}</h2>
              ${inf.footerSubtitle ? `<p class="section-copy">${escapeHtml(inf.footerSubtitle)}</p>` : ""}
            </div>
            ${decItems.length ? `
              <div class="hotel-decision-list">
                ${decItems.map((item) => `
                  <a class="hotel-decision-card" href="${p}/${escapeHtml(item.subPath)}" data-track-cta="${escapeHtml(item.trackId || "hotel_decision_link")}">
                    <div class="hotel-decision-body">
                      <span class="hotel-decision-tag">${escapeHtml(item.tag)}</span>
                      <strong>${escapeHtml(item.title)}</strong>
                      <p>${escapeHtml(item.description)}</p>
                    </div>
                    <span class="hotel-decision-arrow">${icon("arrow_forward")}</span>
                  </a>
                `).join("")}
              </div>
            ` : ""}
            <div class="contact-direct-strip">
              <div class="contact-direct-links">
                <a class="contact-direct-link" href="mailto:info@kairosia.digital" data-track-cta="hotel_email">${icon("mail")}<span>info@kairosia.digital</span></a>
                <a class="contact-direct-link" href="tel:+34695420273" data-track-cta="hotel_phone_1">${icon("call")}<span>+34 695 420 273</span></a>
                <a class="contact-direct-link" href="tel:+34619920747" data-track-cta="hotel_phone_2">${icon("call")}<span>+34 619 920 747</span></a>
              </div>
              <p class="contact-direct-location">Palma de Mallorca · Illes Balears, España</p>
            </div>
          </div>
          ${renderHotelInlineFormCard(lang, texts, h, "privacy-consent-hoteles-cierre", "landing-hoteles-mallorca-cierre", inf.footerTitle || "")}
        </div>
      </section>
    </main>`;
  }

  function renderMallorcaAgentsMain(lang, texts) {
    const m = texts.mallorcaAgentsLanding || {};
    const p = langPrefix(lang);
    const headers = Array.isArray(m.comparisonHeaders) ? m.comparisonHeaders : [];
    const rows = Array.isArray(m.comparisonRows) ? m.comparisonRows : [];
    return `<main data-page="mallorca-agents-landing">
      <section class="cap-hero contact-hero">
        <div class="container contact-layout">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(m.eyebrow)}</span>
            <h1>${escapeHtml(m.title)}</h1>
            <p class="lead">${escapeHtml(m.lead)}</p>
            ${Array.isArray(m.chips) && m.chips.length ? `<div class="chip-row">${chipList(m.chips)}</div>` : ""}
            <div class="button-row">
              <a class="btn" href="#comparativa-agentes">${icon("rule")}${escapeHtml(m.primaryButton)}</a>
              <a class="btn secondary" href="${p}/kaito/">${icon("arrow_forward")}${escapeHtml(m.secondaryButton)}</a>
            </div>
          </div>
          ${renderDemoFormCard(lang, texts, "privacy-consent-agentes-mallorca", m.defaultCategory || "")}
        </div>
      </section>

      <section class="section-tight use-case-gallery-section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(m.sectorsEyebrow)}</span>
            <h2>${escapeHtml(m.sectorsTitle)}</h2>
            <p class="section-copy use-cases-intro-copy">${escapeHtml(m.sectorsIntro)}</p>
          </div>
          <div class="case-gallery-grid">
            ${(m.sectors || []).map((sector, index) => `
              <article class="case-gallery-card">
                <figure class="case-gallery-visual">
                  <img src="${assetUrl(sector.image)}" alt="${escapeHtml(sector.alt || sector.title)}" loading="lazy">
                  <figcaption>${escapeHtml(sector.caption || sector.title)}</figcaption>
                </figure>
                <div class="case-gallery-copy">
                  <span class="num">${String(index + 1).padStart(2, "0")}</span>
                  <h3>${escapeHtml(sector.title)}</h3>
                  <p class="case-gallery-subtitle">${escapeHtml(sector.subtitle)}</p>
                  <p>${escapeHtml(sector.description)}</p>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <section id="comparativa-agentes" class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(m.comparisonEyebrow)}</span>
            <h2>${escapeHtml(m.comparisonTitle)}</h2>
            <p class="section-copy">${escapeHtml(m.comparisonIntro)}</p>
          </div>
          <div class="comparison-table-wrap">
            <table class="comparison-table">
              <thead>
                <tr>
                  <th>${escapeHtml(headers[0] || "")}</th>
                  <th>${escapeHtml(headers[1] || "")}</th>
                  <th class="is-highlight">${escapeHtml(headers[2] || "")}</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((row) => `
                  <tr>
                    <td>${escapeHtml(row.criterion)}</td>
                    <td>${escapeHtml(row.generic)}</td>
                    <td class="is-highlight">${escapeHtml(row.kairos)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      ${Array.isArray(m.faqItems) && m.faqItems.length ? `
        <section id="preguntas-frecuentes-agentes-mallorca" class="section home-resources-section">
          <div class="container">
            <div class="section-head home-faq-head">
              <span class="eyebrow">${escapeHtml(m.faqEyebrow || "FAQ")}</span>
              <h2>${escapeHtml(m.faqTitle || "")}</h2>
            </div>
            <div class="home-faq-list">
              ${m.faqItems.map((item, idx) => `
                <details class="home-faq-item"${idx === 0 ? " open" : ""}>
                  <summary>${escapeHtml(item.question)}</summary>
                  <p>${escapeHtml(item.answer)}</p>
                </details>
              `).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${escapeHtml(m.ctaEyebrow)}</span>
            <h2>${escapeHtml(m.ctaTitle)}</h2>
            <p class="cta-copy">${escapeHtml(m.ctaText)}</p>
          </div>
          <a class="btn" href="${p}/contacto.html">${icon("arrow_forward")}${escapeHtml(m.ctaButton)}</a>
        </div>
      </section>
    </main>`;
  }

  function renderDeliveryNotesMain(lang, texts) {
    const d = texts.deliveryNotesLanding || {};
    const sim = d.simulator || {};
    const p = langPrefix(lang);
    return `<main data-page="delivery-notes-landing">
      <section class="cap-hero contact-hero">
        <div class="container contact-layout">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(d.eyebrow)}</span>
            <h1>${escapeHtml(d.title)}</h1>
            <p class="lead">${escapeHtml(d.lead)}</p>
            ${Array.isArray(d.chips) && d.chips.length ? `<div class="chip-row">${chipList(d.chips)}</div>` : ""}
            <div class="button-row">
              <a class="btn" href="#simulador-impacto">${icon("query_stats")}${escapeHtml(d.primaryButton)}</a>
              <a class="btn secondary" href="#flujo-albaranes">${icon("arrow_forward")}${escapeHtml(d.secondaryButton)}</a>
            </div>
          </div>
          <div id="demo-albaranes">
            ${renderDemoFormCard(lang, texts, "privacy-consent-albaranes", d.defaultCategory || "")}
          </div>
        </div>
      </section>

      <section id="simulador-impacto" class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(sim.eyebrow)}</span>
            <h2>${escapeHtml(sim.title)}</h2>
            <p class="section-copy">${escapeHtml(sim.subtitle)}</p>
          </div>
          <div class="impact-simulator-grid" data-impact-simulator data-prefill-template="${escapeHtml(sim.prefillTemplate || "")}">
            <div class="impact-controls">
              <div class="impact-control">
                <div class="impact-control-head">
                  <label for="sim-volume">${escapeHtml(sim.volumeLabel)}</label>
                  <span class="impact-control-value" data-out-volume>600</span>
                </div>
                <input id="sim-volume" class="impact-range" type="range" min="100" max="10000" step="50" value="600" data-sim-volume>
              </div>
              <div class="impact-control">
                <div class="impact-control-head">
                  <label for="sim-sites">${escapeHtml(sim.sitesLabel)}</label>
                  <span class="impact-control-value" data-out-sites>3</span>
                </div>
                <input id="sim-sites" class="impact-range" type="range" min="1" max="50" step="1" value="3" data-sim-sites>
              </div>
              <div class="impact-control">
                <div class="impact-control-head">
                  <label for="sim-minutes">${escapeHtml(sim.minutesLabel)}</label>
                  <span class="impact-control-value" data-out-minutes>6 min</span>
                </div>
                <input id="sim-minutes" class="impact-range" type="range" min="2" max="20" step="1" value="6" data-sim-minutes>
              </div>
              <p class="impact-disclaimer">${escapeHtml(sim.disclaimer)}</p>
            </div>
            <div class="impact-results-card">
              <div class="impact-metrics-grid">
                <div class="impact-metric">
                  <span class="impact-metric-label">${escapeHtml(sim.hoursYearLabel)}</span>
                  <strong class="impact-metric-value" data-out-hours-year>576 h</strong>
                </div>
                <div class="impact-metric">
                  <span class="impact-metric-label">${escapeHtml(sim.hoursMonthLabel)}</span>
                  <strong class="impact-metric-value" data-out-hours-month>48 h</strong>
                </div>
                <div class="impact-metric">
                  <span class="impact-metric-label">${escapeHtml(sim.savingsLabel)}</span>
                  <strong class="impact-metric-value" data-out-savings-eur>13.824 €</strong>
                </div>
                <div class="impact-metric">
                  <span class="impact-metric-label">${escapeHtml(sim.exceptionsLabel)}</span>
                  <strong class="impact-metric-value" data-out-exceptions>317</strong>
                </div>
              </div>
              <div class="impact-cta-row">
                <button type="button" class="btn" data-sim-apply-cta>${icon("calendar_month")}${escapeHtml(sim.ctaButton)}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="flujo-albaranes" class="section-tight use-case-gallery-section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(d.workflowEyebrow)}</span>
            <h2>${escapeHtml(d.workflowTitle)}</h2>
            <p class="section-copy use-cases-intro-copy">${escapeHtml(d.workflowIntro)}</p>
          </div>
          <div class="case-gallery-grid">
            ${(d.workflow || []).map((step, index) => `
              <article class="case-gallery-card">
                <figure class="case-gallery-visual">
                  <img src="${assetUrl(step.image)}" alt="${escapeHtml(step.alt || step.title)}" loading="lazy">
                  <figcaption>${escapeHtml(step.caption || step.title)}</figcaption>
                </figure>
                <div class="case-gallery-copy">
                  <span class="num">${String(index + 1).padStart(2, "0")}</span>
                  <h3>${escapeHtml(step.title)}</h3>
                  <p class="case-gallery-subtitle">${escapeHtml(step.subtitle)}</p>
                  <p>${escapeHtml(step.description)}</p>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      ${Array.isArray(d.faqItems) && d.faqItems.length ? `
        <section id="preguntas-frecuentes-albaranes" class="section home-resources-section">
          <div class="container">
            <div class="section-head home-faq-head">
              <span class="eyebrow">${escapeHtml(d.faqEyebrow || "FAQ")}</span>
              <h2>${escapeHtml(d.faqTitle || "")}</h2>
            </div>
            <div class="home-faq-list">
              ${d.faqItems.map((item, idx) => `
                <details class="home-faq-item"${idx === 0 ? " open" : ""}>
                  <summary>${escapeHtml(item.question)}</summary>
                  <p>${escapeHtml(item.answer)}</p>
                </details>
              `).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${escapeHtml(d.ctaEyebrow)}</span>
            <h2>${escapeHtml(d.ctaTitle)}</h2>
            <p class="cta-copy">${escapeHtml(d.ctaText)}</p>
            <p style="margin-top:10px;"><a class="use-case-link" href="${p}/soluciones/automatizar-facturas-proveedores-hoteles-ia/"><span>${escapeHtml(lang === "en" ? "Need hotel supplier invoice matching? See Hospitality solution" : "¿Gestionas hoteles? Descubre la Automatización de Facturas Hoteleras")}</span>${icon("arrow_forward")}</a></p>
          </div>
          <a class="btn" href="${p}/contacto.html">${icon("arrow_forward")}${escapeHtml(d.ctaButton)}</a>
        </div>
      </section>
    </main>`;
  }

  function renderHotelInvoicesMain(lang, texts) {
    const f = texts.hotelInvoicesLanding || {};
    const p = langPrefix(lang);
    return `<main data-page="hotel-invoices-landing">
      <section class="cap-hero contact-hero">
        <div class="container contact-layout">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(f.eyebrow)}</span>
            <h1>${escapeHtml(f.title)}</h1>
            <p class="lead">${escapeHtml(f.lead)}</p>
            ${Array.isArray(f.chips) && f.chips.length ? `<div class="chip-row">${chipList(f.chips)}</div>` : ""}
            <div class="button-row">
              <a class="btn" href="#flujo-facturas-hoteles">${icon("receipt_long")}${escapeHtml(f.primaryButton)}</a>
              <a class="btn secondary" href="${p}/soluciones/digitalizacion-automatica-albaranes-ia/">${icon("query_stats")}${escapeHtml(f.secondaryButton)}</a>
            </div>
          </div>
          <div id="demo-facturas-hoteles">
            ${renderDemoFormCard(lang, texts, "privacy-consent-facturas-hoteles", f.defaultCategory || "")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(f.challengesEyebrow)}</span>
            <h2>${escapeHtml(f.challengesTitle)}</h2>
          </div>
          <div class="use-case-grid">
            ${(f.challenges || []).map((item) => `
              <article class="use-case-card">
                <span class="num">${escapeHtml(item.number)}</span>
                <div class="use-case-icon">${icon(item.icon || "verified_user")}</div>
                <h3>${escapeHtml(item.title)}</h3>
                <p class="use-case-microclaim">${escapeHtml(item.text)}</p>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <section id="flujo-facturas-hoteles" class="section-tight use-case-gallery-section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(f.workflowEyebrow)}</span>
            <h2>${escapeHtml(f.workflowTitle)}</h2>
            <p class="section-copy use-cases-intro-copy">${escapeHtml(f.workflowIntro)}</p>
          </div>
          <div class="case-gallery-grid">
            ${(f.workflow || []).map((step, index) => `
              <article class="case-gallery-card">
                <figure class="case-gallery-visual">
                  <img src="${assetUrl(step.image)}" alt="${escapeHtml(step.alt || step.title)}" loading="lazy">
                  <figcaption>${escapeHtml(step.caption || step.title)}</figcaption>
                </figure>
                <div class="case-gallery-copy">
                  <span class="num">${String(index + 1).padStart(2, "0")}</span>
                  <h3>${escapeHtml(step.title)}</h3>
                  <p class="case-gallery-subtitle">${escapeHtml(step.subtitle)}</p>
                  <p>${escapeHtml(step.description)}</p>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      ${Array.isArray(f.faqItems) && f.faqItems.length ? `
        <section id="preguntas-frecuentes-facturas-hoteles" class="section home-resources-section">
          <div class="container">
            <div class="section-head home-faq-head">
              <span class="eyebrow">${escapeHtml(f.faqEyebrow || "FAQ")}</span>
              <h2>${escapeHtml(f.faqTitle || "")}</h2>
            </div>
            <div class="home-faq-list">
              ${f.faqItems.map((item, idx) => `
                <details class="home-faq-item"${idx === 0 ? " open" : ""}>
                  <summary>${escapeHtml(item.question)}</summary>
                  <p>${escapeHtml(item.answer)}</p>
                </details>
              `).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section class="section-tight">
        <div class="container cta-band">
          <div>
            <span class="eyebrow">${escapeHtml(f.ctaEyebrow)}</span>
            <h2>${escapeHtml(f.ctaTitle)}</h2>
            <p class="cta-copy">${escapeHtml(f.ctaText)}</p>
            <p style="margin-top:10px;"><a class="use-case-link" href="${p}/soluciones/inteligencia-artificial-hoteles-mallorca/"><span>${escapeHtml(lang === "en" ? "See full AI suite for hotels in Mallorca & Spain" : "Ver solución completa de IA para hoteles en Mallorca y España")}</span>${icon("arrow_forward")}</a></p>
          </div>
          <a class="btn" href="${p}/contacto.html">${icon("arrow_forward")}${escapeHtml(f.ctaButton)}</a>
        </div>
      </section>
    </main>`;
  }

  function renderEthicMain(lang, texts) {
    const e = texts.ethic;
    const ui = uiOf(lang);
    const p = langPrefix(lang);
    const heroImageStyle = [
      `--ethic-hero-zoom:${cssNumber(e.heroImageZoom, 1, 0.5, 2.5)}`,
      `--ethic-hero-x:${cssLength(e.heroImageOffsetX, "0px")}`,
      `--ethic-hero-y:${cssLength(e.heroImageOffsetY, "0px")}`,
      `--ethic-hero-padding:${cssLength(e.heroImagePadding, "18px")}`
    ].join(";");

    return `<main data-page="ethic">
      <section class="cap-hero ethic-hero">
        <div class="container cap-layout">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(e.eyebrow)}</span>
            <h1>${escapeHtml(e.title)}</h1>
            <p class="lead">${escapeHtml(e.lead)}</p>
            <div class="button-row">
              <a class="btn" href="${p}/contacto.html">${icon("calendar_month")}${escapeHtml(texts.common.demoButton)}</a>
              <a class="btn secondary" href="${p}/#beneficios">${icon("arrow_back")}${escapeHtml(texts.home.benefitsEyebrow)}</a>
            </div>
          </div>
          <aside class="tech-card ethic-visual-card" aria-label="${escapeHtml(ui.aria.ethicDiagram)}" style="${heroImageStyle}">
            <span class="corner-b"></span><span class="corner-c"></span>
            <img src="${assetUrl(e.heroImage || "assets/ethics/ethic-7-explanation.webp")}" alt="${escapeHtml(ui.aria.ethicImageAlt)}" loading="lazy" class="ethic-hero-image">
          </aside>
        </div>
      </section>

      <section class="section-tight">
        <div class="container ethic-intro-card">
          <h2>${escapeHtml(e.introTitle)}</h2>
          <p>${escapeHtml(e.introText)}</p>
          ${e.introText2 ? `<p>${escapeHtml(e.introText2)}</p>` : ""}
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">${escapeHtml(e.governanceEyebrow)}</span>
            <h2>${escapeHtml(e.principlesTitle || e.governanceTitle)}</h2>
          </div>
          <div class="feature-list">
            ${(e.principles || []).map((principle) => `
              <article class="feature">
                <div class="icon feature-icon">
                  ${principle.image ? `<img src="${assetUrl(principle.image)}" alt="${escapeHtml(principle.title)}" loading="lazy" class="feature-icon-image">` : icon(principle.icon)}
                </div>
                <div>
                  <h3>${escapeHtml(principle.title)}</h3>
                  <p>${escapeHtml(principle.text)}</p>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container ethic-middle-card">
          <h2>${escapeHtml(e.middleTitle)}</h2>
          <p>${escapeHtml(e.middleText)}</p>
        </div>
      </section>

      <section class="section-tight">
        <div class="container cta-band ethic-final">
          <div>
            <h2>${escapeHtml(e.governanceText)}</h2>
            <p class="section-copy">${escapeHtml(e.finalText)}</p>
          </div>
          <a class="btn" href="${p}/contacto.html"><span>${escapeHtml(e.finalButton || texts.common.demoButton)}</span>${icon("arrow_forward")}</a>
        </div>
      </section>
    </main>`;
  }

  function renderAboutMain(lang, texts) {
    const about = mergeDeep(DEFAULT_ABOUT, texts.about || {});
    return `<main data-page="about">
      <section class="legal-hero about-hero">
        <div class="container section-head">
          <span class="eyebrow">${escapeHtml(about.eyebrow)}</span>
          <h1>${escapeHtml(about.title)}</h1>
          <div class="lead">${paragraphs(String(about.lead || "").split(/\n\n+/))}</div>
        </div>
      </section>

      <section class="container about-stack">
        <div class="about-grid">
          ${(about.cards || []).map((card) => `
            <article class="about-card">
              <span class="about-number">${escapeHtml(card.number)}</span>
              <h2>${escapeHtml(card.title)}</h2>
              ${(card.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
            </article>
          `).join("")}
        </div>

        <article class="about-claim">
          <span>${escapeHtml(about.claimBrand)}</span>
          <h2>${escapeHtml(about.claimText)}</h2>
        </article>
      </section>
    </main>`;
  }

  // --- Blog helpers ---
  function blogRichText(value, lang) {
    if (typeof value === "string") return escapeHtml(value);
    const parts = Array.isArray(value) ? value : value?.parts;
    if (!Array.isArray(parts)) return "";
    const p = langPrefix(lang);

    return parts.map((part) => {
      if (typeof part === "string") return escapeHtml(part);
      let markup = escapeHtml(part?.text || "");
      if (part?.em) markup = `<em>${markup}</em>`;
      if (part?.strong) markup = `<strong>${markup}</strong>`;
      if (part?.href) {
        let href = String(part.href || "").trim();
        if (href.startsWith("../")) href = `${p}/${href.slice(3)}`.replace(/\/index\.html(?=$|#|\?)/, "/");
        else if (!/^https?:\/\//i.test(href) && !/^(?:\/|#)/.test(href)) href = "#";
        const external = /^https?:\/\//i.test(href);
        markup = `<a href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${markup}</a>`;
      }
      return markup;
    }).join("");
  }

  function blogFormatDate(date, lang) {
    return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date(`${date}T12:00:00`));
  }

  function blogTagLabel(tag, lang) {
    return blogData.tagLabels[lang][tag] || tag;
  }

  function blogAssetPath(raw) {
    const clean = String(raw || "").replace(/^\.\.\//, "").replace(/^\/+/, "");
    return `/${clean}`;
  }

  function blogCardMarkup(post, lang) {
    const content = post.content[lang] || post.content.es;
    const labels = blogData.ui[lang];
    const p = langPrefix(lang);
    const tagsHtml = post.tags.map((t) => `<span class="blog-tag">${escapeHtml(blogTagLabel(t, lang))}</span>`).join("");

    return `
      <article class="blog-card${post.featured ? " is-featured" : ""}">
        ${post.coverImage ? `<figure class="blog-card-visual${post.coverImageFit === "contain" ? " is-contain" : ""}"><img src="${escapeHtml(blogAssetPath(post.coverImage))}" alt="${escapeHtml(content.coverAlt || content.title)}" loading="lazy"></figure>` : ""}
        <div class="blog-card-topline">
          <span class="blog-category">${escapeHtml(blogTagLabel(post.category, lang))}</span>
          ${post.comingSoon
            ? `<span class="blog-featured-label">${escapeHtml(labels.comingSoon)}</span>`
            : post.featured ? `<span class="blog-featured-label">${escapeHtml(labels.featured)}</span>` : ""}
        </div>
        <div class="blog-card-meta">
          ${post.comingSoon
            ? `<span>${escapeHtml(labels.comingSoon)}</span>`
            : `<time datetime="${escapeHtml(post.publishedAt)}">${escapeHtml(blogFormatDate(post.publishedAt, lang))}</time>
               <span aria-hidden="true">·</span>
               <span>${escapeHtml(content.readingTime)}</span>`}
        </div>
        <h2>${escapeHtml(content.title)}</h2>
        <p>${escapeHtml(content.excerpt)}</p>
        <div class="blog-card-tags" aria-label="${escapeHtml(labels.filterLabel)}">${tagsHtml}</div>
        <a class="blog-card-link" href="${p}/blog/${encodeURIComponent(post.slug)}/">
          ${escapeHtml(labels.readArticle)} <span aria-hidden="true">→</span>
        </a>
      </article>
    `;
  }

  function renderBlogIndexMain(lang) {
    const labels = blogData.ui[lang];
    const p = langPrefix(lang);
    const posts = blogData.posts;
    const countText = posts.length === 1 ? labels.resultOne : labels.resultMany.replace("{count}", posts.length);
    const filterButtons = [
      { id: "all", label: labels.allTags },
      ...blogData.tagOrder.map((t) => ({ id: t, label: blogTagLabel(t, lang) }))
    ].map(({ id, label }) => `
      <button class="blog-filter${id === "all" ? " is-active" : ""}" type="button" data-blog-tag="${escapeHtml(id)}" aria-pressed="${id === "all"}">
        ${escapeHtml(label)}
      </button>
    `).join("");

    return `<main data-blog-index>
      <section class="blog-hero">
        <div class="container blog-hero-grid">
          <div>
            <span class="eyebrow">${escapeHtml(labels.eyebrow)}</span>
            <h1>${escapeHtml(labels.heroTitle)}</h1>
            <p class="lead">${escapeHtml(labels.heroLead)}</p>
          </div>
          <aside class="blog-editorial" aria-label="${escapeHtml(labels.editorialLabel)}">
            <span>${escapeHtml(labels.editorialLabel)}</span>
            <ol>${labels.editorialTopics.map((topic, index) => `<li><b>0${index + 1}</b>${escapeHtml(topic)}</li>`).join("")}</ol>
          </aside>
        </div>
      </section>

      <section class="blog-browser section-tight">
        <div class="container">
          <div class="blog-section-head">
            <div>
              <span class="eyebrow">${escapeHtml(labels.articlesEyebrow)}</span>
              <h2>${escapeHtml(labels.articlesTitle)}</h2>
            </div>
            <div class="blog-search-field">
              <label for="blog-search">${escapeHtml(labels.searchLabel)}</label>
              <input id="blog-search" type="search" value="" placeholder="${escapeHtml(labels.searchPlaceholder)}" autocomplete="off" data-blog-search>
            </div>
          </div>
          <div class="blog-filter-row">
            <div class="blog-filters" role="group" aria-label="${escapeHtml(labels.filterLabel)}">${filterButtons}</div>
            <button class="blog-clear" type="button" data-blog-clear hidden>${escapeHtml(labels.clear)}</button>
          </div>
          <div class="blog-results-bar">
            <p aria-live="polite" data-blog-count>${escapeHtml(countText)}</p>
          </div>
          <div class="blog-grid" data-blog-grid>${posts.map((post) => blogCardMarkup(post, lang)).join("")}</div>
        </div>
      </section>

      <section class="blog-contact">
        <div class="container blog-contact-inner">
          <div>
            <span class="eyebrow">${escapeHtml(labels.contactEyebrow)}</span>
            <h2>${escapeHtml(labels.contactTitle)}</h2>
            <p>${escapeHtml(labels.contactText)}</p>
          </div>
          <a class="btn" href="${p}/contacto.html">${escapeHtml(labels.contactButton)}</a>
        </div>
      </section>
    </main>`;
  }

  function renderBlogArticleMain(post, lang) {
    const labels = blogData.ui[lang];
    const content = post.content[lang] || post.content.es;
    const p = langPrefix(lang);
    const interactiveTags = post.tags
      .map((t) => `<a class="blog-tag" href="${p}/blog/?tag=${encodeURIComponent(t)}">${escapeHtml(blogTagLabel(t, lang))}</a>`)
      .join("");
    const related = blogData.posts.filter((entry) => entry.slug !== post.slug).slice(0, 2);

    const sectionsHtml = content.sections.map((section) => {
      const ctaHref = section.cta && section.cta.href
        ? (String(section.cta.href).startsWith("../")
            ? `${p}/${String(section.cta.href).slice(3)}`
            : String(section.cta.href))
        : "";
      return `
      <section class="blog-article-section">
        ${section.heading ? `<h2>${escapeHtml(section.heading)}</h2>` : ""}
        ${section.image ? `
          <figure class="blog-article-figure">
            <img src="${escapeHtml(blogAssetPath(section.image))}" alt="${escapeHtml(section.imageAlt || section.heading)}" loading="lazy">
            ${section.imageCaption ? `<figcaption>${escapeHtml(section.imageCaption)}</figcaption>` : ""}
          </figure>
        ` : ""}
        ${(section.paragraphs || []).map((paragraph) => `<p>${blogRichText(paragraph, lang)}</p>`).join("")}
        ${section.bullets ? `<ul>${section.bullets.map((item) => `<li>${blogRichText(item, lang)}</li>`).join("")}</ul>` : ""}
        ${section.cta && ctaHref ? `
          <aside class="blog-inline-cta">
            <div class="blog-inline-cta-copy">
              ${section.cta.eyebrow ? `<span class="blog-inline-cta-eyebrow">${escapeHtml(section.cta.eyebrow)}</span>` : ""}
              <h3>${escapeHtml(section.cta.title || "")}</h3>
              ${section.cta.text ? `<p>${escapeHtml(section.cta.text)}</p>` : ""}
            </div>
            <a class="btn" href="${escapeHtml(ctaHref)}">${escapeHtml(section.cta.buttonText || "Solicitar demo")} ${icon("arrow_forward")}</a>
          </aside>
        ` : ""}
      </section>
    `;
    }).join("");

    return `<main data-blog-article data-prerendered-slug="${escapeHtml(post.slug)}">
      <article class="blog-article">
        <header class="blog-article-hero">
          <div class="container blog-article-hero-inner">
            <a class="blog-back" href="${p}/blog/"><span aria-hidden="true">←</span> ${escapeHtml(labels.back)}</a>
            <div class="blog-card-meta">
              <span class="blog-category">${escapeHtml(blogTagLabel(post.category, lang))}</span>
              ${post.comingSoon
                ? `<span class="blog-featured-label">${escapeHtml(labels.comingSoon)}</span>`
                : `<time datetime="${escapeHtml(post.publishedAt)}">${escapeHtml(blogFormatDate(post.publishedAt, lang))}</time>
                   <span aria-hidden="true">·</span>
                   <span>${escapeHtml(content.readingTime)}</span>`}
            </div>
            <h1>${escapeHtml(content.title)}</h1>
            <p class="lead">${escapeHtml(content.excerpt)}</p>
            <div class="blog-card-tags">${interactiveTags}</div>
          </div>
        </header>
        <div class="container blog-article-layout">
          <div class="blog-article-body">${sectionsHtml}</div>
          <aside class="blog-article-aside">
            <span>${escapeHtml(labels.filterLabel)}</span>
            <div class="blog-card-tags">${interactiveTags}</div>
          </aside>
        </div>
      </article>
      <section class="blog-related">
        <div class="container">
          <div class="blog-section-head"><h2>${escapeHtml(labels.related)}</h2></div>
          <div class="blog-grid">${related.map((item) => blogCardMarkup(item, lang)).join("")}</div>
        </div>
      </section>
    </main>`;
  }

  // --- Clean & copy assets to dist/ ---
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  for (const dir of ["assets", "css", "js", "_external", "juego", "puzzle"]) {
    copyRecursive(dir);
  }
  for (const file of ["blog/blog.js", "blog/posts.js", "logo2.png", "favicon.ico", "favicon-48x48.png", "favicon-192x192.png", "apple-touch-icon.png", "robots.txt", "textos.txt", "textos-en.txt"]) {
    copyRecursive(file);
  }

  // Copy 404.html (non-prerendered so ES/EN switcher works in-place)
  const notFoundHtml = readText("404.html").replaceAll("v=20261202-phase2", `v=${BUILD_VERSION}`);
  writeOut("404.html", notFoundHtml);

  const sitemapEntries = [];
  let pageCount = 0;

  function addSitemapRoute(subPath, priority, lastmod = "2026-12-02") {
    sitemapEntries.push({
      es: canonicalUrl("es", subPath),
      en: canonicalUrl("en", subPath),
      priority,
      lastmod
    });
  }

  function emitBilingualPage({ subPath, distRel, priority, lastmod, buildForLang }) {
    for (const lang of ["es", "en"]) {
      const texts = textsByLang[lang];
      const spec = buildForLang(lang, texts);
      const html = renderPageShell({ lang, subPath, texts, ...spec });
      const outRel = lang === "en" ? path.posix.join("en", distRel) : distRel;
      writeOut(outRel, html);
      pageCount += 1;
    }
    if (priority) addSitemapRoute(subPath, priority, lastmod);
  }

  // 1. Home
  emitBilingualPage({
    subPath: "",
    distRel: "index.html",
    priority: "1.0",
    buildForLang: (lang, texts) => {
      const faqEntities = (texts.home.faqItems || []).map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }));
      const graph = [
        buildOrganizationSchema(lang, texts.home.metaDescription),
        {
          "@type": "SoftwareApplication",
          "name": "Kairós IA",
          "description": lang === "en"
            ? "Enterprise data governance platform: document digitization, operational validation, and ERP/PMS integration."
            : "Plataforma de gobierno del dato empresarial: centralización documental, validación operativa e integración con cualquier ERP o PMS.",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "url": SITE_ORIGIN,
          "provider": { "@id": `${SITE_ORIGIN}/#organization` }
        },
        {
          "@type": "SoftwareApplication",
          "name": "Kaito",
          "description": lang === "en"
            ? "Enterprise AI governance agent: role-based permissions, traceability, natural language queries, reporting, and task automation."
            : "Agente para el gobierno de la IA empresarial: permisos por rol y centro, trazabilidad, consultas en lenguaje natural, informes y tareas.",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "url": `${SITE_ORIGIN}/kaito/`,
          "provider": { "@id": `${SITE_ORIGIN}/#organization` }
        },
        {
          "@type": "WebSite",
          "name": "Kairós IA",
          "url": canonicalUrl(lang, ""),
          "inLanguage": lang,
          "publisher": { "@id": `${SITE_ORIGIN}/#organization` }
        }
      ];
      if (faqEntities.length) {
        graph.push({
          "@type": "FAQPage",
          "mainEntity": faqEntities
        });
      }
      return {
        title: texts.home.metaTitle,
        description: texts.home.metaDescription,
        preloadHero: true,
        mainHtml: renderHomeMain(lang, texts),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": graph
        }
      };
    }
  });

  // 2. Kaito
  emitBilingualPage({
    subPath: "kaito/",
    distRel: "kaito/index.html",
    priority: "0.9",
    buildForLang: (lang, texts) => {
      const kaitoFaqEntities = (texts.kaito.faqItems || []).map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }));
      const kaitoGraph = [
        {
          "@type": "SoftwareApplication",
          "@id": `${SITE_ORIGIN}/#kaito`,
          "name": "Kaito",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "url": canonicalUrl(lang, "kaito/"),
          "inLanguage": lang,
          "description": texts.kaito.metaDescription,
          "provider": {
            "@type": "Organization",
            "@id": `${SITE_ORIGIN}/#organization`,
            "name": "Kairós IA",
            "url": `${SITE_ORIGIN}/`,
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Palma de Mallorca",
              "addressRegion": "Illes Balears",
              "addressCountry": "ES"
            }
          }
        }
      ];
      if (kaitoFaqEntities.length) {
        kaitoGraph.push({
          "@type": "FAQPage",
          "mainEntity": kaitoFaqEntities
        });
      }
      return {
        title: texts.kaito.metaTitle,
        description: texts.kaito.metaDescription,
        mainHtml: renderKaitoMain(lang, texts),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": kaitoGraph
        }
      };
    }
  });

  // 3. Use cases (all 6)
  for (const ucEs of textsByLang.es.useCases) {
    emitBilingualPage({
      subPath: `casos-de-uso/${ucEs.id}/`,
      distRel: `casos-de-uso/${ucEs.id}/index.html`,
      priority: "0.8",
      buildForLang: (lang, texts) => {
        const item = texts.useCases.find((u) => u.id === ucEs.id);
        return {
          title: `${item.title} | Kairós IA`,
          description: item.microclaim || item.cardText || item.description,
          mainHtml: renderUseCaseMain(lang, texts, item)
        };
      }
    });
  }

  // 4. Contact
  emitBilingualPage({
    subPath: "contacto.html",
    distRel: "contacto.html",
    priority: "0.8",
    buildForLang: (lang, texts) => ({
      title: texts.contact.metaTitle,
      description: texts.contact.metaDescription || texts.contact.lead,
      mainHtml: renderContactMain(lang, texts)
    })
  });

  // 4b. Vertical Landing: Hotels Mallorca
  emitBilingualPage({
    subPath: "soluciones/inteligencia-artificial-hoteles-mallorca/",
    distRel: "soluciones/inteligencia-artificial-hoteles-mallorca/index.html",
    priority: "0.9",
    ogImage: `${SITE_ORIGIN}/assets/blog/ia-back-office-hotelero/reporting-informacion.webp`,
    buildForLang: (lang, texts) => {
      const h = texts.hotelLanding || {};
      const hotelFaqEntities = (h.faqItems || []).map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }));
      const hotelGraph = [
        {
          "@type": "SoftwareApplication",
          "name": "Kairós IA + Kaito",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "url": canonicalUrl(lang, "soluciones/inteligencia-artificial-hoteles-mallorca/"),
          "inLanguage": lang,
          "description": h.metaDescription,
          "provider": { "@id": `${SITE_ORIGIN}/#organization` }
        },
        {
          "@type": "Service",
          "name": h.title,
          "serviceType": lang === "en"
            ? "Hotel Back-Office Data & AI Governance Software"
            : "Software de gobierno del dato e IA para back-office hotelero",
          "url": canonicalUrl(lang, "soluciones/inteligencia-artificial-hoteles-mallorca/"),
          "provider": {
            "@type": "Organization",
            "@id": `${SITE_ORIGIN}/#organization`,
            "name": "Kairós IA",
            "url": `${SITE_ORIGIN}/`,
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Palma de Mallorca",
              "addressRegion": "Illes Balears",
              "addressCountry": "ES"
            }
          },
          "areaServed": [
            { "@type": "City", "name": "Palma de Mallorca" },
            { "@type": "AdministrativeArea", "name": "Illes Balears" },
            { "@type": "Country", "name": "España" }
          ]
        }
      ];
      if (hotelFaqEntities.length) {
        hotelGraph.push({
          "@type": "FAQPage",
          "mainEntity": hotelFaqEntities
        });
      }
      return {
        title: h.metaTitle,
        description: h.metaDescription,
        mainHtml: renderHotelLandingMain(lang, texts),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": hotelGraph
        }
      };
    }
  });

  // 4c. Vertical Local BOFU Landing: AI Agents Mallorca
  emitBilingualPage({
    subPath: "agentes-ia-empresas-mallorca/",
    distRel: "agentes-ia-empresas-mallorca/index.html",
    priority: "0.9",
    ogImage: `${SITE_ORIGIN}/assets/casos-de-uso/informacion-decision/pgd-plataforma-gobernanza-datos.webp`,
    buildForLang: (lang, texts) => {
      const m = texts.mallorcaAgentsLanding || {};
      const faqEntities = (m.faqItems || []).map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }));
      const graph = [
        {
          "@type": "SoftwareApplication",
          "name": "Kaito + Kairós IA",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "url": canonicalUrl(lang, "agentes-ia-empresas-mallorca/"),
          "inLanguage": lang,
          "description": m.metaDescription,
          "provider": { "@id": `${SITE_ORIGIN}/#organization` }
        },
        {
          "@type": "LocalBusiness",
          "@id": `${SITE_ORIGIN}/#local-mallorca`,
          "name": "Kairós IA",
          "url": `${SITE_ORIGIN}/`,
          "telephone": "+34695420273",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Palma de Mallorca",
            "addressRegion": "Illes Balears",
            "addressCountry": "ES"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": 39.5696,
            "longitude": 2.6502
          },
          "areaServed": [
            { "@type": "City", "name": "Palma de Mallorca" },
            { "@type": "AdministrativeArea", "name": "Illes Balears" },
            { "@type": "Country", "name": "España" }
          ]
        }
      ];
      if (faqEntities.length) {
        graph.push({
          "@type": "FAQPage",
          "mainEntity": faqEntities
        });
      }
      return {
        title: m.metaTitle,
        description: m.metaDescription,
        mainHtml: renderMallorcaAgentsMain(lang, texts),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": graph
        }
      };
    }
  });

  // 4d. Product BOFU Landing + Impact Simulator: AI Delivery Notes
  emitBilingualPage({
    subPath: "soluciones/digitalizacion-automatica-albaranes-ia/",
    distRel: "soluciones/digitalizacion-automatica-albaranes-ia/index.html",
    priority: "0.9",
    ogImage: `${SITE_ORIGIN}/assets/casos-de-uso/gestion-albaranes/interpretacion-del-albaran.webp`,
    buildForLang: (lang, texts) => {
      const d = texts.deliveryNotesLanding || {};
      const faqEntities = (d.faqItems || []).map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }));
      const graph = [
        {
          "@type": "SoftwareApplication",
          "name": "Kairós IA",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "url": canonicalUrl(lang, "soluciones/digitalizacion-automatica-albaranes-ia/"),
          "inLanguage": lang,
          "description": d.metaDescription,
          "provider": { "@id": `${SITE_ORIGIN}/#organization` }
        },
        {
          "@type": "LocalBusiness",
          "@id": `${SITE_ORIGIN}/#local-mallorca`,
          "name": "Kairós IA",
          "url": `${SITE_ORIGIN}/`,
          "telephone": "+34695420273",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Palma de Mallorca",
            "addressRegion": "Illes Balears",
            "addressCountry": "ES"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": 39.5696,
            "longitude": 2.6502
          },
          "areaServed": [
            { "@type": "City", "name": "Palma de Mallorca" },
            { "@type": "AdministrativeArea", "name": "Illes Balears" },
            { "@type": "Country", "name": "España" }
          ]
        }
      ];
      if (faqEntities.length) {
        graph.push({
          "@type": "FAQPage",
          "mainEntity": faqEntities
        });
      }
      return {
        title: d.metaTitle,
        description: d.metaDescription,
        mainHtml: renderDeliveryNotesMain(lang, texts),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": graph
        }
      };
    }
  });

  // 4e. Vertical Hotel BOFU Landing: Supplier Invoices
  emitBilingualPage({
    subPath: "soluciones/automatizar-facturas-proveedores-hoteles-ia/",
    distRel: "soluciones/automatizar-facturas-proveedores-hoteles-ia/index.html",
    priority: "0.9",
    ogImage: `${SITE_ORIGIN}/assets/blog/ia-back-office-hotelero/gestion-inteligente-facturas.webp`,
    buildForLang: (lang, texts) => {
      const f = texts.hotelInvoicesLanding || {};
      const faqEntities = (f.faqItems || []).map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }));
      const graph = [
        {
          "@type": "SoftwareApplication",
          "name": "Kairós IA",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "url": canonicalUrl(lang, "soluciones/automatizar-facturas-proveedores-hoteles-ia/"),
          "inLanguage": lang,
          "description": f.metaDescription,
          "provider": { "@id": `${SITE_ORIGIN}/#organization` },
          "areaServed": [
            { "@type": "City", "name": "Palma de Mallorca" },
            { "@type": "AdministrativeArea", "name": "Illes Balears" },
            { "@type": "Country", "name": "España" }
          ]
        }
      ];
      if (faqEntities.length) {
        graph.push({
          "@type": "FAQPage",
          "mainEntity": faqEntities
        });
      }
      return {
        title: f.metaTitle,
        description: f.metaDescription,
        mainHtml: renderHotelInvoicesMain(lang, texts),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": graph
        }
      };
    }
  });

  // 5. Ethics by Design
  emitBilingualPage({
    subPath: "ethic-by-design.html",
    distRel: "ethic-by-design.html",
    priority: "0.7",
    buildForLang: (lang, texts) => ({
      title: texts.ethic.metaTitle,
      description: texts.ethic.lead,
      mainHtml: renderEthicMain(lang, texts)
    })
  });

  // 6. About
  emitBilingualPage({
    subPath: "quienes-somos.html",
    distRel: "quienes-somos.html",
    priority: "0.6",
    buildForLang: (lang, texts) => {
      const about = mergeDeep(DEFAULT_ABOUT, texts.about || {});
      const leadSummary = String(about.lead || "").split("\n")[0];
      return {
        title: about.metaTitle,
        description: leadSummary,
        mainHtml: renderAboutMain(lang, texts),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AboutPage",
              "url": canonicalUrl(lang, "quienes-somos.html"),
              "name": about.metaTitle,
              "inLanguage": lang,
              "mainEntity": { "@id": `${SITE_ORIGIN}/#organization` }
            },
            buildOrganizationSchema(lang, leadSummary)
          ]
        }
      };
    }
  });

  // 7. Legal pages (Terms & Privacy)
  for (const legalFile of ["terminos.html", "privacidad.html"]) {
    emitBilingualPage({
      subPath: legalFile,
      distRel: legalFile,
      priority: "0.3",
      buildForLang: (lang) => {
        const entry = legalData[lang][legalFile];
        return {
          title: entry.title,
          description: entry.description,
          mainHtml: `<main>\n${entry.html}\n    </main>`
        };
      }
    });
  }

  // 8. Blog index
  emitBilingualPage({
    subPath: "blog/",
    distRel: "blog/index.html",
    priority: "0.8",
    buildForLang: (lang) => ({
      title: blogData.ui[lang].metaTitle,
      description: blogData.ui[lang].metaDescription,
      includeBlogAssets: true,
      mainHtml: renderBlogIndexMain(lang)
    })
  });

  // 9. Clean static blog article pages
  for (const post of blogData.posts) {
    emitBilingualPage({
      subPath: `blog/${post.slug}/`,
      distRel: `blog/${post.slug}/index.html`,
      priority: "0.7",
      lastmod: post.publishedAt,
      buildForLang: (lang) => {
        const content = post.content[lang] || post.content.es;
        const ogImg = post.coverImage ? `${SITE_ORIGIN}${blogAssetPath(post.coverImage)}` : DEFAULT_OG_IMAGE;
        return {
          title: `${content.title} | Kairós IA`,
          description: content.excerpt,
          ogType: "article",
          ogImage: ogImg,
          publishedTime: post.publishedAt,
          includeBlogAssets: true,
          mainHtml: renderBlogArticleMain(post, lang),
          jsonLd: {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Article",
                "headline": content.title,
                "description": content.excerpt,
                "datePublished": post.publishedAt,
                "dateModified": post.updatedAt || post.publishedAt,
                "inLanguage": lang,
                "image": [ogImg],
                ...(Array.isArray(post.tags) && post.tags.length ? { "keywords": post.tags.join(", ") } : {}),
                "author": { "@id": `${SITE_ORIGIN}/#organization` },
                "publisher": { "@id": `${SITE_ORIGIN}/#organization` },
                "mainEntityOfPage": canonicalUrl(lang, `blog/${post.slug}/`)
              },
              buildOrganizationSchema(lang, textsByLang[lang].home.metaDescription)
            ]
          }
        };
      }
    });
  }

  // 10. Backwards-compatible blog/articulo.html fallback (noindex)
  emitBilingualPage({
    subPath: "blog/articulo.html",
    distRel: "blog/articulo.html",
    priority: null,
    buildForLang: (lang) => ({
      title: blogData.ui[lang].metaTitle,
      description: blogData.ui[lang].metaDescription,
      noindex: true,
      includeBlogAssets: true,
      mainHtml: `<main data-blog-article></main>\n    <noscript><p class="blog-noscript">${lang === "en" ? "Enable JavaScript to read this blog post." : "Activa JavaScript para leer esta entrada del blog."}</p></noscript>`
    })
  });

  // 11. Generate dist/sitemap.xml with hreflang alternates
  const urlBlocks = sitemapEntries.flatMap(({ es, en, priority, lastmod }) => {
    const alts = [
      `    <xhtml:link rel="alternate" hreflang="es" href="${escapeHtml(es)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(en)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(es)}"/>`
    ].join("\n");
    return [es, en].map((loc) => `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n${alts}\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`);
  }).join("\n");

  const gameUrlBlock = `  <url>\n    <loc>${escapeHtml(`${SITE_ORIGIN}/juego/`)}</loc>\n    <lastmod>2026-12-04</lastmod>\n    <priority>0.7</priority>\n  </url>`;
  const puzzleUrlBlock = `  <url>\n    <loc>${escapeHtml(`${SITE_ORIGIN}/puzzle/`)}</loc>\n    <lastmod>2026-12-07</lastmod>\n    <priority>0.6</priority>\n  </url>`;

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlBlocks}\n${gameUrlBlock}\n${puzzleUrlBlock}\n</urlset>\n`;
  writeOut("sitemap.xml", sitemapXml);

  // 12. Generate dist/llms.txt and dist/llms-full.txt for AI/LLM search (GEO)
  const geoPosts = blogData.posts.filter((post) => post.published !== false && !post.slug.includes("odoo"));
  const cleanLine = (value) => String(value || "").replace(/\s+/g, " ").trim();
  const sanitizeGeoText = (value) => cleanLine(value)
    .replace(/\bpara\s+Odoo\s+y\s+ERP\b/gi, "para ERP y PMS")
    .replace(/\bfor\s+Odoo\s*&\s*ERP\b/gi, "for ERP & PMS")
    .replace(/\bcon\s+Odoo,\s*ERP\s+y\b/gi, "con cualquier ERP, PMS y")
    .replace(/\bwith\s+Odoo,\s*Custom\s+ERPs,\s*and\b/gi, "with any ERP, PMS, and")
    .replace(/\bcon\s+Odoo\s+y\s+Kaito\b/gi, "con cualquier ERP/PMS y Kaito")
    .replace(/\bnative\s+Odoo\s+and\s+Kaito\s+integration\b/gi, "agnostic ERP/PMS and Kaito integration")
    .replace(/\bOdoo\b/gi, "ERP/PMS");
  const formatPostLinks = (lang) => geoPosts.map((post) => {
    const content = post.content[lang] || post.content.es;
    const prefix = lang === "en" ? "/en" : "";
    return `- [${sanitizeGeoText(content.title)}](${SITE_ORIGIN}${prefix}/blog/${post.slug}/) (${post.publishedAt}): ${sanitizeGeoText(content.excerpt)}`;
  }).join("\n");

  const llmsHeader = [
    "# Kairós IA y Kaito",
    "",
    "> Plataforma empresarial de gobierno del dato (Kairós IA) y gobierno de la inteligencia artificial (Kaito), desarrollada en Palma de Mallorca (Illes Balears, España) para organizaciones, cadenas hoteleras y grupos empresariales en España e internacionales.",
    "",
    "## Qué hace cada producto",
    "",
    "- **Kairós IA (Producto 1 · Gobierno del dato y procesos):** Digitaliza, centraliza, concilia y valida documentación operativa y datos maestros (contratos, albaranes, facturas, pedidos, partes de trabajo, CAE, recibos bancarios) antes de integrarlos en cualquier **ERP, PMS, CRM o aplicación corporativa** mediante el Conector Inteligente®, con automatización y reglas de validación a medida y supervisión humana por excepción.",
    "- **Kaito (Producto 2 · Gobierno de la IA empresarial):** Capa gobernada de acceso conversacional, consultas en lenguaje natural, análisis ejecutivos, alertas y tareas programadas sobre los datos previamente estructurados y validados por Kairós IA, con control de permisos por rol y trazabilidad completa.",
    "",
    "## Arquitectura, contacto y entidad oficial",
    "",
    "- Software **100% agnóstico de ERP, PMS y CRM**: se integra sobre los sistemas existentes sin obligar a sustituirlos (ERP, PMS hotelero, compras, contabilidad, inventario, herramientas internas o de BI).",
    "- Enfoque **Ethics by Design**: control de acceso por perfil, trazabilidad de validaciones, separación entre automatización segura y supervisión humana.",
    "- Sede y área de servicio: Palma de Mallorca, Illes Balears, España.",
    "- Contacto oficial: `info@kairosia.digital` · Teléfonos: `+34 695 420 273` / `+34 619 920 747`.",
    ...(OFFICIAL_SAME_AS.length ? [`- Perfiles verificados: ${OFFICIAL_SAME_AS.join(" | ")}`] : [])
  ].join("\n");

  const llmsTxt = [
    llmsHeader,
    "",
    "## Páginas principales (Español)",
    "",
    `- [Inicio: Kairós IA y Kaito](${SITE_ORIGIN}/): Presentación de ambos productos, casos de uso y preguntas frecuentes.`,
    `- [Kaito: Agente y gobierno de IA](${SITE_ORIGIN}/kaito/): Arquitectura, permisos, consultas en lenguaje natural y ejemplos de uso.`,
    `- [Agentes de IA para Empresas en Mallorca](${SITE_ORIGIN}/agentes-ia-empresas-mallorca/): Kaito y Kairós IA para grupos hoteleros, distribución y back-office corporativo en Palma de Mallorca e Illes Balears, agnóstico de ERP, PMS o CRM.`,
    `- [IA para Hoteles en Mallorca](${SITE_ORIGIN}/soluciones/inteligencia-artificial-hoteles-mallorca/): Automatización de back-office hotelero (facturas, albaranes F&B, contratos TTOO y reporting multi-hotel con Kaito conectado a cualquier PMS o ERP).`,
    `- [Digitalización automática de albaranes con IA](${SITE_ORIGIN}/soluciones/digitalizacion-automatica-albaranes-ia/): Extracción de albaranes manuscritos o en foto móvil, validación 3-way matching, simulador de ahorro e integración agnóstica con cualquier ERP o PMS.`,
    `- [Automatizar facturas de proveedores en hoteles con IA](${SITE_ORIGIN}/soluciones/automatizar-facturas-proveedores-hoteles-ia/): Captura multicanal, conciliación con albaranes F&B y tarifas pactadas, aprobaciones por hotel y centro de coste e integración agnóstica con cualquier PMS o ERP.`,
    `- [Centralización documental y de datos](${SITE_ORIGIN}/casos-de-uso/centralizacion-documental-datos/): Unificación de documentos y datos de ERP o PMS.`,
    `- [Gestión inteligente de facturas](${SITE_ORIGIN}/casos-de-uso/automatizacion-facturas/): Lectura, validación, detección de incidencias e integración en sistemas de gestión.`,
    `- [Gestión inteligente de albaranes](${SITE_ORIGIN}/casos-de-uso/automatizacion-registro-albaranes/): Digitalización y validación operativa desde la entrada del albarán.`,
    `- [Conciliación](${SITE_ORIGIN}/casos-de-uso/conciliacion/): Contrastación de pedidos, albaranes y facturas y gestión por excepción.`,
    `- [Gestión inteligente de contratos](${SITE_ORIGIN}/casos-de-uso/gestion-contratos/): Extracción estructurada, vencimientos, renovaciones y alertas contractuales.`,
    `- [Automatización y validación a medida](${SITE_ORIGIN}/casos-de-uso/automatizacion-validacion-medida/): Reglas de negocio, flujos de aprobación y trazabilidad sobre cualquier ERP o PMS.`,
    `- [Información y decisión (PGD)](${SITE_ORIGIN}/casos-de-uso/informacion-decision/): Plataforma de Gobernanza de Datos, indicadores y reporting transversal.`,
    `- [Ethics by Design](${SITE_ORIGIN}/ethic-by-design.html): Principios de gobierno responsable de datos e inteligencia artificial.`,
    `- [Quiénes somos](${SITE_ORIGIN}/quienes-somos.html): Equipo y trayectoria desde Palma de Mallorca.`,
    `- [Solicitar demo / Contacto](${SITE_ORIGIN}/contacto.html): Formulario de demostración y contacto.`,
    "",
    "## Publicaciones y guías del Blog (Español)",
    "",
    `- [Blog de Kairós IA](${SITE_ORIGIN}/blog/): Guías técnicas y ejecutivas sobre gobierno del dato, automatización de back-office e IA empresarial.`,
    formatPostLinks("es"),
    "",
    "## Key Pages (English)",
    "",
    `- [Home: Kairós IA & Kaito](${SITE_ORIGIN}/en/): Data governance platform and enterprise AI governance overview.`,
    `- [Kaito: Enterprise AI Agent](${SITE_ORIGIN}/en/kaito/): Permission-controlled natural language analytics and scheduled monitoring.`,
    `- [AI Agents for Companies in Mallorca](${SITE_ORIGIN}/en/agentes-ia-empresas-mallorca/): Enterprise AI governance and agents in Palma de Mallorca & Balearic Islands, PMS/ERP/CRM-agnostic.`,
    `- [AI for Hotels in Mallorca](${SITE_ORIGIN}/en/soluciones/inteligencia-artificial-hoteles-mallorca/): Hotel back-office automation (invoices, F&B delivery notes, tour-operator contracts, and multi-property reporting).`,
    `- [Automated Delivery Note Digitisation with AI](${SITE_ORIGIN}/en/soluciones/digitalizacion-automatica-albaranes-ia/): Handwritten and mobile delivery note extraction, 3-way matching, and savings simulator connected to any ERP or PMS.`,
    `- [Automate Hotel Supplier Invoices with AI](${SITE_ORIGIN}/en/soluciones/automatizar-facturas-proveedores-hoteles-ia/): Pre-posting invoice validation, F&B delivery note matching, per-hotel approval routing, and PMS/ERP-agnostic integration.`,
    `- [Centralisation of Documents & Data](${SITE_ORIGIN}/en/casos-de-uso/centralizacion-documental-datos/): Unified documents and operational records across any ERP or PMS.`,
    `- [Intelligent Invoice Management](${SITE_ORIGIN}/en/casos-de-uso/automatizacion-facturas/): Automated invoice capture, validation, and posting control.`,
    `- [Intelligent Delivery Note Processing](${SITE_ORIGIN}/en/casos-de-uso/automatizacion-registro-albaranes/): Operational validation from goods receipt to ERP.`,
    `- [3-Way Matching & Reconciliation](${SITE_ORIGIN}/en/casos-de-uso/conciliacion/): Cross-checking purchase orders, delivery notes, and invoices by exception.`,
    `- [Intelligent Contract Management](${SITE_ORIGIN}/en/casos-de-uso/gestion-contratos/): Structured clause extraction, renewals, and compliance alerts.`,
    `- [Custom Automation & Validation](${SITE_ORIGIN}/en/casos-de-uso/automatizacion-validacion-medida/): Business rules, approval workflows, and traceability over any ERP or PMS.`,
    `- [Information & Decision (PGD)](${SITE_ORIGIN}/en/casos-de-uso/informacion-decision/): Governed KPIs and cross-company executive reporting.`,
    `- [Ethics by Design](${SITE_ORIGIN}/en/ethic-by-design.html): Responsible enterprise data and AI governance principles.`,
    `- [About Us](${SITE_ORIGIN}/en/quienes-somos.html): Team and background in Palma de Mallorca.`,
    `- [Request a Demo](${SITE_ORIGIN}/en/contacto.html): Contact and live product demonstration.`,
    "",
    "## Blog & Guides (English)",
    "",
    `- [Kairós IA Blog (EN)](${SITE_ORIGIN}/en/blog/): Technical and executive guides on enterprise data governance, back-office automation, and AI agents.`,
    formatPostLinks("en"),
    "",
    "## Contexto completo y Sitemap",
    "",
    `- [Full LLM Knowledge Corpus (FAQs + Guides Index)](${SITE_ORIGIN}/llms-full.txt)`,
    `- [XML Sitemap (ES + EN hreflang)](${SITE_ORIGIN}/sitemap.xml)`,
    ""
  ].join("\n");

  const faqSectionsSpec = [
    { key: "home", esLabel: "Inicio (Kairós IA y Kaito)", enLabel: "Home (Kairós IA & Kaito)", subPath: "" },
    { key: "kaito", esLabel: "Kaito (Agente y Gobierno de IA)", enLabel: "Kaito (Enterprise AI Agent)", subPath: "kaito/" },
    { key: "mallorcaAgentsLanding", esLabel: "Agentes de IA en Mallorca", enLabel: "AI Agents in Mallorca", subPath: "agentes-ia-empresas-mallorca/" },
    { key: "hotelLanding", esLabel: "IA para Hoteles en Mallorca", enLabel: "AI for Hotels in Mallorca", subPath: "soluciones/inteligencia-artificial-hoteles-mallorca/" },
    { key: "deliveryNotesLanding", esLabel: "Digitalización Automática de Albaranes con IA", enLabel: "AI Delivery Note Digitisation", subPath: "soluciones/digitalizacion-automatica-albaranes-ia/" },
    { key: "hotelInvoicesLanding", esLabel: "Automatizar Facturas de Proveedores en Hoteles con IA", enLabel: "Automate Hotel Supplier Invoices with AI", subPath: "soluciones/automatizar-facturas-proveedores-hoteles-ia/" }
  ];

  const formatFaqCorpus = (lang) => faqSectionsSpec.map((spec) => {
    const section = textsByLang[lang][spec.key] || {};
    const items = Array.isArray(section.faqItems) ? section.faqItems : [];
    if (!items.length) return "";
    const label = lang === "en" ? spec.enLabel : spec.esLabel;
    const url = canonicalUrl(lang, spec.subPath);
    const qaLines = items.map((item) => `#### ${sanitizeGeoText(item.question)}\n${sanitizeGeoText(item.answer)}`).join("\n\n");
    return `### ${label}\nURL: ${url}\n\n${qaLines}`;
  }).filter(Boolean).join("\n\n");

  const formatFullBlogCorpus = (lang) => geoPosts.map((post) => {
    const content = post.content[lang] || post.content.es;
    const prefix = lang === "en" ? "/en" : "";
    const url = `${SITE_ORIGIN}${prefix}/blog/${post.slug}/`;
    const headings = (content.sections || []).map((s) => sanitizeGeoText(s.heading)).filter(Boolean);
    return [
      `### ${sanitizeGeoText(content.title)}`,
      `- URL: ${url}`,
      `- Fecha: ${post.publishedAt}`,
      `- Resumen: ${sanitizeGeoText(content.excerpt)}`,
      ...(headings.length ? [`- Temas cubiertos: ${headings.join(" | ")}`] : [])
    ].join("\n");
  }).join("\n\n");

  const llmsFullTxt = [
    llmsHeader,
    "",
    "## Comparativa rápida: Kairós IA vs Kaito",
    "",
    "| Dimensión | Kairós IA (Gobierno del dato) | Kaito (Gobierno de la IA empresarial) |",
    "| :--- | :--- | :--- |",
    "| Rol principal | Captura, extracción, validación determinista, conciliación y flujo documental antes del ERP/PMS | Capa conversacional gobernada, consultas en lenguaje natural, análisis y tareas programadas |",
    "| Entradas típicas | Facturas, albaranes (F&B/logística), pedidos, contratos, partes de trabajo, CAE, recibos | Preguntas de negocio de dirección, finanzas, compras u operaciones y consultas periódicas |",
    "| Control y seguridad | Reglas de negocio, tolerancias, detección de duplicados/errores y revisión humana por excepción | Permisos estrictos por rol, empresa, hotel o centro de coste; cero mezcla de datos |",
    "| Integración | 100% agnóstica con cualquier ERP, PMS hotelero, CRM o BI vía Conector Inteligente® | Opera sobre datos ya validados y gobernados por Kairós IA y sistemas conectados |",
    "",
    "## Base de conocimiento · Preguntas frecuentes (Español)",
    "",
    formatFaqCorpus("es"),
    "",
    "## Knowledge Base · Frequently Asked Questions (English)",
    "",
    formatFaqCorpus("en"),
    "",
    "## Guías y artículos técnicos completos (Español)",
    "",
    formatFullBlogCorpus("es"),
    "",
    "## Technical Guides & Articles (English)",
    "",
    formatFullBlogCorpus("en"),
    "",
    "## Índice resumido y Sitemap",
    "",
    `- [llms.txt (índice rápido)](${SITE_ORIGIN}/llms.txt)`,
    `- [sitemap.xml (${sitemapEntries.length * 2} URLs ES+EN)](${SITE_ORIGIN}/sitemap.xml)`,
    ""
  ].join("\n");

  writeOut("llms.txt", llmsTxt);
  writeOut("llms-full.txt", llmsFullTxt);

  const elapsed = Date.now() - t0;
  console.log(`Pre-rendered ${pageCount} HTML pages (+ 404.html + sitemap.xml with ${sitemapEntries.length * 2} URLs + llms.txt + llms-full.txt) into dist/ in ${elapsed} ms`);
}

main();
