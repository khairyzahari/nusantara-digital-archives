# Nusantara Digital Archives & Heritage Centre (NDAHC)

**UiTM IMD318 Group Project — Digital Archives and Heritage Centre**

A responsive, accessible (WCAG 2.1 AA), and interactive corporate website representing **Nusantara Digital Archives & Heritage Centre (NDAHC)**, a Malaysian cultural and historical repository dedicated to collecting, conserving, cataloguing, and providing open digital access to manuscripts, cartography, archival photographs, heritage artefacts, and oral histories.

## Key Website Features

### Navigation Features (6 Implemented)
1. **Main Navigation Menu** — Consistent 8-section sticky header across all pages (`Home`, `About Us`, `Digital Collections`, `Online Exhibitions`, `Resources`, `Services & Facilities`, `News & Events`, `Contact Us`) with mobile drawer support.
2. **Dropdown Menu** — Accessible hover/click/keyboard dropdown under *Digital Collections* linking directly into pre-filtered discipline views.
3. **Breadcrumb Navigation** — Contextual trail on every interior page, dynamically updating on *Digital Collections* as facets or searches change.
4. **Sidebar Navigation** — Multi-facet exploration sidebar on `collections.html` filtering by Theme, Historical Era, and Material Carrier, plus a `localStorage` Saved Reading List.
5. **Pagination** — Client-side page navigation (6 records per page) with Previous/Next and active `aria-current="page"` buttons.
6. **Internal Anchor Links** — Sticky/bordered in-page Table of Contents navigation on `about.html`, `exhibitions.html`, and `resources.html` with `IntersectionObserver` active state tracking.

### Interactive Features (8 Implemented)
1. **Keyword Search** — Live and form-submitted search across titles, call numbers, provenance, creators, descriptions, and tags, plus Home hero quick-search redirect.
2. **Collection Filtering** — Multi-dimensional filtering by Discipline, Historical Period, and Material Carrier with removable active-filter chips and sorting.
3. **Interactive Image Gallery** — Responsive 3-column card catalogue with live counts, bookmarking ("Save ☆"), and item inspection triggers.
4. **Image Lightbox** — Accessible modal viewer (`role="dialog"`) with enlarged archival visual, Previous/Next item cycling, Dublin Core metadata table, and one-click APA citation copy.
5. **Interactive Historical Timeline** — Chronological explorer (1400–2026) on `exhibitions.html` with era filter pills, clickable date nodes, and linked primary archival records.
6. **Accordion** — Expandable/collapsible FAQ and policy panels on `resources.html` and `services.html` with "Expand All / Collapse All" support.
7. **Image Carousel** — Accessible featured exhibition slideshow on `index.html` and `exhibitions.html` with Previous/Next controls, dot indicators, keyboard arrows, and Pause/Play button.
8. **Interactive Form** — Dual-mode Enquiry & Simulated Archival Access Request form on `contact.html` with dynamic required fields, client-side validation, generated reference ID (`NDAHC-2026-XXXX`), and session log.

## Folder Structure

```text
website/
├── index.html
├── about.html
├── collections.html
├── exhibitions.html
├── resources.html
├── services.html
├── news.html
├── contact.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── data.js
│   ├── main.js
│   ├── collections.js
│   ├── exhibitions.js
│   └── contact.js
└── assets/
    ├── audio/
    │   └── nusantara-oral-history-sample.wav
    └── images/
        ├── logo.svg
        ├── location-map.svg
        ├── hero-archive.jpg
        ├── col-jawi-manuscript.jpg
        ├── col-straits-map.jpg
        ├── col-shophouse-photo.jpg
        ├── col-songket-textile.jpg
        ├── col-keris-artefact.jpg
        ├── col-independence-archive.jpg
        ├── col-conservation-lab.jpg
        └── col-maritime-vessel.jpg
```

## Digital Resource Attribution
All institutional emblems, vicinity maps, archival photographs/illustrations, and the synthesised Gamelan chime WAV sample were created specifically for this educational UiTM IMD318 project and are free of third-party copyright restrictions. Typography uses open-licensed Google Fonts (*Cormorant Garamond*, *Plus Jakarta Sans*, and *JetBrains Mono*).
