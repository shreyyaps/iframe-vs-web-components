# Angular App → Web Component, embedded in another Angular app

Two **completely independent** Angular 20 projects. The marketplace is exposed as a
native custom element (`<marketplace-widget>`) and embedded into a corporate host
site **without iframe, without Module Federation, without any SDK or shared code.**

```
workspace/
├── host-app/            # Blue corporate site (Angular, port 4200)
├── marketplace-widget/  # Amazon-style store, shipped as a Web Component (port 4300)
└── plain-html-demo/     # Proof the widget is framework-agnostic (plain HTML)
```

The only contract between them is **one HTTP URL** (`http://localhost:4300/main.js`)
and **one tag name** (`<marketplace-widget>`).

---

## Quickstart

**Prerequisites:** Node.js 20+ and npm. You'll use two terminals.

```bash
# 0. clone
git clone git@github.com:shreyyaps/iframe-vs-web-components.git
cd iframe-vs-web-components

# 1. install dependencies (each app is independent)
cd marketplace-widget && npm install && cd ..
cd host-app          && npm install && cd ..
```

```bash
# 2. Terminal 1 — build + serve the Web Component bundle on :4300 (with CORS)
cd marketplace-widget
npm run serve:elements        # -> http://localhost:4300/main.js
```

```bash
# 3. Terminal 2 — run the corporate host site on :4200
cd host-app
npm start                     # -> http://localhost:4200
```

Then open:

- **http://localhost:4200** — host home page; the marketplace renders inside `<marketplace-widget>`.
- **http://localhost:4200/performance** — the Performance Lab (Web Component vs iframe, N instances).
- **http://localhost:4300** — the marketplace running standalone.
- `plain-html-demo/index.html` — open in a browser (while :4300 is up) to see it work with zero framework.

> Note: the marketplace is consumed as a **built bundle** (`npm run serve:elements` = build + a
> CORS-enabled static server). That's required so the host can load a single `main.js` cross-origin.
> For day-to-day development of the marketplace itself you can also just run `npm start` (`ng serve`)
> inside `marketplace-widget`.

---

## 1. How the two apps were created

```bash
mkdir workspace && cd workspace

# marketplace (no routing — it never exposes routes to the outside world)
npx -p @angular/cli@20 ng new marketplace-widget \
  --style=css --routing=false --ssr=false --skip-tests
cd marketplace-widget
npm i @angular/elements
npm i -D tailwindcss @tailwindcss/postcss postcss http-server
cd ..

# host (with routing for Home / About / Contact)
npx -p @angular/cli@20 ng new host-app \
  --style=css --routing=true --ssr=false --skip-tests
cd host-app
npm i -D tailwindcss @tailwindcss/postcss postcss
```

Tailwind v4 is wired with a single `.postcssrc.json` in each project:

```json
{ "plugins": { "@tailwindcss/postcss": {} } }
```

---

## 2. Run both apps simultaneously

Two terminals:

```bash
# Terminal 1 — the Web Component bundle (build + serve on 4300 WITH CORS)
cd workspace/marketplace-widget
npm run serve:elements        # -> http://localhost:4300/main.js

# Terminal 2 — the host corporate site
cd workspace/host-app
npm start                     # -> http://localhost:4200
```

Open **http://localhost:4200** → the Home page dynamically loads the bundle from
4300 and the marketplace renders inside `<marketplace-widget>`.

> The marketplace can also run as a normal standalone app with `npm start`
> (`ng serve`, port 4300) — `src/index.html` simply contains the custom element.

---

## 3. Angular Elements configuration (`marketplace-widget/src/main.ts`)

Instead of `bootstrapApplication(App)` into `<app-root>`, we create an application
environment and register the root component as a custom element:

```ts
import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { App } from './app/app';
import { appConfig } from './app/app.config';

(async () => {
  const app = await createApplication(appConfig);              // bootstrapApplication-style providers
  const MarketplaceElement = createCustomElement(App, { injector: app.injector });
  if (!customElements.get('marketplace-widget')) {
    customElements.define('marketplace-widget', MarketplaceElement);
  }
})();
```

`app.config.ts` is **zoneless** so no `zone.js` polyfill ships — that is what lets
the build emit a single self-contained `main.js`:

```ts
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection()],
};
```

### Attributes + Shadow DOM (`src/app/app.ts`)

```ts
@Component({
  selector: 'app-root',
  encapsulation: ViewEncapsulation.ShadowDom,   // full isolation
  // ...
})
export class App {
  protected readonly theme = signal('dark');
  protected readonly customerId = signal('');

  @Input('theme')       set themeInput(v: string)      { this.theme.set(v || 'dark'); }
  @Input('customer-id') set customerIdInput(v: string)  { this.customerId.set(v ?? ''); }
}
```

`theme` and `customer-id` are read straight off the tag and shown in the widget header.

---

## 4. Changes in `marketplace-widget/angular.json`

```jsonc
"build": {
  "options": {
    "polyfills": [],            // was ["zone.js"] — removed (zoneless)
    ...
  },
  "configurations": {
    "production": {
      "budgets": [ { "type": "initial", "maximumWarning": "2mb", "maximumError": "4mb" } ],
      "outputHashing": "none"   // emit plain main.js (no hash)
                                // (the anyComponentStyle budget was removed: Tailwind
                                //  is bundled into the root component's style for Shadow DOM)
    }
  }
},
"serve": { "options": { "port": 4300 } }
```

Scripts added to `marketplace-widget/package.json`:

```jsonc
"build:elements": "ng build --configuration production --output-hashing none",
"serve:elements": "npm run build:elements && http-server dist/marketplace-widget/browser -p 4300 --cors -c-1 --silent"
```

`--cors` is the important bit: the host (origin `:4200`) loads a **module** script
from `:4300`, which the browser only allows with `Access-Control-Allow-Origin`.

---

## 5. Dynamic script loading (`host-app/src/app/services/marketplace-loader.service.ts`)

```ts
loadMarketplaceScript(): Promise<void> {
  if (customElements.get('marketplace-widget')) return Promise.resolve(); // already defined
  if (this.loadPromise) return this.loadPromise;                          // load once
  this.loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'http://localhost:4300/main.js';
    script.type = 'module';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('marketplace bundle not reachable on :4300'));
    document.body.appendChild(script);
  });
  return this.loadPromise;
}
```

The Home page calls it in `ngOnInit`, and its template uses
`schemas: [CUSTOM_ELEMENTS_SCHEMA]` so Angular accepts the unknown tag:

```html
<section>
  <h2>Featured Marketplace</h2>
  <marketplace-widget theme="dark" customer-id="123"></marketplace-widget>
</section>
```

---

## 6. How the host and marketplace communicate

- **Down (host → widget):** plain HTML attributes. `theme="dark"` and
  `customer-id="123"` are observed by Angular Elements and pushed into the
  component's `@Input`s, which feed signals rendered in the widget header.
- **Up (widget → host):** would be browser `CustomEvent`s emitted from component
  `@Output()`s (Angular Elements dispatches them as DOM events the host listens to
  with `addEventListener`). Not needed for this demo, but that is the channel.
- There is **no shared bundle, no shared Angular, no shared DI**. The widget runs
  its own Angular runtime inside its own Shadow DOM. The host only ever touches the
  DOM element.

---

## 7. Framework-agnostic proof (`plain-html-demo/index.html`)

The exact same bundle works with **zero framework** on the page:

```html
<script src="http://localhost:4300/main.js" type="module"></script>
<marketplace-widget theme="dark" customer-id="PLAIN-HTML-007"></marketplace-widget>
```

The same tag drops into React (`<marketplace-widget theme="dark" customer-id="123" />`),
Vue, Svelte, or static HTML. It's a standard custom element.

---

## 8. Performance Lab — Web Component vs iframe (route `/performance`)

The host has a **Performance** page that embeds the *same* marketplace two ways and
profiles both: as the Angular Elements Web Component, and inside an
`<iframe src="http://localhost:4300/">`.

- `host-app/src/app/services/profiler.service.ts` mounts each on demand and records
  time-to-render, host DOM nodes, host JS-heap delta, and bundle transfer size.
- For the iframe, the marketplace posts `window.parent.postMessage({type:'marketplace:ready'})`
  (from `afterNextRender` in `marketplace-widget/src/app/app.ts`, only when it detects
  it is running inside a frame) so the host can time when it actually rendered.

What the numbers show (varies per machine/run):

| | Web Component | iframe |
|---|---|---|
| Total time-to-render | ~20 ms | ~40 ms |
| Host DOM nodes added | full tree (inspectable) | 1 (`<iframe>`) |
| Angular runtime | **shared, single instance** | **full duplicate** in a separate context |
| Memory | in the host heap | hidden in a separate renderer process |
| Host ↔ embed comms | attributes / properties / events | `postMessage` only (cross-origin) |

Takeaway: the iframe pays for a second document and a duplicate framework runtime,
and its memory/CPU live in a separate renderer the host can't see or coordinate with.
The Web Component shares the page's runtime, renders faster, and stays inspectable —
while Shadow DOM still gives it iframe-like style isolation.

## Isolation guarantees (verified in a headless browser)

- The whole marketplace renders inside a **Shadow DOM** — host CSS cannot leak in,
  marketplace CSS cannot leak out.
- Tailwind is imported in the **root component's** stylesheet (`src/app/app.css`),
  not globally, so the compiled CSS is encapsulated inside the shadow root.
- The host uses a blue corporate Tailwind theme; the widget uses an Amazon-style
  dark theme. They share no styles.

### Note on Tailwind v4 + Shadow DOM
Tailwind v4 builds `translate-x-*` (and other transform utilities) on
`@property`-registered CSS variables, which Chrome does **not** apply to elements
inside a Shadow DOM. The cart drawer therefore uses an inline
`[style.transform]` for its slide animation instead of `translate-x-full`.
