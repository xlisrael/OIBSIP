# NF Tribute Page — Oasis Infobyte Internship

A polished, responsive, single-page tribute to **Nathan "NF" Feuerstein** — rapper, singer, songwriter and record producer — built for **Task 2 (Tribute Page)** of **Level 2** in the Oasis Infobyte Web Development & Designing Internship.

> **Tagline:** Real Music. Unfiltered Emotion.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Directory Structure](#directory-structure)
- [Setup & Running](#setup--running)
- [Customisation](#customisation)
- [Submission Metadata](#submission-metadata)
- [Content Sources & Credits](#content-sources--credits)

---

## Overview

The page tells NF's story across six distinct sections: a cinematic header, an annotated hero image with quick facts, a four-paragraph biography, a nine-milestone career timeline (2010–2023), a lyric spotlight, and a closing "legacy" section. It uses only semantic HTML5 and hand-written CSS3 — no frameworks, no JavaScript, and no build step.

The visual language is intentionally dark and editorial: charcoal and deep-black section bands, muted white type, silver accents, a fine technical grid, and NF's stylised `ИF` monogram used as a watermark.

---

## Features

### Content & structure

- **Header** with the full title *Nathan "NF" Feuerstein*, the tagline *"Real Music. Unfiltered Emotion."*, artist roles, and two calls to action.
- **Primary navigation** with in-page anchors to every major section.
- **Hero** featuring a freely licensed photograph of NF performing in 2016, four decorative frame corners, a descriptive caption, and a four-cell quick-facts strip (birth, first release, breakthrough, latest chapter).
- **Biography** with four detailed, structured paragraphs covering:
  1. Early life in Gladwin, Michigan; difficult home life; writing in the family van and recording on a karaoke machine; Eminem / Adele / Ed Sheeran influences; the self-released *Moments*, *Alone* and *I'm Free*.
  2. Signing with Capitol CMG; *Mansion* (2015); *Therapy Session* (2016), its Billboard peak and Dove Award.
  3. *Perception* (2017) going No. 1 on the Billboard 200; the multi-platinum, billion-spin hit "Let You Down"; *The Search* (2019) and world tours.
  4. *CLOUDS* (2021) and *HOPE* (2023); raw vulnerable lyricism, cinematic production and independence from industry tropes.
- **Sticky artist-at-a-glance sidebar** with origin, active years, influences and label details.
- **Timeline** of nine career milestones from 2010 to 2023, each with a year badge and a category tag.
- **Quote block** with oversized quotation marks, a desaturated Unsplash concert texture and an accurate lyric attribution to "If You Want Love" (*Perception*, 2017).
- **Legacy section** with three cards: Raw vulnerability, Cinematic production, Independent spirit.
- **Footer** crediting the page author and the Oasis Infobyte internship submission details.

### Design & interaction

- Dark/cinematic aesthetic: slate header, charcoal biography/legacy, near-black timeline, ink-black footer — four contrasting backgrounds.
- Two Google Font families: **Cinzel** (display headings) and **Inter** (body copy).
- Subtle hover effects on timeline cards, legacy cards, navigation links, buttons and the hero image.
- Smooth anchor scrolling with a CSS-only animated scroll cue.
- Fully responsive across desktop, tablet and mobile using CSS Grid, Flexbox and three breakpoints (960px / 640px / 420px).
- Accessibility-minded: semantic landmarks, `aria-labelledby` headings, descriptive `alt` text, a skip link, visible focus states and a `prefers-reduced-motion` fallback.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Markup | HTML5 (semantic elements, ARIA labels) |
| Styling | Custom CSS3 (Grid, Flexbox, custom properties, media queries) |
| Typography | Google Fonts — Cinzel + Inter |
| Imagery | Wikimedia Commons (NF photo) + Unsplash (quote-section texture) |
| JavaScript | None |
| Dependencies / build step | None |

---

## Directory Structure

```
OIBSIP/
└── WebDev-L2-TributePage/
    ├── index.html   # Semantic page structure and all content
    ├── style.css    # Complete custom responsive styling
    └── README.md    # Project documentation (this file)
```

---

## Setup & Running

No installation or build tooling is required.

### Option 1 — Open directly

1. Download or clone the `OIBSIP` repository.
2. Navigate to `OIBSIP/WebDev-L2-TributePage/`.
3. Double-click `index.html` (or open it in any modern browser).

### Option 2 — Local web server (recommended)

```bash
cd OIBSIP/WebDev-L2-TributePage
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

> An internet connection is needed for the Google Fonts and the two remote images. If you are offline, the page still renders with the declared system-font fallbacks and a neutral dark background.

---

## Customisation

| What to change | Where |
| --- | --- |
| Replace `[Your Name]` with your name | `index.html` — footer credit line and `<meta name="author">` |
| Swap the hero photograph | `index.html` — the `<img src>` inside `.hero-image-wrap` (an Unsplash alternative is documented in the HTML comment) |
| Change the quote-section texture | `style.css` — `.quote-section::before` background URL |
| Adjust colours | `style.css` — the custom properties in `:root` |
| Add a later milestone | `index.html` — append an `<li class="timeline-item">` to `.timeline-list` |

---

## Submission Metadata

| Field | Detail |
| --- | --- |
| **Program** | Oasis Infobyte Web Development & Designing Internship |
| **Track** | Web Development |
| **Level** | Level 2 |
| **Task** | Task 2 — Tribute Page |
| **Subject** | Nathan "NF" Feuerstein |
| **Files submitted** | `index.html`, `style.css`, `README.md` |

---

## Content Sources & Credits

- Artist biography and career facts: [NF — Wikipedia](https://en.wikipedia.org/wiki/NF_(rapper)).
- Lyric for the quote block: ["If You Want Love" by NF — Genius](https://genius.com/Nf-if-you-want-love-lyrics). *(The commonly circulated paraphrase "change without changing your heart" was corrected to the published lyric.)*
- Hero photograph: [NF photo 2016 — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:NF_photo_2016.jpg).
- Atmospheric background texture: [Unsplash](https://unsplash.com/).
- Fonts: [Cinzel](https://fonts.google.com/specimen/Cinzel) and [Inter](https://fonts.google.com/specimen/Inter) via Google Fonts.

This is an independent, non-commercial educational tribute. All artist names, album titles and lyrics belong to their respective owners.
