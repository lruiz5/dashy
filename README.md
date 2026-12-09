# Dashy

A personal daily dashboard with a focus timer, goals, habits, a planner, wellness tracking, a journal and insights. It comes with light and dark themes and five photo-based colour presets.

It is a demo: it runs on sample data, and everything you change is saved in your browser.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts and lucide-react.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

For a production build: `npm run build`, then `npm start`.

## Where things are

| Path | What it holds |
|---|---|
| `app/` | One folder per page (Today, Focus, Goals, Habits, Planner, Wellness, Journal, Insights, Settings, Help) |
| `components/` | The UI, grouped by page; `shell/` is the sidebar and top bar, `ui/` the shared parts |
| `app/globals.css` | Design tokens (colours, radii, spacing) as CSS variables |
| `lib/mock-data.ts` | The sample data |
| `lib/api.ts` | The only file that knows where data comes from. Replace its bodies to connect a real backend |
| `lib/data-store.ts` | Shared app state, saved to `localStorage` |
| `lib/presets.ts` | The colour presets |
| `lib/sound-engine.ts` | The soundscapes, made in the browser with Web Audio (no audio files) |

## Demo-only behaviour

- The clock is fixed at Friday 4 December 2026, 07:05 (`DEMO_NOW` in `lib/mock-data.ts`), so timed reminders never go off.
- The weather is sample data.
- Contact messages stay in the browser and are not sent anywhere.
- There are no accounts. Settings › Data can export your data or reset to the sample data.

## Photos

The backdrops, photo cards and soundscape tiles are web-sized copies in `public/images/`. They are made from the original photos, which are not in this repository, by `scripts/build-preset-images.mjs`. To change a photo, put the originals in a `photos/` folder, edit the file names in the script and run `node scripts/build-preset-images.mjs`.

Photos from [Unsplash](https://unsplash.com) by
[Ahmet Yuksek](https://unsplash.com/photos/zSiqe6j9Aao),
[Bowen Chin](https://unsplash.com/photos/uSaUiPr4Bfw),
[Frames For Your Heart](https://unsplash.com/photos/yoNOM68HZi4),
[Frodo Wanderer](https://unsplash.com/photos/5nETjD_2x1U),
[Jakob Owens](https://unsplash.com/photos/uWbRcJSJLV8),
[Jonas Weckschmied](https://unsplash.com/photos/-N_UwPdUs7E),
[Lee Armstrong](https://unsplash.com/photos/0PyRebvmOTU),
[Oleg Chursin](https://unsplash.com/photos/vaPoJZB9Mzg),
[Recal Media](https://unsplash.com/photos/ueBIGLmiI5A),
[Roman Denisenko](https://unsplash.com/photos/_XLmDKEvxrk),
[Sergey Pesterev](https://unsplash.com/photos/tMvuB9se2uQ),
[Su San Lee](https://unsplash.com/photos/g3PyXO4A0yc),
[Tolga Ahmetler](https://unsplash.com/photos/PoRc2hn4_04) and
[Yifan Ma](https://unsplash.com/photos/lVbc4XCaxnk).
