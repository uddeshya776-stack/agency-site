# Sunframe

Website for Sunframe, an AI ad agency. Plain HTML, CSS and JavaScript: no build step and no libraries.

The first screen is one 3D film. Scrolling, or dragging the sun, takes it from dawn to night, and the rest of the page carries that day on into the next morning.

## What's in it

| File | What it does |
| --- | --- |
| `index.html` | All the text and the six sections: film, work, sprint, plans, questions, brief |
| `styles.css` | Colours, type and layout. The colours are at the top |
| `main.js` | The film scrubber, sun dial, format switch, clips and form checks |
| `assets/film/` | The film as still frames: `l-` for wide screens, `p-` for phones |
| `assets/clips/` | Three short looping product clips and their posters |
| `assets/days/` | Five stills for the sprint steps |

Phones only load the `p-` frames and wide screens only the `l-` frames. With reduced motion turned on, clips don't play by themselves.

## Before using it with real clients

| Change | Where |
| --- | --- |
| Connect the form to an email or CRM. It is a demo and sends nothing | `[data-form]` in `main.js` |
| Swap the sample clips for real ads | `assets/clips/` and `#work` in `index.html` |
| Check that prices, ad counts and promises match what you deliver | `#sprint`, `#plans` and `#brief` in `index.html` |
| Add a contact email, privacy policy and terms | Footer in `index.html` |

## Run it locally

`npx serve demos/sunframe`, then open the address it prints.

## Credits

- Product scenes: original Blender renders. Lumo, Rouge Atelier, Halden and "sunframe no. 01" are made-up sample brands.
- Font: Mona Sans, SIL Open Font License (`assets/OFL.txt`).
