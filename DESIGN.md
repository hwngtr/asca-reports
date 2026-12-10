# Design rules: ASCA Explained reports

Tokens live in src/styles.css (:root for light, :root[data-theme='dark'] for
dark) and figure colours in src/figures/kernel.js (Plot.COLOR_LIGHT,
Plot.COLOR_DARK). A rule here never forks a component per theme: change the
token, not the markup. Run python3 tools/check-dark-tokens.py after touching
either file. This site reuses the Collective Robot VGU design system
verbatim; only the content, figures and branding differ.

## Colour and surfaces

- **Dark means Institute Black, exactly: ground #000000, surface #080808,
  ink #f1efe8, rule #222222, rule-strong #333333, accent #f1efe8.** Never
  substitute zinc or indigo dark palettes.
- **Light stays the paper theme.** Theme is one attribute, data-theme on
  <html>, defaulting to dark, persisted in localStorage under
  asca-theme. Components consume semantic tokens only; raw hex outside the
  token blocks and the dark figure constants is a defect.
- **Figure colour roles never change meaning across themes.** system
  (prover / valid credential, solid), counter (failure or undefined,
  dashed), reference (verifier / public check, hollow) in both palettes;
  dark values are luminous relights (#38bdf8, #fb923c, #2dd4bf) over
  paper #000000.

## Typography

- **Light: Inter prose, IBM Plex Mono for metadata and numerals. Dark: one
  mono voice** (the dark scope redefines --font-sans to the mono stack),
  body 1rem at line-height 1.75, measure 41rem.
- **Figure labels never go below 12px** (Plot.SIZE.min in kernel.js).

## Layout and chrome

- **The masthead is a 3.75rem bar holding the wordmark alone, centred on
  both axes.** No side note, no footer block. The theme toggle sits at the
  right edge above 24rem viewport width and stacks centred below it; it
  never overlaps the wordmark.

## Motion

- **Keyboard figure steps are instant. Pointer steps tween** (host, 350ms
  ease-in-out) and pulse plate brightness in dark only. Never animate
  keyboard-initiated actions.
- **Ambient figure motion exists in dark only:** visible figure, 30fps cap,
  off under reduced motion, off in light. It shows mechanism (the flow
  pulse travelling the current architecture arrow), never decoration.
- **Decorative entrance and hover-slide motion on chrome stays deleted.**
  Do not re-add.
- **Reduced motion** kills ambient loops, dips, and tweens (instant final
  states); opacity and colour transitions may remain.

## Interaction and figures

- **Dark figures differ from light by relight, texture, and mechanism
  motion only.** Dot plate, glow pass, vignette, and viewfinder corners in
  dark; identical simulations, parameters, storyboards, and labels in both
  themes.
- **The toy group is disclosed on every simulator figure** (order 11 in
  F23*, pairings as exponent products). Never present toy values as
  BLS12-381 outputs.
- **Paper errata are marked, never silently corrected.** Faithful text
  first, then a Caution callout naming the slip; simulator captions state
  any renaming (A/B commitments, q for the paper's N/p).
- **Ground Effect-based design in the local mirrors** at
  ~/vault/05_Resources/Effect before inventing values from memory.

## Checks

- python3 tools/check-dark-tokens.py: dark token values, kernel dark
  palette anchors, and no transition: all anywhere in styles.css.
