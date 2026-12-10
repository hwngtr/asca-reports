# ASCA Explained — anonymous smart contract access control

Four Distill-style reports on one paper: Zhu, Yang & Ma, “An Anonymous Smart
Contract Access Control Scheme Based on Group Signatures” (BWTAC 2025,
CCIS 2715, pp. 431–442). The reports build the bilinear-group and
Fiat–Shamir foundations, derive ASCA’s credential algebra (Eqs. 3.1–3.27)
in exponent form, and close with the security claims and measured costs.

Interactive figures compute in a disclosed toy group (order 11 inside
F₂₃ˣ, pairings shown as exponent products) so every identity can be
checked by hand. It is not BLS12-381; the paper’s experiments use the
Java MIRACL library on BLS12-381.

https://asca.hwngtr.dev/

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build        # site into dist/
npm run build:vault  # build, then inline everything into one self-contained dist/index.html
```

## Checks

```sh
npm run typecheck
python3 tools/check-dark-tokens.py
```

## Deploy

`wrangler.jsonc` points the Worker at `asca.hwngtr.dev`.

```sh
npx wrangler deploy
```

## Layout

- `src/content/` - the four reports as typed blocks
- `src/figures/` - canvas figures, the toy-group engine (`asca-math.ts`), the drawing kernel and the storyboard host
- `src/view.ts` - page rendering
- `src/styles.css` - design tokens and layout
- `tools/inline-dist.mjs` - inlines the built assets into one HTML file
