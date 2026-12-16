# The Codebase, Explained

A complete, granular walkthrough of this repository: what every file does, how the objects relate to each other, and how the pieces work in detail. It covers the Next.js site (`neocaridina-davidi/`) and the pond engine inside it.

Line references look like `file:line` and point at the code as it stands after the unused-code cleanup that followed commit `bc987d5` ("font fix").

---

## Table of contents

1. [What the site is](#1-what-the-site-is)
2. [Repository map](#2-repository-map)
3. [Toolchain and configuration](#3-toolchain-and-configuration)
4. [The big picture: layers, trees and data flow](#4-the-big-picture-layers-trees-and-data-flow)
5. [Routing: layouts carry the content](#5-routing-layouts-carry-the-content)
6. [The data model: `src/data/site.ts`](#6-the-data-model-srcdatasitets)
7. [The root layout and fonts](#7-the-root-layout-and-fonts)
8. [`Pond.tsx`: the React shell around the engine](#8-pondtsx-the-react-shell-around-the-engine)
9. [The pane system: `Pane`, `ProjectPane`, `RolePane`](#9-the-pane-system-pane-projectpane-rolepane)
10. [`ProjectList`, the About letter, and `Portrait`](#10-projectlist-the-about-letter-and-portrait)
11. [`BranchGraph`: experience as a git history](#11-branchgraph-experience-as-a-git-history)
12. [Styling: `globals.css`](#12-styling-globalscss)
13. [The engine (`src/pond/engine.js`)](#13-the-engine-srcpondenginejs)
    - 13.1 [`createScene` and the `host` object](#131-createscene-and-the-host-object)
    - 13.2 [The koi engine: `createPond`](#132-the-koi-engine-createpond)
    - 13.3 [The pond floor](#133-the-pond-floor)
    - 13.4 [Koi varieties and the painter](#134-koi-varieties-and-the-painter)
    - 13.5 [The water simulation](#135-the-water-simulation)
    - 13.6 [The WebGL water shader](#136-the-webgl-water-shader)
    - 13.7 [The title: `AsciiMark`](#137-the-title-asciimark)
    - 13.8 [The host loop](#138-the-host-loop)
14. [One frame, start to finish](#14-one-frame-start-to-finish)
15. [Object relationship reference](#15-object-relationship-reference)
16. [Quirks and gotchas](#16-quirks-and-gotchas)
17. [How to make common changes](#17-how-to-make-common-changes)

---

## 1. What the site is

The site is Alan Nguyen's personal site (`metadataBase: https://alandev05.com`, `src/app/layout.tsx:19`). The whole thing is **one full-screen koi pond**. There is no scrolling page: `html` and `body` have `overflow: hidden` (`globals.css:15-23`), and every section (About, Projects, Experience) is text placed *on the water*, with detail views shown in a frosted-glass "pane" that floats on the right.

The pond is made of three stacked visual systems:

1. **The koi engine.** A 2D canvas where koi are drawn as character cells (ASCII-art style tiles and glyphs), swimming over a posterised pond floor. It is adapted from [pursurer/ascii-koi](https://github.com/pursurer/ascii-koi) (MIT).
2. **The water.** A WebGL canvas on top that takes the koi canvas as a texture and ray-traces a rippling water surface over it: refraction, sky reflection, caustic dapples, crest highlights. The ripples come from a CPU wave simulation that your cursor, clicks and the panes disturb.
3. **The title.** "Alan Nguyen", drawn in the same character-cell style on its own canvas, sampled from the real outline of the Fraunces italic font.

On top of those, React renders ordinary DOM: navigation, the project list, the About letter, the experience branch graph, and the panes.

Interactions:

| Action | Effect |
|---|---|
| Move the pointer over open water | Ripples trail behind it, stronger the faster you move |
| Click or tap open water | A handful of fish food lands; hungry koi race to eat it; a big ripple |
| Open a project or role | A glass pane "lands" on the water with a ring of ripples along its edges, and casts a shadow on the pond floor |
| Open About (wide screens) | Your portrait, pixelated into pond cells, appears on the pond floor beside the letter, under the water |

---

## 2. Repository map

```
personal-website/
├── CODEBASE.md                     this document
└── neocaridina-davidi/             the Next.js app (named after the cherry shrimp species)
    ├── package.json, package-lock.json, bun.lock
    ├── next.config.ts, tsconfig.json, eslint.config.mjs, postcss.config.mjs
    ├── README.md                   one line: credit for the koi pond
    ├── public/
    │   ├── about.jpg               the portrait (cropped at runtime)
    │   ├── draft.jpg               discer.io whiteboard sketch
    │   ├── du.png                  Donor Uplift screenshot
    │   ├── lattice.png, lattice2.png
    │   └── files/alan_nguyen_resume.pdf
    └── src/
        ├── app/                    App Router routes
        │   ├── layout.tsx          root: fonts, metadata, <Pond> wraps everything
        │   ├── page.tsx            "/" → null (the pond is the homepage)
        │   ├── globals.css         all styling
        │   ├── favicon.ico
        │   ├── about/page.tsx
        │   ├── projects/
        │   │   ├── layout.tsx      renders <ProjectList>
        │   │   ├── page.tsx        null
        │   │   └── [slug]/
        │   │       ├── layout.tsx  renders <ProjectPane>
        │   │       ├── page.tsx    null (metadata only)
        │   │       └── details/page.tsx   null (metadata only)
        │   └── experience/
        │       ├── layout.tsx      renders <BranchGraph>
        │       ├── page.tsx        null
        │       └── [slug]/page.tsx renders <RolePane>
        ├── data/site.ts            every word on the site, typed
        ├── fonts/fraunces-italic-latin.woff2
        └── pond/
            ├── engine.js           koi + floor + water + title (~1000 lines)
            ├── Pond.tsx            React host of the engine; nav; pane context
            ├── Pane.tsx            the glass pane shell
            ├── ProjectPane.tsx     project detail (summary + "full details" mode)
            ├── RolePane.tsx        experience role detail
            ├── ProjectList.tsx     project names on the water
            ├── BranchGraph.tsx     experience as a git branch graph (SVG)
            └── Portrait.tsx        pixelated portrait for narrow screens
```

---

## 3. Toolchain and configuration

### `package.json`

- **Runtime deps:** `next 15.5.7`, `react 19.1.2`, `react-dom 19.1.2`. Nothing else: no animation library, no UI kit, no state manager. Every effect is hand-written.
- **Dev deps:** TypeScript 5, ESLint 9 with `eslint-config-next`, Tailwind CSS 4 via `@tailwindcss/postcss`.
- **Scripts:** `dev` and `build` both use `--turbopack`; `start` serves the build; `lint` runs `eslint`.
- Both `package-lock.json` and `bun.lock` exist, so either npm or bun works; keep them in sync or delete one.

### `next.config.ts`

```ts
outputFileTracingRoot: __dirname,
turbopack: { root: __dirname },
images: { remotePatterns: [ i.ytimg.com ] },
```

- `outputFileTracingRoot` and `turbopack.root` pin the project root to `neocaridina-davidi/`. Without them Next walks up the directory tree looking for lockfiles and can pick the wrong workspace root (and warn about it), because the repo root is a parent folder.
- `images.remotePatterns` allows `next/image` to optimise remote images from `i.ytimg.com` (the YouTube thumbnails used by `ProjectPane`).

### `tsconfig.json`

Standard Next config: `strict: true`, `allowJs: true` (needed because `engine.js` is imported from TypeScript), `moduleResolution: "bundler"`, and the path alias **`@/*` → `./src/*`**, which is why imports read `@/data/site` and `@/pond/Pond`.

### `eslint.config.mjs`

Flat config that converts the legacy `next/core-web-vitals` and `next/typescript` presets through `FlatCompat`, ignoring build output. `engine.js` is linted like everything else; it is not type-checked, because `tsconfig` has `allowJs` but not `checkJs`.

### `postcss.config.mjs` and Tailwind

Tailwind 4 is wired through PostCSS and imported with `@import "tailwindcss";` at the top of `globals.css`. In practice **no Tailwind utility classes are used**: every class in the components is a hand-written class defined in `globals.css`. Tailwind contributes only its preflight (CSS reset). You could remove it and add a small reset instead.

---

## 4. The big picture: layers, trees and data flow

### 4.1 The visual stack (bottom to top)

Everything lives inside one `<main class="pond on-…">` element (`Pond.tsx:148`), `position: relative`, full viewport height.

```
z-order (DOM order)          element                                  what it shows
──────────────────────────────────────────────────────────────────────────────────────────
1  canvas.layer              pondRef   (2D)      floor + pane shadow + portrait + koi + food
2  canvas.layer.gl           glRef     (WebGL)   the water: pond canvas refracted & lit
3  div.hero > canvas.name    titleRef  (2D)      "Alan Nguyen" in character cells
4  {children}                route content       .list / .letter / .branches / .pane
5  nav.nav                                       About · Projects · Experience
```

The key trick: **canvas 2 covers canvas 1 completely and is opaque**, yet you see the koi, because the WebGL shader uploads canvas 1 as a texture every frame and draws it *through* the water. Canvas 1 is effectively an off-screen render target that happens to sit in the DOM. If WebGL is unavailable, canvas 2 stays transparent and canvas 1 shows through directly, giving a graceful fallback with no water effect.

The GL canvas has `pointer-events: none` (`globals.css:49-51`), so pointer events fall through to the 2D pond canvas, which matters for the "is this open water?" test in `Pond.tsx` (section 8.4).

### 4.2 The React tree

For the URL `/projects/lattice/details`:

```
RootLayout (server)                                   src/app/layout.tsx
└── <html><body class="{mono vars} {fraunces vars}">
    └── Pond (client)                                 src/pond/Pond.tsx
        └── PaneContext.Provider {setPane, splash}
            └── <main.pond.on-projects>
                ├── canvas (pond), canvas (gl), .hero(canvas title)
                ├── ProjectsLayout (server)           src/app/projects/layout.tsx
                │   ├── ProjectList (client)          useSelectedLayoutSegment() → "lattice"
                │   └── ProjectLayout (server)        src/app/projects/[slug]/layout.tsx
                │       ├── ProjectPane (client)      useSelectedLayoutSegment() → "details"
                │       │   └── ProjectPaneInner key="lattice"
                │       │       └── Pane deep         usePondPane() → registers + splashes
                │       └── ProjectDetails page → null
                └── nav.nav
```

The root layout never unmounts during client-side navigation, so **`Pond` and the engine are created once per page load** and survive every route change. Nested layouts also persist across navigations between their children, which the site uses deliberately (section 5.3).

### 4.3 Data flow at a glance

```
site.ts ──(imported at build time)──► route files ──props──► client components ──► DOM
   │                                                                │
   └── PORTRAIT ──────────────────────────────► Pond.tsx (floor portrait), Portrait.tsx

Pond.tsx ──createScene({canvases, fonts})──► engine.js  ─► returns `scene` (host object)
   │  scene.floorDraw = fn  (Pond paints pane shadow + portrait onto the floor)
   │  scene.drop / scene.feed  (pointer events → water ripples / fish food)
   │  scene.rebuildTitle()     (after the font loads)
   │
   └── PaneContext {setPane, splash} ──► Pane.tsx (registers its DOM node; triggers edge ripples)
```

Communication between React and the engine is one-directional and imperative: React holds a ref to the `scene` object and calls methods on it, and assigns a callback (`floorDraw`) that the engine calls back each frame. The engine never touches React state.

---

## 5. Routing: layouts carry the content

### 5.1 Route table

| URL | Files rendered (outer → inner) | Visible content |
|---|---|---|
| `/` | `layout.tsx` → `page.tsx` (null) | Pond + title + nav only |
| `/about` | `layout` → `about/page.tsx` | The letter (+ portrait) |
| `/projects` | `layout` → `projects/layout` → `projects/page` (null) | Project names |
| `/projects/[slug]` | … → `projects/[slug]/layout` → `[slug]/page` (null) | Names + pane |
| `/projects/[slug]/details` | … → `[slug]/layout` → `details/page` (null) | Names + wide "deep" pane |
| `/experience` | `layout` → `experience/layout` → `experience/page` (null) | Branch graph |
| `/experience/[slug]` | … → `experience/[slug]/page` | Graph + role pane |

Notice how many `page.tsx` files return `null`. **The pages exist to define URLs and metadata; the layouts render the content.** This is unusual but deliberate.

### 5.2 Why the list and graph live in layouts

`projects/layout.tsx` renders `<ProjectList />` and then `{children}`. Because a layout persists across navigation between its child routes, going from `/projects` to `/projects/lattice` to `/projects/remora` **never remounts the list**. Its CSS entrance animation (`surface`) plays once, and only the active item's styling changes. The same applies to `BranchGraph` in `experience/layout.tsx`.

### 5.3 Why `ProjectPane` lives in `[slug]/layout.tsx`

The comment at `projects/[slug]/layout.tsx:8` explains: *"the pane lives in the layout, so opening FULL DETAILS widens the same pane instead of replacing it"*.

- `/projects/lattice` and `/projects/lattice/details` share the `[slug]` layout. Navigating between them keeps the same `ProjectPane` instance mounted.
- `ProjectPane` reads `useSelectedLayoutSegment()`: from inside the `[slug]` layout, that returns `"details"` on the details route and `null` otherwise. It passes `deep` down.
- Because the same DOM `<section class="pane">` merely gains the `deep` class, the CSS `transition: width 0.7s …, height 0.7s …` animates it growing leftward into a reading sheet (`globals.css:312`, `522-530`).
- A side effect: component state (the selected media thumbnail, whether the video is playing) **survives** the switch to details and back.

Changing project (`/projects/lattice` → `/projects/remora`) is different: the `[slug]` param changes, and `ProjectPane` renders `<ProjectPaneInner key={p.slug} …>` (`ProjectPane.tsx:14`). The new key forces a full remount, so media state resets and the `land` animation replays.

`RolePane`, in contrast, is rendered from `experience/[slug]/page.tsx`, since roles have no deep mode.

### 5.4 Static generation

Both dynamic segments set:

```ts
export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map((p) => ({ slug: p.slug }));
```

- `generateStaticParams` makes Next prerender one HTML file per slug at build time.
- `dynamicParams = false` means any slug *not* returned is a 404, without even running the component.
- The components still call `notFound()` if the lookup fails, as a belt-and-braces guard.

In Next 15, `params` is a `Promise`, hence `(await params).slug` everywhere and the `async` server components.

### 5.5 Metadata

- Root: `title: { default: "Alan Nguyen", template: "%s · Alan Nguyen" }`. A child's `title: "About"` becomes "About · Alan Nguyen".
- `/projects/[slug]`: `generateMetadata` sets `title: p.name` and `description: "${tagline}. ${summary}"`.
- `/projects/[slug]/details`: `"${name}: full details"`, description from `story.lede` or `summary`.
- `/experience/[slug]`: `"${org}: ${role}"`.

### 5.6 Navigation conventions

- Every link that opens or closes a pane or list item uses `scroll={false}`, because the page never scrolls and Next would otherwise try to scroll to the top.
- **Toggle links:** an active item links to its parent, so clicking it again closes it. The nav (`Pond.tsx:158-160`): if you are inside `/projects…`, the Projects link points at `/`. `ProjectList`: the open project links back to `/projects`. `BranchGraph`: the open role links back to `/experience`.
- `aria-current="page"` marks the active link in all three places.

---

## 6. The data model: `src/data/site.ts`

All copy lives in this file. Components only render it.

### 6.1 `Media`

```ts
type Media = { video: string; alt?: undefined } | { image: string; alt: string };
```

A discriminated union keyed by the presence of `video` or `image`. `video` is a **YouTube video ID** (not a URL). `image` is a path under `public/`. The odd `alt?: undefined` on the video branch makes `m.alt` legal to read on any `Media` without narrowing, while still forbidding an alt string on videos. Components narrow with `"video" in m`.

### 6.2 `Project`

| Field | Type | Used by | Notes |
|---|---|---|---|
| `slug` | string | routes, list, keys | URL segment; `capitalX` keeps its capital X |
| `name` | string | list, pane title, metadata | |
| `tagline` | string | pane `.sub`, metadata, lede fallback | |
| `award` | string | pane `.kicker` (amber) | rendered only if truthy |
| `event` | string | pane `.meta.event` | |
| `summary` | string | pane body (non-deep), metadata | |
| `media` | `Media[]` | media viewer + thumbs | first item is shown first |
| `links` | `{label, href}[]` | link row | video links are prepended automatically |
| `team` | `{name, href?}[]` | "Built with" row | names with `href` become links |
| `story` | `{lede?, stack?, paragraphs}` | deep mode | paragraphs starting with `PLACEHOLDER` get a dashed, italic style |

`PROJECTS` holds five entries: `lattice`, `remora`, `discerio`, `capitalX`, `donor-uplift`. Donor Uplift has two `PLACEHOLDER` paragraphs still waiting for text.

### 6.3 `Role`

| Field | Type | Meaning |
|---|---|---|
| `slug` | string | URL segment and the branch "tag" label in the graph |
| `org`, `role`, `place`, `dates` | string | display text |
| `from` | number | start as a **decimal year** (e.g. `2026.42` ≈ early June 2026) |
| `to` | number \| null | end as a decimal year; `null` means ongoing |
| `parent?` | string | slug of the role this branched from; defaults to the trunk `"main"` |
| `away?` | boolean | while this runs, the parent branch is "on hold" (drawn dashed) |
| `bullets` | string[] | pane bullet list |

`EXPERIENCE` is ordered newest first: `amazon`, `ceed`, `peer-global`, `northeastern`. Amazon, Ceed and Peer Global all have `parent: "northeastern"`; Amazon and Peer Global are `away: true` (summer internships). Northeastern has no parent, so it branches off `main`.

The decimal-year convention is `year + month/12` roughly: `.42` ≈ June, `.63` ≈ August, `.67` ≈ September, `.92` ≈ December.

### 6.4 `ABOUT`, `PORTRAIT` and lookups

- `ABOUT.paragraphs` (three strings) and `ABOUT.links` (Email, GitHub, LinkedIn, Resume → `/files/alan_nguyen_resume.pdf`).
- `PORTRAIT = { src: "/about.jpg", alt, crop: { x: 0.04, y: 0.15, w: 0.72, h: 0.85 } }`. The crop is in **fractions of the photo**, so it works whatever the photo's pixel size. Both `Pond.tsx` and `Portrait.tsx` use it.
- `projectBySlug(slug)` and `roleBySlug(slug)` are linear `find`s, which is fine for five items.

---

## 7. The root layout and fonts

`src/app/layout.tsx`:

```ts
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400","500","600"] });
const fraunces = localFont({ src: "../fonts/fraunces-italic-latin.woff2", variable: "--font-serif",
                             style: "italic", weight: "600 800", display: "swap" });
```

- **Geist Mono** comes from Google through `next/font/google`, which downloads it at build time and self-hosts it. It is the UI typeface for everything, and the typeface of every glyph the engine draws.
- **Fraunces** (italic, variable weight 600–800) is shipped as a local file. The comment explains why: fetching it from Google sometimes returned a URL shape Turbopack could not resolve and the production build failed. This was the most recent commit ("font fix").
- `className={mono.variable}` on `<body>` defines the CSS custom property `--font-mono`, which `globals.css` consumes as `--mono`. Fraunces needs no CSS variable: only the canvas title uses it, by its family name.

**Why the font family strings are passed into `Pond`:** `next/font` renames fonts to hashed families (something like `'__Fraunces_a1b2c3', '__Fraunces_Fallback_a1b2c3'`). Canvas code cannot use CSS variables; it needs the literal family name in `ctx.font`. So the layout passes `fraunces.style.fontFamily` as `nameFamily` and `mono.style.fontFamily` as `monoFamily`, and `Pond` forwards them to `createScene`, which uses them for every glyph and for the title.

---

## 8. `Pond.tsx`: the React shell around the engine

`Pond` is a client component (`"use client"`) that wraps all page content. It owns the canvases, creates the engine, handles pointer input, renders the nav, and provides the pane context.

### 8.1 Refs

| Ref | Holds | Why a ref and not state |
|---|---|---|
| `mainRef` | the `<main>` element | coordinate origin for pointer and pane geometry |
| `pondRef`, `glRef`, `titleRef` | the three canvases | handed to the engine |
| `sceneRef` | the engine's `host` object | imperative calls from event handlers |
| `paneRef` | the currently registered pane's `<section>` | read every frame in `floorDraw`, so it must not trigger renders |
| `pathRef` | the current pathname | read inside the engine's per-frame callback (see below) |
| `lastM` | last pointer position, or null | ripple trail |
| `fedAt` | timestamp of last feed | 400 ms debounce |

`pathRef.current = pathname` is assigned during every render (`Pond.tsx:40`). The engine setup effect runs once, so the `floorDraw` closure it creates would otherwise capture a stale `pathname`; reading `pathRef.current` gives it the live value.

### 8.2 The `Scene` type

`Pond.tsx:9-15` declares a local TypeScript type for what `createScene` returns, since `engine.js` is untyped (`as unknown as Scene`: the engine's object gains its methods after it is created, so TypeScript can't infer its final shape):

```ts
type Scene = {
  floorDraw: ((g, o: { vw, vh }) => void) | null;  // assigned by Pond
  drop(x, y, amt, rad): void;                        // ripple
  feed(x, y): void;                                  // fish food
  rebuildTitle(): void;
  destroy(): void;
};
```

### 8.3 The setup effect (`Pond.tsx:42-103`)

Dependencies are `[nameFamily, monoFamily]`, which never change, so it runs once on mount (twice in React Strict Mode dev, with `destroy()` in between).

1. **Create the scene** with the three canvases and the two font families.
2. **Rebuild the title once the display font has loaded.** `document.fonts.load("italic 800 170px <family>")` resolves when Fraunces is ready, and then `scene.rebuildTitle()` re-samples the letter outlines. Without this, the first build might sample the fallback font (Georgia).
3. **Prepare the portrait.** An `Image` loads `/about.jpg`. `mePix` caches a tiny canvas holding the cropped photo downsampled to exactly `cols × rows` pixels, one pixel per pond cell. `cropAspect()` gives the crop's aspect ratio. `pixMe(cols, rows)` uses the 9-argument `drawImage` to crop and scale in one call.
4. **Assign `scene.floorDraw`.** The engine calls this every frame after painting the floor and *before* drawing koi, so whatever it draws lies on the floor, under the koi and under the water. It draws two things:

   **(a) The pane's shadow** (only if a pane is registered and the viewport is at least 760 px wide). It reads the pane's `getBoundingClientRect()` relative to `<main>`, offsets it by (+30, +50), and fills two translucent dark rectangles: the pane's own size at 28% alpha, and an 8 px larger halo at 14%. Because this lands on the pond canvas, the WebGL pass then refracts it, so the shadow wobbles under the ripples as if cast through water onto the floor.

   **(b) The portrait** (only on `/about`, width ≥ 760, and enough room):
   - `room` is the horizontal space between the right edge of the `.letter` element and the viewport's right margin (`max(24, 5% of W)`), minus 40 px. Needs at least 220 px.
   - Cell size matches the koi engine: `cw = clamp(round(W/150), 7, 10)`, `ch = cw + 3`.
   - Height in pixels `hpx = min(H - 240, 540, room / aspect)`; rows `ph = round(hpx / ch)`; columns `pw` chosen so `pw·cw / (ph·ch)` matches the crop aspect.
   - Position: right-aligned at the margin and vertically centred, both **snapped to the cell grid** so the portrait's pixels line up with the koi's cells.
   - It draws `mePix` scaled up with `imageSmoothingEnabled = false` (hard pixels) at 92% alpha, then a 1 px grid of faint dark lines at every cell boundary.
5. **Cleanup:** `return () => scene.destroy()` cancels the engine's animation frames.

### 8.4 Pointer input (`Pond.tsx:105-130`)

Handlers are attached to `<main>`: `onPointerDown`, `onPointerMove`, `onPointerLeave`.

- `overWater(e)` is true when the event target is `<main>` itself or any `<canvas>`. Since text sections have `pointer-events: none` except on their actual words and links (section 12.3), hovering or clicking *between* words reaches `<main>` or the pond canvas, which counts as water. Hovering a word, a link or a pane does not.
- `at(e)` converts client coordinates into coordinates relative to `<main>`, which are the engine's coordinates.
- **`onMove`:** if not over water, it resets the trail (`lastM = null`) and stops. Otherwise it drops a ripple at the new point with amplitude `min(0.5, 0.08 + distance·0.015)` and radius 3 (wave cells), but only if there was a previous point. Faster movement makes bigger ripples, and the first move after entering water makes none.
- **`onDown`:** primary button only, over water only. It sets `lastM` so a touch's trail starts where the finger landed. Then a 400 ms debounce, then `scene.feed(x, y)` (fish food) and a strong ripple `drop(x, y, 1.6, 5)`.
- `onPointerLeave` resets the trail.

`touch-action: none` on `.pond` (`globals.css:798-800`) stops the browser from treating a drag on the water as a scroll or zoom, so touch drags produce ripples.

### 8.5 Pane context (`Pond.tsx:18-22`, `132-141`)

```ts
const PaneContext = createContext({ setPane: () => {}, splash: () => {} });
export const usePondPane = () => useContext(PaneContext);
```

- `setPane(el)` stores the pane element in `paneRef` (used by `floorDraw` for the shadow).
- `splash(el)` makes a ring of tiny ripples **all along the pane's perimeter**: every 14 px along the top and bottom edges and down both sides, amplitude 0.1, radius 1.5. The comment calls it "a card dropped flat onto the water … with about a playing card's weight".

Both callbacks are wrapped in `useCallback(…, [])` so their identity is stable; `Pane`'s effects depend on them and would otherwise re-run on every `Pond` render.

### 8.6 What `Pond` renders (`Pond.tsx:143-168`)

- `section = pathname.split("/")[1]` gives the first segment, and `<main>` gets the class `on-home`, `on-about`, `on-projects` or `on-experience`. CSS uses these to hide the hero on certain pages and screen sizes.
- `.hero` gets `away` on any path ending in `/details`, fading the title out so the wide pane has room.
- The `<h1 class="sr-only">Alan Nguyen</h1>` gives screen readers the page heading, since the visible title is an `aria-hidden` canvas.
- The nav maps over `NAV` (About, Projects, Experience). `on` is true for an exact match or any sub-path.

---

## 9. The pane system: `Pane`, `ProjectPane`, `RolePane`

### 9.1 `Pane.tsx`: the generic shell

Props:

| Prop | Purpose |
|---|---|
| `label` | `aria-label` of the `<section>` |
| `closeHref` | where the × goes |
| `backHref?` | in deep mode, a "← Back" link in the header |
| `deep` | adds the `deep` class (wide two-column mode) |
| `splashKey` | the pane splashes whenever this changes |
| `children` | the side column |
| `story?` | the reading column, rendered only when `deep` |

Two effects:

1. `setPane(ref.current)` on mount, and `setPane(null)` on unmount. This is how the pond knows where to draw the shadow.
2. `splash(ref.current)` whenever `splashKey` changes, and on mount.

Structure:

```html
<section class="pane [deep]" aria-label=…>
  <div class="pane-head">  [← Back] … [×] </div>
  <div class="pane-body">
    <div class="side">{children}</div>
    {deep && story}
  </div>
</section>
```

When the header has no back link, the CSS rule `.pane-head:not(:has(.back))` (`globals.css:321-324`) right-aligns the × and gives the row back with a negative bottom margin, so the × sits beside the title rather than on its own line.

### 9.2 `ProjectPane.tsx`

The outer `ProjectPane` reads `useSelectedLayoutSegment() === "details"` to compute `deep`, then renders `ProjectPaneInner` keyed by slug (section 5.3).

`ProjectPaneInner` state:

- `mi`: index of the selected media item.
- `playing`: whether the YouTube iframe has replaced the thumbnail.

Derived values:

- `videos`: one `{label: "Video", href: youtube watch URL}` per video in `media`, prepended to `p.links`.
- `base = /projects/${slug}`, used for the back link and the "Full details" link.
- `story`: an `<article class="story">` with the lede (`story.lede ?? tagline`) and the paragraphs. Paragraphs beginning with `PLACEHOLDER` get class `placeholder`.

Rendering order inside the pane:

1. `.kicker`: the award (amber, uppercase).
2. `.title`: the name. `.sub`: the tagline. `.meta.event`: the event.
3. **Media viewer** (`.media`, 16:10 box):
   - Video, not playing: a `<button class="play">` with the YouTube `hqdefault` thumbnail through `next/image` (`fill`) and a round ▶ overlay. Clicking sets `playing = true`.
   - Video, playing: an `<iframe>` to `youtube.com/embed/{id}?autoplay=1&rel=0`. This is the "facade" pattern: no YouTube JavaScript loads until the user asks for it.
   - Image: a link to the full image (opens in a new tab, `cursor: zoom-in`) wrapping a `next/image` with `object-fit: contain`.
4. **Thumbnails** (only if there is more than one media item): buttons with `mqdefault` thumbnails or the image; selecting one sets `mi` and stops playback.
5. If deep: a "Made with" row of `.chip`s from `story.stack`. Otherwise: the `.body` summary.
6. Links row (`.links` of `.lk`, each "Label ↗", opening in a new tab).
7. "Built with" team row; members with `href` become links.
8. If not deep: the "Full details →" link to `${base}/details`.

`next/image` with `fill` needs a positioned parent; `.media`, `.play` and `.thumbs button` are all `position: relative`. `sizes` hints (`(max-width: 760px) 100vw, 470px` and `76px`) let Next serve appropriately sized images.

### 9.3 `RolePane.tsx`

A thin wrapper: `Pane` with `closeHref="/experience"` and `splashKey={r.slug}`, containing dates (kicker), org (title), "role · place" (sub), and the bullets (`.bullets`, each with a small amber square drawn by `::before`).

---

## 10. `ProjectList`, the About letter, and `Portrait`

### 10.1 `ProjectList.tsx`

A `<section class="list">` with an "Projects" heading and a `<ul>` of links. `useSelectedLayoutSegment()` (called from inside the `projects` layout) returns the active slug, or `null` on `/projects`. The active item gets `li.on`, which turns it amber and bumps its font size from 16 to 19 px with a 0.3 s transition.

### 10.2 The About letter (`about/page.tsx`)

A server component rendering `<section class="letter">` with the heading, the three paragraphs, the links, and a `<Portrait />`. The page comment summarises the dual portrait strategy: on wide screens the pond draws the portrait on the floor beside the letter (`Pond.tsx` floorDraw); on narrow screens there is no room beside it, so `Portrait` shows it inside the letter.

### 10.3 `Portrait.tsx`

- A canvas with `role="img"` and the portrait's alt text.
- `.portrait { display: none }` by default; it becomes `display: block` only below 760 px (`globals.css:775-784`). On wide screens it is in the DOM but hidden, and its `draw()` bails early because `clientWidth` is 0.
- `draw()`:
  - `cols = max(8, round(width / 9))`; the cell is `width / cols` (about 9 px, close to the pond's cell size).
  - `rows` from the crop aspect.
  - Sets the CSS height, and the backing store to `width·dpr × height·dpr` for sharpness on high-DPI screens.
  - Draws the cropped photo into a `cols × rows` scratch canvas (one pixel per cell), then scales that up with smoothing off at 92% alpha, then draws the same faint 1 px grid as the floor version.
- A `ResizeObserver` on the canvas redraws whenever its size changes, which also covers the moment it goes from hidden to shown.

---

## 11. `BranchGraph`: experience as a git history

`src/pond/BranchGraph.tsx` draws the experience timeline as a `git log --graph`-style diagram, newest at the top. Life is the trunk (`main`); Northeastern branches off `main`; Ceed, Amazon and Peer Global branch off Northeastern. A summer internship (`away`) makes the Northeastern line go **dashed** while it runs ("school on hold").

The layout is computed **once, at module load** (`const L = layout()`, line 82), because the data is static.

### 11.1 Constants

| Name | Value | Meaning |
|---|---|---|
| `TRUNK` | `"main"` | id of the trunk |
| `TODAY` | decimal year | `year + (month + (day−1)/31) / 12`, computed at module load |
| `COLORS` | 5 hex colours | branch colours, assigned by index in `EXPERIENCE` |
| `LANE` | 22 | px between lanes |
| `X0` | 8 | x of lane 0 |
| `NODE` | 9 | size of a tip/head square |
| `BEND` | 14 | vertical length of the diagonal where a branch leaves or rejoins its parent |
| `H_TIP`, `H_EVENT`, `H_ROOT` | 50, 22, 32 | row heights for tip/head, fork/merge, root |

Helpers: `isOpen(r)` is true when `to` is null or still in the future. `parentOf(r)` is `r.parent ?? "main"`.

### 11.2 Step 1: events

Each role produces events, each with a time `t` and a tiebreak `rank`:

- **Open role:** one `tip` at `t = Infinity`, `rank = i` (index in `EXPERIENCE`), so open tips sit at the very top in data order.
- **Closed role:** a `merge` at `t = to` (rank 1) and a `tip` at `t = to − 1e-6` (rank 1), which puts the tip just *below* the merge, that is, the branch's last commit sits right under the point where it rejoins its parent.
- **Every role:** a `fork` at `t = from`, rank 0.

Events are sorted by `t` descending (newest first), then by `rank` ascending. The rank rule matters for simultaneous events: Amazon's fork (`2026.42`, rank 0) and Ceed's merge (`2026.42`, rank 1) happen at the same moment; the fork sorts above, because "a new branch sits above one that just merged: it is the newer event".

### 11.3 Step 2: lanes (columns)

1. `span[slug] = [firstRow, lastRow]` over all that role's events.
2. `depth(r)` counts the steps up to `main` (Northeastern 1, its children 2).
3. Roles are processed shallowest first, then by earliest `from`. Each starts looking at `lane(parent) + 1` and moves right until it finds a lane whose already-claimed row intervals don't overlap its own span. This is greedy interval colouring: siblings that never coexist in time can share a lane.
4. `lanes` maps slug → lane, with `main` at 0.

### 11.4 Step 3: rows and y-coordinates

- Each event becomes a row. A `tip` sits on the role's **own** lane; a `fork` or `merge` sits on the **parent's** lane (it is a node on the parent's line, drawn in the branch's colour).
- A `root` row ("initial commit · Jul 2005") goes at the end.
- A `head` row for `main` ("Alan · Boston, MA · now") is spliced in right after the open tips, so the trunk's head reads as the line they grew from.
- `ys[i]` is the centre y of each row, accumulating the row heights.

### 11.5 Step 4: drawing the lines (`paths`)

For each role (`BranchGraph.tsx:94-108`):

- `x` = its lane's x, `px` = the parent lane's x.
- `fork` = y of its fork row; `m` = index of its merge row, or −1 if open.
- `bottom = fork − BEND`: where the diagonal from the parent reaches the branch's lane.
- `top`: if merged, `ys[m] + BEND` (just below the merge diagonal); if open, the tip's y.
- `bends`: SVG path data for the two diagonals: `M px,fork L x,bottom` and, if merged, `M x,top L px,mergeY`.
- **Holds:** for each `away` child of this role, the interval `[child merge y, child fork y]` is a stretch where this lane is on hold. The lane from `top` to `bottom` is cut at every hold boundary into segments, and a segment is dashed (`strokeDasharray="2 5"`, 70% of the normal opacity) if it falls entirely inside a hold.

### 11.6 Step 5: rendering

- `<div class="graph">` gets an explicit `height` and a CSS variable `--lanes` (the SVG width), used to place labels to the right of the lanes (`left: calc(var(--lanes) + 14px)`).
- The SVG draws, in order: the trunk line (lane 0, head to root, cream at 55% opacity); each branch's `<g>` (diagonals and lane segments); then a square per row: a filled 9 px square for tips and head, a hollow 7 px square (filled with the pond colour, stroked with the branch colour) for forks, merges and root.
- **Hover highlighting:** `hot` state is set by the tip links' `onMouseEnter`/`onFocus`. `lit(slug)` is true for the hovered or open role. A lit branch draws at width 3 and full opacity; when anything is hot or open, every other branch dims to 40%. The SVG has a 0.25 s transition on stroke opacity and width.
- The `<ol>` positions each label absolutely at its row's y (`translate: 0 -50%` centres it). Tips render a link containing a `.tag` (the slug, bordered in the branch colour via `--c`) and a `.msg` with the org and "role · dates". The head renders the same shape without a link. Forks and merges render no label. The root renders its caption.
- A legend below the graph explains the dashed line.

### 11.7 Things to know

- **`TODAY` is computed when the module loads, both on the server (at build time, since the page is prerendered) and in the browser.** If a role's `to` falls between the build date and the visit date, the server HTML and the client render disagree about whether it is open, and React reports a hydration mismatch (it recovers by re-rendering on the client). Rebuilding the site after such a date passes avoids it. As of December 2026 every role in the data has ended (Northeastern's `to` is `2026.92`), so the graph shows no open branches.
- Colours are assigned by array index, so reordering `EXPERIENCE` recolours branches.

---

## 12. Styling: `globals.css`

### 12.1 Design tokens (`:root`)

| Variable | Value | Use |
|---|---|---|
| `--ink` | `#f3ece0` | text (warm cream) |
| `--ink-soft` | cream at 65% | secondary text |
| `--amber` | `#f2c27a` | active/accent |
| `--water` | `#173a3c` | page background before the canvas paints |
| `--lift` | `0 2px 10px rgba(4,20,20,.7)` | text shadow so text reads on water |
| `--mono` | font stack from the `next/font` variable | |
| `--x0` | `clamp(24px, 5vw, 72px)` | left gutter for all on-water content |
| `--list-w` | `clamp(330px, 27vw, 400px)` | width reserved on the left when the pane is deep |
| `--pane-r` | `clamp(20px, 4vw, 64px)` | pane's right offset |

### 12.2 Layout model

Everything is `position: absolute` inside `.pond` (which is `100dvh`, min 520 px, `overflow: hidden`, `user-select: none`):

- `.hero` (title): bottom-left.
- `.nav`: top-right; each link has a 40 px min height and a translucent dark background.
- `.list`, `.letter`, `.branches`: top-left at `max(96px, 12vh)`.
- `.pane`: right side, vertically centred with `top: 50%; transform: translateY(-50%)`, width `min(470px, 42vw)`, scrolls internally if taller than the viewport minus 120 px.

### 12.3 The pointer-events strategy

This is how "click between the words to feed the fish" works:

```css
.list, .letter, .branches, .graph li { pointer-events: none; }        /* containers ignore the pointer */
.list a, .letter p, .letter a, .heading, .tip a, .tip.head,
.graph .event, .legend { pointer-events: auto; }                      /* actual words and links don't */
.hero { pointer-events: none; }
.layer.gl { pointer-events: none; }
```

A click in a gap between list items falls through the container to `<main>` (or the pond canvas), and `Pond`'s `overWater()` test passes. A click on a word or link hits that element, and the pond ignores it.

### 12.4 The glass pane

`.pane` (`globals.css:293-313`) combines:

- a translucent diagonal gradient background,
- `backdrop-filter: blur(13px) saturate(1.3) brightness(0.78)`, which blurs the *live* water behind it,
- a thin light border, an inset top highlight, an inset bottom shade, and a large soft drop shadow,
- the `land` entrance animation (fade in from 96% scale),
- transitions on width, height and background for the deep-mode expansion.

**Deep mode** (`.pane.deep`, `522-572`): width becomes `100% − list width − right gap` (it grows leftward over the hero area, which is why the hero fades out), fixed height `100% − 130px`, a darker background, and `.pane-body` becomes a two-column grid (`1.1fr` side column, `1fr` story). Each column scrolls independently. The story fades in with a 0.25 s delay. In deep mode the thumbnails grow from 76×48 to 112×70.

### 12.5 Animations

- `@keyframes surface`: from transparent, blurred 4 px, 8 px lower. Used by `.list`, `.letter`, `.branches` and `.story`, so content seems to rise up out of the water.
- `@keyframes land`: from transparent at 96% scale. Used by `.pane`.
- `prefers-reduced-motion: reduce` turns off every CSS animation and transition (`765-772`). The engine also checks this preference on its own (section 13).

### 12.6 Responsive rules

| Media query | What changes |
|---|---|
| `max-height: 820px` | On About and Experience, the hero is hidden (the letter and graph need the vertical room). |
| `max-width: 759px` (phones) | Smaller headings; `.list` and `.letter` start at 84 px and stretch to the right gutter; the letter scrolls and accepts touches everywhere; **when any pane is open (`.pond:has(.pane)`) the hero, list and graph hide**, and the pane becomes a near-full-screen sheet (`left/right 12px, top 72px, bottom 12px`), no transform, darker background; deep mode stacks the story under the side column; the hero is hidden on About; the `.when` lines in the graph are hidden; the portrait appears in the letter. A short (non-deep) pane is a card that only grows as tall as needed. |
| `max-width: 759px` **or** `max-height: 560px` | Pane header becomes `position: sticky` so × stays reachable while scrolling; deep header gets an opaque gradient bar; the non-deep × gets a round dark background; a sticky `::after` gradient fades the pane's bottom edge to hint at more content. |
| `max-height: 560px` and `min-width: 760px` (landscape phone, squat window) | `.pond` drops its 520 px min-height; the hero shows only on the homepage; list, letter and graph become independently scrolling columns between 84 px and the bottom; panes run from 72 px to the bottom; deep mode becomes a single scrolling column; with a role open, the graph hides its `.when` lines so they don't run under the glass. |
| `pointer: coarse` | Links get extra vertical padding (with a compensating negative margin, so the text does not move) for bigger tap targets. |

The `:has()` selector is used for "is a pane open?" checks without any JavaScript state.

### 12.7 Small classes

`.heading` (32 px uppercase spaced mono), `.kicker`, `.title`, `.sub`, `.body`, `.meta`, `.row`/`.row-label`/`.chip`, `.bullets`, `.details` (the amber "Full details" button), `.lk` (underlined link), `.links` (flex-wrap row), `.sr-only` (visually hidden but readable by screen readers).

---

## 13. The engine (`src/pond/engine.js`)

About 1,000 lines of plain JavaScript, maintained by hand. The koi and the title are adapted from `pond.js` in [pursurer/ascii-koi](https://github.com/pursurer/ascii-koi). Its MIT licence must stay in the file's header comment. The file is not type-checked (`tsconfig` has `allowJs` but not `checkJs`), but it is linted.

It exports one function, `createScene`. The file is laid out top to bottom like this:

```
engine.js
├─ small maths (module level)          clamp, sstep, lerp, h2, noise, rgb, mixC, mul, pack, css, lineGlyph, seeded
├─ koi body geometry                   BODY_END, halfW, tailW, hit, fin(), classify()
├─ constants                           BEND, room(), FLOAT, SINKING, RING_LIFE, TINY_LIFE
├─ createPond(opts)        :108        the koi: simulation + 2D rendering on the pond canvas
├─ AsciiMark(canvas, spec, mono) :563  the title
├─ floor                   :667        BANDS, fbm, paintFloor()
├─ varieties               :689        KC, VBASE, VARIETIES (123), saddles, spots, painter()
├─ water shader            :781        VS, FS (GLSL source strings)
├─ PALETTE, KOI, DEPTH, REFLECTION
└─ export createScene(...) :877        wires it all together; returns the `host` object
     ├─ drawFloor, dress, pond = createPond(...)
     ├─ WV (wave simulation), G (WebGL), renderWater()
     ├─ title = AsciiMark(...)
     └─ loop() on requestAnimationFrame
```

### 13.1 `createScene` and the `host` object

```js
createScene({ pondCanvas, glCanvas, titleCanvas, nameFamily, monoFamily })
```

`nameFamily` and `monoFamily` are the font families as `next/font` names them (section 7). `mono` is built from `monoFamily` with fallbacks and passed into `createPond` and `AsciiMark`, which draw every glyph with it.

`host` starts as `{ W: 0, H: 0, floorDraw: null }` and gains `rebuildTitle`, `drop`, `feed` and `destroy`. It is the object `Pond.tsx` gets back (typed there as `Scene`). `W`/`H` are the current size, and `floorDraw` is `Pond`'s callback, which `drawFloor` reads each frame.

Module-level settings:

| Constant | Value | Meaning |
|---|---|---|
| `PALETTE` | `{ water: '#0f3533', dot: '#a8dcc4' }` | pond background colour; the colour of caustic glyphs, wake, rings and bubbles |
| `KOI` | 9 | the most koi on screen (fewer in small windows) |
| `DEPTH` | 150 | water depth in px, which sets how far ripples displace the floor |
| `REFLECTION` | 2 | multiplier on the sky reflection |

`reduce` is read once from `prefers-reduced-motion`. When true, koi don't move, food is refused, ripples are ignored and the wave simulation doesn't step. The scene is still drawn once.

`dprOf()` caps the device pixel ratio at 1.5 for the pond and water canvases, trading some sharpness on 2×/3× screens for a cheaper per-frame texture upload of the whole pond canvas.

### 13.2 The koi engine: `createPond`

#### 13.2.1 Small maths

| Helper | Purpose |
|---|---|
| `clamp`, `lerp` | the usual |
| `sstep(a, b, x)` | smoothstep (cubic Hermite) |
| `h2(a, b)` | hash of two integers to [0, 1) (Murmur-style mixing with `Math.imul`). Used wherever randomness must be stable: patterns, sparkles, food spray |
| `noise(x, y, seed)` | 2D value noise: hashes the four lattice corners, interpolates with smoothstep weights |
| `rgb(hex)`, `mixC`, `mul`, `pack`, `css` | colour helpers. `pack` turns `[r,g,b]` into one 24-bit int so colours fit a `Uint32Array`; `css` turns it back into `rgb(...)` |
| `lineGlyph(dx, dy)` | picks `-`, `|`, `\` or `/` for a direction |
| `seeded(str)` | FNV-1a hash of a string seeds a small PRNG. `seeded("koi"+i)` makes each koi's size, speed and start position the same on every load |

#### 13.2.2 The character-cell grid

The pond canvas is divided into cells `cw × ch` CSS px: `cw = clamp(round(vw / 150), 7, 10)`, `ch = cw + 3` (10 × 13 on a 1440 px window). Koi, wake, rings and caustics are drawn per cell, as a filled **tile** (a rectangle inset 5% so a faint grid shows between tiles) or a **glyph** (a mono character centred in the cell), or both.

`size(w, h)` allocates per-cell typed arrays, `cols × rows` long:

| Buffer | Holds |
|---|---|
| `tileRGB` (`Uint32Array`), `tileA` | tile colour and alpha |
| `glyphRGB`, `glyphA`, `glyphCode` (`Uint16Array`) | glyph colour, alpha, char code |
| `shade` | koi shadow darkness |
| `wake`, `wakeTmp` | wake intensity, double-buffered for diffusion |

`touched` lists the cells written this frame; `render()` clears only those, not every buffer.

`K = 1.85 · clamp(vw / 1000, 0.62, 1)` is a global scale: koi, rings and distances shrink on narrow screens.

#### 13.2.3 Body geometry

A koi is described in **body space**: `s` runs from snout (0) to tail tip (1); `a` is the distance from the spine as a fraction of body length.

- `halfW(s)`: the half-width profile. A rounded head (a sine ramp over the first 10%), a slight swell to 30%, then a taper to `BODY_END = 0.76`. It is scaled by 0.88, slimmer than upstream.
- `tailW(s)`: the tail fin, flaring out past `s = 0.72`.
- `fin(...)`: is a point inside an ellipse rooted on the body's edge and leaning back? Used for the pectoral (root 0.2) and pelvic (root 0.47) fins.
- `classify(s, a, past, flare, ahead)` fills the shared `hit` object: `kind` is 1 body, 2 fin or tail, 4 the ridge along the back; `across` runs 0 at the spine to 1 at the edge; for fins, `rs`/`ra` give the fin ray's direction. `flare` widens fins on the outside of a turn. Points ahead of the snout are never part of the fish.

#### 13.2.4 The fish object

`makeFish()` creates `opts.most` koi, then calls `opts.dress(f, i)` on each to give it a variety (13.4).

| Field | Meaning |
|---|---|
| `seed` | `i·97 + 13`, the fish's hash seed |
| `a` | heading; even-indexed koi start heading right, odd left |
| `nodes` | `Float32Array(20)`: 10 spine joints **relative to the head**, unscaled |
| `seg`, `L0` | joint spacing; body length 128–180 (unscaled) |
| `nx`, `ny` | head position as **fractions** of the viewport, so a resize keeps fish in place |
| `cruise` | base speed 24–36 |
| `depth` | 0.35–1; deeper koi are dimmer, drawn first, with closer shadows |
| `phase`, `beat` | body-wave phase; a slow 0..1 "effort" oscillation |
| `turn` | current turn rate |
| `seen` | 0..1 visibility, for fading koi in and out on resize |
| `appetite` | 0..1; under 0.18 it never eats |
| `fullUntil`, `rise`, `kick`, `meal` | feeding state |
| `paint`, `fin` | set by `dress`: the variety's colour function and fin colour |

`count()` is how many koi the window wants: `clamp(max(vw/210, vw·vh/85000), 3, 9)`. Koi beyond it fade out and are skipped.

#### 13.2.5 Simulation: `step(dt)`

For each fish:

1. Fade `seen` toward 1 or 0 at 2/s.
2. **Wander:** `beat = 0.5 + 0.5·sin(0.45t + seed)`; a target turn from two slow sines.
3. **Stay in the band:** above 14% or below 86% of the height, add a turn back toward the middle.
4. **Stay mostly horizontal:** if the heading is more than 1 rad off pure left or right, turn hard back. Koi cruise sideways across the screen.
5. Smooth `turn` toward the target.
6. **Feed:** `mealFor()` picks the nearest visible pellet within `(240 + 320·appetite)·K`. Each pellet already claimed by another koi this step counts as 60·K further away, so the shoal spreads over the food. Steer toward it at 1.2–2.5× speed (slower when close or when the pellet is behind, so it can turn onto it), and `rise` toward the surface. Otherwise `rise` relaxes.
7. `kick` (a burst after eating) boosts speed and decays fast.
8. **Move:** `a += turn·dt`; speed `cruise·(0.65 + 0.7·beat)·hurry`; update `nx, ny`.
9. **Spine** (follow-the-leader with a bend limit): the head stays at the origin of `nodes`, and every other node shifts by `−(dx, dy)` so it stays put in world space. Then, from head to tail, each node is pulled to exactly `seg` from the one before, and a joint that bends more than `BEND = 0.42` rad is clamped. A turning koi curls into a C, and its tail swings round after the head instead of folding through the body.
10. Advance the body-wave `phase`.
11. **Wrap horizontally:** off one side, back on the other.
12. **Eat** when the mouth is within 14·K of the pellet: `eat()` marks it eaten, makes the koi full for 0.3–0.8 s, sets `kick`, and adds a ring, a wake stamp and three bubbles.
13. **Wake:** add a little to the cell under the tail tip.

Then the wake diffuses over the whole grid: `new = (0.84·self + 0.04·sum of 4 neighbours)·e^(−1.4·dt)`. Neighbours beyond the edge count as the cell itself, so wakes fade normally at the screen edge.

#### 13.2.6 Fish food

- `feed(x, y)`: refused under reduced motion or outside the pond. Sprays 10–14 pellets from the click to spots 12–58·K away (y squashed by 0.8), each flying 0.28–0.48 s. At most 90 pellets exist at once.
- `stepFood(dt)`: on landing, a tiny ring and a small wake. Floating pellets drift on slow sines. A pellet is removed 0.05 s after it is eaten, or 18.5 s after landing (`FLOAT` 16 s, then `SINKING` 2.5 s). Bubbles last 0.75 s; rings last `RING_LIFE` 1.2 s (gulps) or `TINY_LIFE` 0.7 s (landings).
- `drawFood()`: in the air a pellet is up to 1.9× bigger and its shadow lags behind (height `4u(1−u)`). On the water it is a brown block with a lighter top, a short bob on landing, and a fade while sinking. Bubbles rise as `o` → `°` → `·`.

#### 13.2.7 Rasterising a koi: `rasterize(f)`

1. **World-space spine:** each node, plus a sideways offset `L · 0.045 · (0.05 + 0.95·s^2.2) · swim · sin(phase − 4.6s)`. This is a travelling wave that grows toward the tail: the swimming motion.
2. **Arc lengths**, so any point on the spine maps to `s ∈ [0, 1]`.
3. **Banking:** fins widen on the outside of a turn, plus a slow sculling motion while gliding.
4. **Bounding box** of the spine plus 27% of body length (for fins), as a cell range.
5. **For each cell in the box:**
   - `sample()` finds the nearest spine segment, giving `S` (along), `V` (signed distance across), `D`, and the tangent `TX, TY`. Then `classify()` runs.
   - **Skip-ahead:** when a cell is far outside the body, jump several columns at once.
   - **Coverage:** cells well inside count as fully covered; others test 4 sub-samples (`SUB`) against nearby segments, `cover = hits / 5`. Partial cells get lower alpha, which antialiases the silhouette.
   - **Fin or tail:** a see-through tile in `f.fin` with a ray glyph along the fin ray.
   - **Body:** estimate how much the surface faces up (`nz = sqrt(1 − across²)`), light it from the upper left, and add a **glint** where the caustic net crosses the back. The colour is `f.paint(...)` × light. The glyph comes from the ramp `" .:-=+*#%@"`: light skin gets sparse glyphs, shadowed skin dense ones, and the ridge is denser still. Pale skin gets darker glyphs, dark skin brighter ones; a strong glint becomes a near-white `*`. Well-covered cells drop a **shadow** `(1 + round(2·depth), 1 + round(depth))` cells down-right, so a koi rising for food casts its shadow further away.

Koi are drawn in order of increasing `depth`, so shallower koi cover deeper ones.

#### 13.2.8 Rendering: `render()`

1. Clear the `touched` cells; zero `shade`; rasterise the visible koi.
2. Fill the water colour; call **`opts.floor(ctx, {cw, ch, vw, vh, dpr})`**. This is `drawFloor`, which then calls `host.floorDraw`, `Pond.tsx`'s pane shadow and portrait.
3. Draw in batches, because changing `fillStyle` is expensive: all shadows (one colour); all koi tiles (changing colour only when it differs); then **open water**, every cell with no koi, drawn with the first of these that applies: a ring glyph (`ringAt`), a wake glyph (`:`/`·`), a caustic glyph (`~`, `-`, `·`), or a rare twinkling `·` (2.2% of cells); then all koi glyphs.
4. Food and bubbles.

Coordinates snap to whole device pixels so tiles stay crisp. `caus(x, y)`, the caustic net, is `1 − min(1, |noise₁ − noise₂|·5.5)` for two drifting noise fields: a thin bright line where they nearly match, moving and folding over time like light on a pool floor.

#### 13.2.9 Time, colours and the returned API

- `start()` runs `reset()` (build the shoal, then 90 warm-up steps of 1/30 s so koi start in natural curves) and then `frame()` on `requestAnimationFrame`. `dt` is capped at 0.05 s so a background tab doesn't make koi teleport. A frame is drawn at most every 12 ms (a 120 Hz screen draws every other frame); under reduced motion it draws only when `dirty`.
- `colors()` builds `P = { water, dot, food }` from `PALETTE`.
- Returns `{ size, colors, start, stop, feed }`.

### 13.3 The pond floor

`paintFloor(cv, vw, vh, cw, ch, dpr)` paints the whole floor once into a cache canvas, one flat colour per cell:

- `f`, "how shallow", is highest around a sunlit point at (70% W, 78% H) and falls off with distance; its edge is broken up by 3-octave fractal noise (`fbm`).
- Where it's shallow and a second noise field is low, it darkens (stones and their shadows). Where it's deep and a third is low, it darkens a little (murk).
- `f` picks one of 8 `BANDS`, from near-black green to pale aqua.

`drawFloor` (inside `createScene`) repaints the cache when the size, cell size or dpr changes, copies it under the koi every frame, then calls `host.floorDraw`.

### 13.4 Koi varieties and the painter

- **`KC`**: 20 named colours (W white, R red, O orange, Y yellow, K black, P platinum, Gd gold, B/N/LB blues, and so on).
- **`VBASE`**: 74 varieties, each a recipe of flags:

  | Flag | Rule |
  |---|---|
  | `b` | base colour |
  | `hi` | red saddles: an optional crown plus 2–3 patches stepping side to side |
  | `sumi` | 4–6 small black spots |
  | `big` | large black noise patches (Showa, Utsuri); `men` adds black on the head |
  | `net` | a darker line on each scale's edge (Asagi, Matsuba) |
  | `sides` | colour on the flanks |
  | `swirl` | black noise swirl (Kumonryu) |
  | `goromo` | netting inside the red patches |
  | `kanoko` | dappled red |
  | `tancho` | one round crown spot |
  | `cap` | head colour |
  | `dorsal` | a dotted line of large scales along the back |
  | `doitsu` | scaleless: no net, a faint dotted back line |
  | `kage` | shadowy half-tone black |
  | `metal` | metallic sheen, brighter along the back, the odd bright scale |
  | `gin`, `pearl` | sparkling scales |
  | `fin` | fin colour |

- **`derive(names, add)`** adds variants: 18 Ginrin, 24 Doitsu, 3 metallic (Kin Showa, Kin Ki Utsuri, Gin Shiro Utsuri), 3 Pearl Scale and 1 Kage Gin Shiro Utsuri, for **123** in all. Only the recipes are kept; the names live in `VBASE`'s keys for readability.
- **`painter(V, sd)`** returns `(s, v, a, nz, c, r) → [r,g,b]`, which `rasterize` calls per body cell. It starts from the base colour and applies the rules in a fixed order (net, sides, swirl, big sumi, hi with goromo, kanoko, tancho, sumi spots, cap, dorsal or doitsu, kage, metal, gin, pearl), with a per-fish noise `wob` roughening patch edges.
- **`dress(f, i)`** (in `createScene`) gives koi `i` the variety `order[i]` (the list shuffled once per page load), a randomised seed, its `paint`, and `f.fin` mixed 25% toward the pond colour so fins read as translucent.

So koi **positions, sizes and speeds are the same every visit (seeded), but their varieties and markings change every visit**.

### 13.5 The water simulation

`WV` is a classic two-buffer height-field on a grid of 6 px cells with a 1-cell border.

- `WV.drop(x, y, amt, rad)`: push a cosine-shaped dimple into the surface.
- `WV.step()`: `b[k] = ((a[left] + a[right] + a[up] + a[down]) · 0.5 − b[k]) · 0.986`, then swap. Using the previous frame's height instead of an explicit velocity makes disturbances spread as rings, and the 0.986 damps them.
- `WV.encode()` packs four bytes per cell for the shader: R and G are the slope in x and y, B is the height, A is the negative Laplacian (how much the cell stands above its neighbours: the crest).

`renderWater` steps the waves in **fixed 60 Hz steps** with an accumulator (capped at 70 ms), so ripples move at the same speed on any display. Each step has a 1.2% chance of a small random drop, so the water is never perfectly still.

### 13.6 The WebGL water shader

Setup: a WebGL context on the GL canvas, a full-screen quad, and two textures, `uScene` (the pond canvas) and `uWave` (the encoded waves). If WebGL or shader compilation fails, `G` stays null, nothing draws on the GL canvas, and the 2D pond shows through it.

Each frame, `renderWater` uploads the **whole pond canvas** and the wave grid, sets `uRes`, `uWaveUV`, `uCell` (the koi cell size × dpr), `uT`, `uDepth` (`DEPTH` × dpr) and `uRefl` (`REFLECTION`), and draws.

The fragment shader (after *Ray Tracing in One Weekend*):

1. **One surface sample per koi cell**, so the water is pixelated on the same grid as the koi.
2. **Normal** from the slope, clamped so big splashes stay sane.
3. **Camera ray** from a pinhole above the middle of the pond.
4. **Refraction** with Snell's law (index 1.333), and again through flat water for reference.
5. **Floor hit:** the ray meets a plane `uDepth` below. The offset is taken *relative to calm water*, so still water shows the pond canvas exactly in place and only ripples displace it, snapped to whole cells.
6. Sample the scene there and square it (approximate linear light).
7. **Absorption** (Beer-Lambert): red is absorbed most along longer paths.
8. **Sun dapples:** the same two-noise caustic net per floor cell, posterised to 3 steps, strongest toward the sunlit lower right (`pool`).
9. **Reflection:** a procedural sky (teal gradient, soft clouds, a ring of dark overhanging leaves), weighted by Schlick's Fresnel approximation × `uRefl`, capped at 0.3.
10. **Glints** on slopes facing the light, in flat steps; slopes facing away darken.
11. **Crests:** a bright line on each ring's leading edge, darker troughs.
12. Vignette, a vibrance lift, and gamma (`sqrt`).

Everything on the pond canvas (floor, pane shadow, portrait, koi, food) wobbles together under the ripples.

### 13.7 The title: `AsciiMark`

`AsciiMark(canvas, spec, mono)` draws text in character cells sampled from the real font outline. The site's spec: `'Alan Nguyen'` in `italic 800 170px` Fraunces (110 px under 720 px wide), cells 4 × 5.5 (3 × 4 narrow), at most `min(W·0.34, 470)` wide (`W·0.8` narrow).

**`build(now)`**, on resize and after the font loads:

1. Wait for the font; draw the text in black on an off-screen canvas; measure its tight box.
2. Scale to `maxW`; for each cell, average 3×3 alpha samples to get its **coverage** (0..1).
3. **Settle times:** on a first build every cell is "born" now; on a rebuild of the same grid, only cells whose coverage changed flicker again.
4. **Edges:** for partly covered cells, a Sobel filter gives the coverage gradient; its angle picks a stroke (`|`, `/`, `-`, `\`), nudged toward the ink so the outline reads as one clean line.
5. Size the canvas.

**`draw(now)`**, every 66 ms: read `--title-from`, `--title-to` and `--pond` from CSS (set on `.hero .name`). For each covered cell: while settling, a random glyph from `"/\|=+*%#@"` that changes 24 times a second (the flicker-in on page load); an edge cell draws its stroke; a solid cell draws a tile with `%`, `#` or `@` pressed into it in the water's colour; other partial cells get `+` or `:`. Tiles are drawn immediately; glyphs are queued and drawn in one pass.

### 13.8 The host loop

`loop(now)` runs on its own `requestAnimationFrame`, separate from the koi's:

1. If the pond canvas's size changed (including the first time it is non-zero): store `host.W/H`, `pond.size()`, `WV.resize()`; the first time, `pond.start()`; rebuild the title. (No `ResizeObserver` is needed.)
2. `renderWater(now)`.
3. Every 66 ms, `title.draw()`.

`host.destroy()` cancels this loop and stops the koi loop. Once the mono font has loaded, `pond.colors()` marks the pond for a redraw with the real font.

---

## 14. One frame, start to finish

```
koi frame(now)
  ├─ advance(dt): t += dt; step() → steer, move, spine, eat, wake; stepFood()
  └─ render() (at most every 12 ms)
       ├─ rasterize koi (deep → shallow) into cell buffers
       ├─ water colour → drawFloor → floor cache → host.floorDraw (Pond.tsx)
       │                                             ├─ pane shadow (from the pane's DOM rect)
       │                                             └─ pixel portrait (on /about)
       ├─ shadows → tiles → open water (rings / wake / caustics / sparkles) → koi glyphs
       └─ food + bubbles

host loop(now)
  ├─ size changed? → pond.size, WV.resize, (first time: pond.start), title.build
  ├─ renderWater(now): WV.step × elapsed/16.6 ms, encode, upload pond canvas + waves, draw quad
  └─ every 66 ms: title.draw()

React (any time)
  ├─ pointermove on water → scene.drop()          ripple trail
  ├─ pointerdown on water → scene.feed() + drop   food + splash
  └─ pane mounts or changes → splash(el)          ring of drops around the pane
```

---

## 15. Object relationship reference

### 15.1 Who owns what

```
RootLayout
 └─owns─ Pond  (one per page load)
          ├─owns─ scene / host  (engine.js)          via sceneRef
          │        ├─ pond (createPond)  → pondCanvas (2D)
          │        │    ├─ fish[]  (nodes, paint, fin, …)
          │        │    ├─ food[], rings[], bubbles[]
          │        │    └─ cell buffers (tile / glyph / shade / wake)
          │        ├─ WV (wave grid)
          │        ├─ G  (GL program, 2 textures) → glCanvas
          │        ├─ title (AsciiMark)           → titleCanvas
          │        ├─ floor cache
          │        └─ floorDraw ──calls back into──► Pond (reads paneRef, pathRef, PORTRAIT)
          ├─provides─ PaneContext {setPane, splash}
          │             └─consumed by─ Pane ◄─ ProjectPaneInner ◄─ ProjectPane ◄─ [slug]/layout
          │                                 ◄─ RolePane ◄─ experience/[slug]/page
          └─renders─ nav, hero, children (ProjectList | BranchGraph | About letter + Portrait)
```

### 15.2 Cross-references between files

| From | To | Through |
|---|---|---|
| `layout.tsx` | `Pond.tsx` | `<Pond nameFamily monoFamily>` |
| `Pond.tsx` | `engine.js` | `createScene()` |
| `Pond.tsx` | `site.ts` | `PORTRAIT` |
| `Pane.tsx` | `Pond.tsx` | `usePondPane()` |
| `ProjectPane.tsx`, `RolePane.tsx` | `Pane.tsx` | composition |
| `projects/[slug]/layout.tsx` | `site.ts`, `ProjectPane` | `projectBySlug`, `PROJECTS` |
| `experience/[slug]/page.tsx` | `site.ts`, `RolePane` | `roleBySlug`, `EXPERIENCE` |
| `projects/layout.tsx` | `ProjectList` | composition |
| `experience/layout.tsx` | `BranchGraph` | composition |
| `ProjectList`, `BranchGraph` | `site.ts` | `PROJECTS`, `EXPERIENCE` |
| `about/page.tsx` | `site.ts`, `Portrait` | `ABOUT` |
| `Portrait.tsx` | `site.ts` | `PORTRAIT` |
| `engine.js` title | `globals.css` | `--title-from`, `--title-to`, `--pond` on `.hero .name` |
| `Pond.tsx` floorDraw | DOM | `document.querySelector(".letter")`, the pane's bounding rect |

### 15.3 Coordinate systems

| System | Origin and units | Used by |
|---|---|---|
| Client | viewport, CSS px | pointer events |
| Pond | top-left of `<main>`, CSS px | `drop`, `feed`, `floorDraw`, koi positions (`nx·vw`) |
| Koi cells | `(c, r)`, `cw × ch` CSS px | rasterising, buffers, floor, portrait snapping |
| Body space | `s` 0..1 snout→tail, `v` signed across (÷ length) | `classify`, `painter` |
| Fish nodes | relative to the head, unscaled (× `K` when drawn) | the spine |
| Wave grid | 6 px cells, +1 border | `WV` |
| GL | device pixels, origin bottom-left | the shader (converts to top-left for cell maths) |
| Graph | SVG px; y grows downward = older | `BranchGraph` |

---

## 16. Quirks and gotchas

- **BranchGraph hydration:** see 11.7.
- **The phone portrait feeds fish.** On phones `.on-about .letter` gets `pointer-events: auto`, so the portrait canvas inside it is hittable. Its tag is `CANVAS`, so `overWater()` treats a tap on it as open water and drops food there.
- **Two animation loops:** the koi engine and the host each call `requestAnimationFrame`. `destroy()` cancels the host's and sets the koi's `running = false`, which stops it on its next tick.
- **Strict Mode in development:** the setup effect runs, cleans up and runs again, so two scenes briefly exist; the first is destroyed.
- **Tailwind** is imported but no utility classes are used; it supplies only the CSS reset (preflight). Removing it would change default styles slightly (buttons, images, margins).
- **Two lockfiles** (`package-lock.json`, `bun.lock`) can drift apart.

---

## 17. How to make common changes

| Goal | Where |
|---|---|
| Edit any text, add a project or role | `src/data/site.ts` only. New slugs are picked up by `generateStaticParams` automatically. |
| Add project images | put files in `public/`, reference them as `{ image: "/x.png", alt: "…" }` in `media` |
| Add a demo video | `{ video: "<YouTube ID>" }`; a "Video ↗" link is added for you |
| Nest a role under another in the graph | set `parent: "<slug>"`; mark summer internships `away: true` |
| Change the portrait crop | `PORTRAIT.crop` in `site.ts` (fractions of the photo) |
| Change colours, spacing, breakpoints | `globals.css` `:root` tokens and media queries |
| Change the title's colour | `--title-from` / `--title-to` on `.hero .name` in `globals.css` |
| Change the number of koi, water depth, reflection | `KOI`, `DEPTH`, `REFLECTION` in `engine.js` (the koi count is also limited by window size) |
| Change the water or dot colour | `PALETTE` in `engine.js` (and `--pond` in `globals.css` for the title's pressed glyphs) |
| Change koi behaviour | `step()` in `createPond` |
| Add or edit a koi variety | `VBASE` (and a rule in `painter` for a new flag) |
| Change ripple strength from the cursor or clicks | `onMove` / `onDown` / `splash` in `Pond.tsx` |
| Add a new top-level section | add a route folder under `src/app/`, add it to `NAV` in `Pond.tsx`, give its on-water container `pointer-events: none` with `auto` on its words and links, and render any detail view through `Pane` so it gets a shadow and a splash |
