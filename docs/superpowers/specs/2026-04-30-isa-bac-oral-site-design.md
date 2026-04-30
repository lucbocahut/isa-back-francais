# Isadora — Site de révision pour l'oral du bac de français

**Date:** 2026-04-30
**Status:** Draft pending user review
**Author:** Luc + Claude

## Goal

Build a static website that serves as a complete revision tool for Isadora's EAF (Épreuve Anticipée de Français) oral exam. The site holds the 11 texts of her descriptif, each accompanied by a full **explication linéaire**, a worked **question de grammaire**, an **ouverture** suggestion, and **theme tags** that cross-reference texts sharing common bac themes. The analyses must reach a quality high enough to serve as her primary preparation for any text not reviewed with her teacher.

## Phase 1 (this spec) vs Phase 2

- **Phase 1:** content generation + read-only static site, deployed to a public URL accessible from browser and phone.
- **Phase 2 (out of scope, design hooks only):** personal annotations / study notes, quizzes, search, audio practice. The data model in Phase 1 must allow these to slot in without rework.

## Stack & deployment

- **Framework:** Astro 4+ with TypeScript and content collections.
- **Output:** static HTML; no server runtime required.
- **Hosting:** Cloudflare Pages (free tier), GitHub repo with auto-deploy on push to `main`.
- **Local dev:** `npm run dev` (port 4321). `npm run build` for production. `npm run preview` to test the build locally.
- **Node version:** Node 20 LTS. Pin in `.nvmrc`.

## Repository layout

```
/isa-back-francais
├── src/
│   ├── content/
│   │   ├── config.ts             # Zod schemas for collections
│   │   ├── texts/                # 11 .md files, one per text
│   │   └── themes/               # ~15 .md files, one per major theme
│   ├── pages/
│   │   ├── index.astro           # Landing: all 11 texts grouped by parcours
│   │   ├── textes/[slug].astro   # Per-text page (the main content)
│   │   ├── themes/index.astro    # Theme overview
│   │   ├── themes/[slug].astro   # Texts sharing a theme
│   │   └── parcours/[slug].astro # Texts within a parcours
│   ├── layouts/
│   │   └── BaseLayout.astro
│   ├── components/
│   │   ├── ThemeBadge.astro
│   │   ├── TextCard.astro
│   │   ├── MouvementSection.astro
│   │   └── ProcedeCallout.astro
│   └── styles/
│       └── global.css
├── public/
│   └── originals/                # 11 source photos for "Voir l'original" link
├── docs/superpowers/
│   ├── specs/                    # this file
│   └── plans/                    # implementation plans
├── astro.config.mjs
├── tsconfig.json
├── package.json
└── .nvmrc
```

## Content model

### Text collection (`src/content/texts/*.md`)

Frontmatter (validated by Zod schema):

```yaml
slug: zola-loeuvre-1886           # URL-safe id
title: L'Œuvre                    # work title
excerpt_title: ~                  # optional sub-title for the excerpt
author: Émile Zola
author_dates: 1840–1902
year: 1886
objet_etude: Le roman et le récit du XVIIIe au XXIe siècle
parcours: Personnages en marge, plaisirs du romanesque
parcours_inferred: true           # true if we deduced rather than confirmed
mouvements:                       # ordered list, used for the explication
  - title: Le geste créateur dans l'élan
    range: lignes 1–14
  - title: La chute et le doute
    range: lignes 15–30
themes:                           # major theme IDs, ~3–6 per text
  - art-et-creation
  - condition-humaine
  - revolte
motifs:                           # free-form text-specific motifs
  - le Salon parisien
  - la peinture en plein air
  - la folie créatrice
original_image: zola-loeuvre.jpeg # filename in /public/originals/
question_grammaire:
  - sentence: "Il jeta en quelques jours une esquisse d'ensemble, et la grande œuvre eut commencé."
    type: temps verbaux et aspects
ouverture:
  - "Balzac, *Le Chef-d'œuvre inconnu* (1831) — la même obsession du chef-d'œuvre impossible."
  - "Proust, *La Recherche* — la création comme rachat du temps."
```

Body of the markdown file is the **explication linéaire**, organized as:

1. **Introduction** — auteur/œuvre, contexte historique et littéraire, situation du passage, lecture (notée comme "[lecture du texte]"), problématique, annonce des mouvements.
2. **Analyse par mouvements** — one `## Mouvement N — titre` heading per mouvement, with line-by-line / phrase-by-phrase commentary citing **procédés littéraires** (figures de style, registres, champs lexicaux, syntaxe, ponctuation, modalités, temps verbaux). Quotes use `> «  »` format.
3. **Conclusion** — réponse à la problématique + ouverture.
4. **Question de grammaire** — for each candidate sentence in frontmatter: full grammatical analysis (nature/fonction, classe grammaticale, structure de la phrase, justification du choix d'analyse).
5. **Ouverture détaillée** — short paragraph per ouverture pointing the bridge to other works/movements.

The full text excerpt is rendered separately at the top of the page from a `texte.md` partial (or kept inline above the analysis).

### Theme collection (`src/content/themes/*.md`)

```yaml
id: condition-humaine
name: La condition humaine
slug: condition-humaine
color_hex: "#7B5E57"               # warm bark
short_description: La fragilité, la finitude et la quête de sens.
```

Body: a 100–200 word essay about the theme as it appears across the bac canon, useful as exam-day refresher.

### Theme list (Phase 1, anchored in bac canon)

The set is fixed for Phase 1 (~15 themes). Each text gets 3–6.

1. La condition humaine
2. L'amour et la passion
3. Le pouvoir et la politique
4. La nature et le paysage
5. Le temps et la mémoire
6. L'art et la création
7. La révolte et la liberté
8. La mort et le tragique
9. La condition féminine
10. L'argent, le travail, la société
11. Le rêve, l'imaginaire, l'ailleurs
12. La satire et la critique sociale
13. La science, le progrès, le savoir
14. L'enfance et la jeunesse
15. La guerre et la violence

The list can be revised once all 11 texts are analyzed if a theme has zero matches or a sixteenth one is clearly needed.

## Pages

### `/` — Index

- Hero: "Oral du bac de français — Isadora — descriptif".
- Texts grouped by **parcours**, each text shown as a card: title, author, year, ~3 most prominent themes as colored badges.
- Footer with link to `/themes/`.

### `/textes/[slug]` — Text page (the workhorse)

Layout (single-column on mobile, two-column on desktop ≥ 1024px):

- **Header:** auteur (dates), œuvre (année), objet d'étude, parcours.
- **Texte intégral** — the excerpt, with footnotes preserved as `<sup>` references.
- **Lien "Voir l'original"** → opens the photo in a lightbox.
- **Introduction** of the explication linéaire.
- **Mouvements** — collapsible sections, each with title, range, and analyse détaillée. Procédés littéraires highlighted in a distinct callout style.
- **Conclusion + ouverture(s)** — paragraph form.
- **Question(s) de grammaire** — boxed section.
- **Sidebar (desktop) / bottom (mobile):** theme badges (clickable → theme page), motifs, parcours link, "texte précédent / suivant" navigation.

### `/themes/` — Theme overview

Grid of all major themes with their color and short description; click → theme page.

### `/themes/[slug]` — Theme detail

- Theme name, color band, full description.
- Grid of all texts tagged with this theme.

### `/parcours/[slug]` — Parcours detail

Texts in this parcours, with the parcours wording and a one-paragraph framing.

## Visual design

- **Aesthetic:** warm and study-friendly. Mature, not childish.
- **Typography:**
  - Body: **Spectral** (serif), 18px base, 1.7 line-height, max-width 68ch for prose.
  - Headings: **Spectral SC** or Spectral italic for variants.
  - UI / labels: **Inter** sans-serif, smaller weight 400/500.
- **Color palette (cream/parchment background):**
  - Background: `#FBF7F0` (parchment)
  - Surface: `#FFFFFF`
  - Body text: `#2B2418` (warm dark)
  - Muted text: `#6B5E50`
  - Accent (links, primary): `#8B3A2A` (terracotta)
  - Border: `#E8DFD2`
- **Theme colors** (badges + theme pages): each major theme gets a hand-picked warm earth tone (rose, sage, burgundy, slate, ochre, terracotta, plum, sand, moss, bark, brick, indigo, ivory, olive, ash). Color is metadata in the theme registry.
- **Layout:** generous whitespace, ragged-right (`text-align: left`), drop caps optional on introductions.
- **Icons:** minimal, Lucide or none.

## Content generation pipeline

This is the bulk of the work. Order:

1. **OCR each image** → save raw text to `src/content/texts/<slug>/source.txt` (or inline in markdown). Manual proofread pass for OCR errors and footnotes.
2. **For each text, in this order:**
   1. Identify auteur, œuvre, year, infer **objet d'étude** + **parcours** (mark `parcours_inferred: true`).
   2. Identify natural **mouvements** (typically 2–3, occasionally 4).
   3. Write the **explication linéaire** in full.
   4. Pick 3–6 **major themes** from the registry; add 3–5 free-form **motifs**.
   5. Pick 1–2 **questions de grammaire** candidates and write the worked analysis.
   6. Write 2–3 **ouverture** suggestions.
3. **Validate** the whole set: every major theme has ≥ 1 text, every text has ≥ 3 themes, all parcours are non-empty.

Pilot the pipeline on **one text first** (probably the Zola — best OCR yield based on the sample). Validate the format and aesthetic with Luc/Isadora before generating the other 10. Iterate on a single text is much cheaper than redoing 11.

## Error handling and edge cases

- **OCR failures:** if a text has illegible passages, mark them `[illisible]` in the source and skip them in the analysis. Flag in the page footer "passages illisibles non analysés".
- **Unknown parcours:** infer from content + author; mark `parcours_inferred: true`. Show a small "à confirmer" badge on the page so Isadora can correct it after checking with her teacher.
- **No matching theme:** if a text doesn't fit any major theme well, it's a sign the registry needs a 16th theme — add it rather than mis-tagging.

## Testing & verification

This is a content site, not a logic-heavy app. Verification = three checks:

1. `astro build` exits clean (typecheck + Zod schema validation passes).
2. Manual smoke test of all generated routes (link-checker over `dist/`).
3. **Content review** by Luc on the first generated text before scaling to all 11.

## Phase 2 hooks (design-only)

- **Annotations:** add a `notes` content collection keyed by `text_slug + position`. The text page reads matching notes and renders them in the margin.
- **Quizzes:** add a `quizzes` collection generated from each text's themes, key quotes, procédés. Could be a small client-side Alpine.js or Preact island, no backend.
- **Search:** Pagefind (zero-config static search) over the built site.
- **Audio practice:** a record-and-playback web component using `MediaRecorder`. No backend required if recordings stay in IndexedDB.

## Open items (for after generation)

- Decide whether to publish at a custom domain or `isa-bac.pages.dev`.
- Decide whether the original photo images should be kept in the public repo or moved to a private bucket (depends on whether the texts are copyrighted; for a private study site this is generally fine but worth noting).

## Out of scope (Phase 1)

- Authentication (the site is public-by-URL, no login).
- Backend or database.
- Editing the analyses inside the site (Phase 2).
- Internationalisation (French only).
