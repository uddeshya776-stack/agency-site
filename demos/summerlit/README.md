# Summerlit

Website for Summerlit, an AI ad agency. Plain HTML, CSS and JavaScript: no build step and no libraries.

The first screen is one 3D film: a perfume bottle under three plaster arches in the sea. The sun rises on its own when the page opens. Scrolling, or dragging the sun, then takes it through one summer day into night. The dot of the "i" in the logo is that same sun and changes colour with it.

## What's in it

| File | What it does |
| --- | --- |
| `index.html` | All the text and the six sections: film, work, sprint, plans, questions, brief |
| `styles.css` | Colours, type and layout. The colours are at the top |
| `main.js` | The film scrubber, sun dial, format switch, clips and form checks |
| `assets/film/` | The film as still frames: `l-` for wide screens, `p-` for phones |
| `assets/clips/` | Three short looping product clips and their posters |
| `assets/ads/` | Six sample ads that show what one sprint makes: three angles, two ads each |
| `assets/palm.webp` | The palm shade that moves over the plans |
| `assets/og.jpg` | The picture people see when the link is shared |
| `favicon.svg` | The browser icon: the three arches |

Phones only load the `p-` frames and wide screens only the `l-` frames. With reduced motion turned on, clips don't play by themselves.

## Before using it with real clients

| Change | Where |
| --- | --- |
| Connect the form to an email or CRM. It is a demo and sends nothing | `[data-form]` in `main.js` |
| Swap the samples for real ads | `assets/clips/` with `#work`, and `assets/ads/` with `#sprint`, in `index.html` |
| Be ready to send three free frames within three days of each request, or change the promise | `#brief` in `index.html` |
| Check that prices, ad counts and promises match what you deliver | `#sprint`, `#plans` and `#brief` in `index.html` |
| Add a contact email, privacy policy and terms | Footer in `index.html` |
| Put your own domain in the share picture's address | `og:image` in `index.html` |

## Run it locally

`npx serve demos/summerlit`, then open the address it prints.

## Credits

- Product scenes: original Blender renders. Lumo, Rouge Atelier, Halden and "summerlit no. 01" are made-up sample brands.
- Font: Mona Sans, SIL Open Font License (`assets/OFL.txt`).
