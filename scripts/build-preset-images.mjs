/**
 * Turns the original photos in photos/ into web-sized versions for the colour presets and
 * the soundscape tiles.
 *
 *   node scripts/build-preset-images.mjs
 *
 * For each preset it writes to public/images/presets/:
 *   <id>-dark.webp, <id>-light.webp        backdrop, 2560px wide
 *   <id>-dark-sm.webp, <id>-light-sm.webp  portrait crop for phones
 *   <id>-card.webp                         Today photo card
 *   <id>-thumb.webp                        picker thumbnail (Settings > Appearance)
 *
 * For each soundscape (Focus > Soundscapes) it writes public/images/sounds/<id>.webp.
 *
 * The originals are only read, never changed. To swap a photo, change its file name below,
 * run the script again, and update the colours in lib/presets.ts to suit.
 */
import { mkdir, stat } from "node:fs/promises";
import sharp from "sharp";

const SRC = "photos"; // outside public/, so the originals are not uploaded with the site
const OUT = "public/images/presets";
const SOUNDS_OUT = "public/images/sounds";

const PHOTOS = {
  fern: {
    dark: "su-san-lee-g3PyXO4A0yc-unsplash.jpg",
    light: "jonas-weckschmied--N_UwPdUs7E-unsplash.jpg",
    card: "frames-for-your-heart-yoNOM68HZi4-unsplash.jpg",
  },
  ember: {
    dark: "sergey-pesterev-tMvuB9se2uQ-unsplash.jpg",
    light: "yifan-ma-lVbc4XCaxnk-unsplash.jpg",
    card: "tolga-ahmetler-PoRc2hn4_04-unsplash.jpg",
  },
  bluehour: {
    dark: "roman-denisenko-_XLmDKEvxrk-unsplash.jpg",
    light: "lee-armstrong-0PyRebvmOTU-unsplash.jpg",
    card: "ahmet-yuksek-zSiqe6j9Aao-unsplash.jpg",
  },
  tide: {
    dark: "bowen-chin-uSaUiPr4Bfw-unsplash.jpg",
    light: "oleg-chursin-vaPoJZB9Mzg-unsplash.jpg",
    card: "frodo-wanderer-5nETjD_2x1U-unsplash.jpg",
  },
  lagoon: {
    dark: "jakob-owens-uWbRcJSJLV8-unsplash.jpg",
    light: "jakob-owens-uWbRcJSJLV8-unsplash.jpg",
    card: "recal-media-ueBIGLmiI5A-unsplash.jpg",
  },
};

/** Ids match SOUND_IDS in lib/sound-engine.ts. */
const SOUND_PHOTOS = {
  rain: "su-san-lee-g3PyXO4A0yc-unsplash.jpg",
  waves: "bowen-chin-uSaUiPr4Bfw-unsplash.jpg",
  wind: "jonas-weckschmied--N_UwPdUs7E-unsplash.jpg",
  pond: "tolga-ahmetler-PoRc2hn4_04-unsplash.jpg",
};

async function write(src, name, size, quality, dir = OUT) {
  const file = `${dir}/${name}.webp`;
  await sharp(`${SRC}/${src}`, { limitInputPixels: false })
    .rotate() // honour the camera's orientation flag
    .resize({ withoutEnlargement: true, ...size })
    .webp({ quality, effort: 5 })
    .toFile(file);
  console.log(file, `${Math.round((await stat(file)).size / 1024)} KB`);
}

await mkdir(OUT, { recursive: true });
for (const [id, p] of Object.entries(PHOTOS)) {
  for (const theme of ["dark", "light"]) {
    await write(p[theme], `${id}-${theme}`, { width: 2560 }, 72);
    await write(p[theme], `${id}-${theme}-sm`, { width: 900, height: 1800, fit: "cover" }, 68);
  }
  await write(p.card, `${id}-card`, { width: 1200 }, 76);
  await write(p.dark, `${id}-thumb`, { width: 360, height: 240, fit: "cover" }, 74);
}

await mkdir(SOUNDS_OUT, { recursive: true });
for (const [id, photo] of Object.entries(SOUND_PHOTOS)) {
  await write(photo, id, { width: 800, height: 800, fit: "cover" }, 74, SOUNDS_OUT);
}
