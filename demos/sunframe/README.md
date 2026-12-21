# Sunframe: demo site for an AI ad studio

A static, single-page site for Sunframe, an AI creative studio that makes cinematic product films, UGC-style videos and static ads, then runs them on Meta. No build step: open `index.html` or deploy the folder as is.

## What's in it

- Motion: a short first-visit intro (types "Your ads look like ads.", swaps the last word for "a film."), Lenis smooth scrolling, three hero cards with floating 3D products, a cursor and a burst on hover, card and placement marquees, word-by-word heading reveals, a sun that sets in the logo, a sprint timeline that fills as you scroll and a sun that rises behind the closing panel. All of it switches off with reduced motion.

- Hero with a full-bleed product frame in a viewfinder.
- "One shoot. Every placement." A scroll-driven moment where one frame is recut from 16:9 to 4:5, 9:16 and 1:1, with a sample ad on top.
- Sample work reel (four made-up brands, each labelled Sample).
- Services, the 7-day sprint, plans ($99 sprint, $499 Growth, $799 Scale), what we won't promise, FAQ, brief form, footer.

All product images are original Blender renders made for this site (perfume, serum, lipstick, candle, drink can), exported as AVIF, WebP and JPEG.

## Make it a real client site

| Replace | Where |
| --- | --- |
| Sample brands and images | `assets/img/`, the `.plate` items in `index.html` |
| Prices and plan contents | `#plans` in `index.html` |
| Form handling (it only validates now) | `main.js`, form submit handler. Point it at Formspree, Basin or your own endpoint |
| Domain, meta description | `<head>` in `index.html` |

Never add client logos, results or testimonials you don't have permission to show.

## Credits

- Smooth scroll: Lenis 1.3 (MIT), vendored in `assets/vendor/`.
- Fonts: Bricolage Grotesque and Instrument Sans, SIL Open Font License 1.1, self-hosted in `assets/fonts/`.
- Design guidance: frontend-design, taste-skill, Emil Kowalski's animation rules, ui-ux-pro-max and Impeccable.
