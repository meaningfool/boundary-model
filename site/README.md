# Website

The boundary model website, issue #7: Astro with Starlight, built to static files and served by Cloudflare Workers. It needs Node 22.23.4 or later.

```bash
npm install
npm run dev
```

- `npm run dev` serves the site locally, and `npm run build` writes it to `dist/`. Both first draw the maps page 05 links to, with `scripts/draw-maps.mjs`.
- `npm run check` checks the types in the site's components and pages.
- `npm run deploy` builds the site and deploys it with Wrangler, to the Worker named in `wrangler.jsonc`, served at https://boundary-map.meaningfool.net.
- Publishing is by hand: run `npx wrangler login` once, then `npm run deploy`. `.github/workflows/site.yml`, at the repository root, only builds the site and checks the deploy, on pull requests and on `main`.
- `npm run review` builds a preview for review in a claude.ai artifact, with a toolbar to edit text and leave notes on the pages. See [review/README.md](review/README.md).

## Where things are

- `src/content/docs/`: one MDX file per page. The sidebar's order is in `astro.config.mjs`.
- `src/components/starlight/`: Starlight's components that the site replaces: the numbered sidebar, the page title, the home page's headline, and no theme switch.
- `src/components/`: the figures of each page, in a folder per page (`home/`, `model/`, `skills/`), and page 05's map frame and sketch.
- `src/styles/theme.css`: the colours, type and spacing, for light and dark.
- `maps/`: draft maps of open-source projects, for page 05, In the wild, and `store/`, the Store's map, which no page draws now. See `maps/README.md`.
- `scripts/wild.mjs` lists page 05's projects, and `src/pages/in-the-wild/[slug].astro` gives each one a page. `scripts/draw-maps.mjs` draws each one into `public/maps/<slug>/`, which Git ignores; edit the map, never the drawn page. `scripts/shoot-wild.mjs` takes each card's still into `src/assets/wild/`, the map's first provider opened one level down, whole: run it by hand when a map changes, since it needs Chrome.
- `public/icon.svg`: the tab icon, the site title's logo. `scripts/draw-icons.mjs` draws `public/icon.ico` from it, for browsers without SVG icons: run it by hand when the icon changes.
- `review/`: the review preview's build, overlay and scripts.

## Writing

Plain words, short sentences, active voice, sentence-case headings, no em dashes and no promotional words. Write each paragraph on one line. Write each boundary concept, in its singular form, and each skill name as inline code, as the decisions below list them. The skills own the rules: a page explains them and links to them, and never states a rule a skill does not.

## Decisions

- **Stack and hosting:** as in issue #7. Astro with Starlight, the static build served by Cloudflare Workers.
- **Look:** a documentation site first, branded from the Codebase illustration at the top of page 01, a cut-paper elephant made with an image model. Warm off-white paper and warm greys, and a warm near-black in dark mode. The illustration's teal is the one working accent: links, the current page, the main button. Its ochre marks the logo's dot, and soft teal and ochre tints mark NEW and MODIFIED. Bricolage Grotesque, close to the illustration's lettering, sets the headline and the page titles; Geist sets the text and Geist Mono the labels. This replaces executor.sh's monochrome look. Two bolder versions, the whole site on the illustration's cream and a cream cover on page 01 only, were set aside as too much like a poster.
- **Navigation:** one numbered list of pages in the left sidebar, with no Docs link. No right column and no list of the page's sections: if a page needs one later, it goes under that page in the left sidebar. GitHub, the version and the licence sit at the foot of the sidebar. There is no search box and no theme switch: the site follows the device's light or dark setting.
- **Pages:** 01 What it is and why, which is the home page; 02 The boundary model; 03 How the skills work together; 04 Install; 05 In the wild.
- **The Store example lives on page 02:** a few short steps, each with a small static diagram, that illustrate the concepts the page defines, from the outside in. No map viewer, and no full walk through a change.
- **05 In the wild:** maps of real open-source projects. The page is an index of cards, and each project has a page of its own with its map in a frame, so no page loads more than one map; a map weighs 40 to 55 KB once compressed. The projects show under 05 in the sidebar only while a reader is on page 05 or a project page. Notes on what to look at in each map may come later.
- **Page 01:** the headline "High-leverage conversations with your agent using a shared map of your system.", with its second part in the accent, and the Codebase illustration. Then the problems without a shared map, one at a time; then behavior changes first: the idea-to-spec pipeline with the boundary changes and the details marked, the Store figure and boundaries level by level, as a drill-down. Page 01 names the skills as code, without links.
- **The skills own the rules.** The docs explain them, link to them, and never state a rule a skill does not.
- **Writing:** plain words, short sentences, active voice, sentence-case headings, no em dashes, no promotional words, and no hard-wrapped prose.
- **Concept and skill names are inline code,** in their singular form only, everywhere they appear: in text, headings, captions and figures. The concepts are those `use-boundary-model` defines, such as `consumer`, `provider`, `boundary`, `interface`, `capability`, `area` (`core area`, `supporting area`), `resource`, `property`, `relationship`, `component`, `outside service`, `output` and `representation`, and the modes `observes`, `mutates`, `produces` and `reacts`. Phrases are marked whole: `external boundary`, `boundary change`, `boundary map`. The model's own name, `boundary model`, is code too, page titles included. Not marked: plurals such as "boundaries" or "capabilities", "level" and "Level 1", which are not concepts of the model, the site's name in the logo and the sidebar, plain "map", the example's own names such as Shopper or Place order, and words inside a quoted prompt.

## Open questions

- The value proposition is still to be written. The line under page 01's headline is set from a review comment: "From the idea to the spec: the Boundary model skills provide the agent with a roadmap on what to ask and clarify."
- The map pages load IBM Plex Mono and Public Sans from Google Fonts, through the renderer. Using the site's fonts instead means changing `visualize-boundaries`.
- Which real maps page 05 shows, and which ones are reviewed first.
- Pi's review was started at the top level, then paused on three questions. Are Pi's seven libraries separate Level 1 providers? The draft says yes, since each is its own npm product. Is Settings a resource, given that `use-boundary-model` asks to check that a resource is not a setting? And is Model response a resource, or the output of the capabilities that produce it?
- Issue #7 still asks for a separate landing page, a search and one real map. It needs updating once these are settled.
