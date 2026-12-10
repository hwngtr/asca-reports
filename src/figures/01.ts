/* Report 01 figures: the Fiat-Shamir example of Section 2.1, the bilinear
   key generation of Eqs. (3.1)-(3.4), and a compact multiplier table for
   bilinearity e(P1^a, P2^b) = e(P1, P2)^{ab}. */

import { Plot } from './kernel'
import { box, claimStrip, eqRow, hline, mathText, mono, numParam, serif } from './plate'
import { computeFiatShamir, modQ, valQ } from './asca-math'
import type { FigureSpec } from './types'

const fiatFigure: FigureSpec = {
  id: 'canvas-fiat-shamir',
  title: 'Fiat-Shamir discrete-log proof',
  summary:
    'Toy Fiat-Shamir proof in the group mod 23 with base 5: prover commits R=a^r, challenges c, answers sr=r+c*x, verifier rebuilds R.',
  controls: [
    { kind: 'Slider', id: 'fs-x', label: 'Witness x (secret)', min: 1, max: 21, step: 1, value: 7, unit: '' },
    { kind: 'Slider', id: 'fs-r', label: 'Random r (prover only)', min: 0, max: 21, step: 1, value: 5, unit: '' },
  ],
  frames: [
    { caption: 'Statement: y = a^x with public base a = 5 mod 23. The witness x stays with the prover.', t: 0 },
    { caption: 'Commit: the prover picks r and sends R = a^r before seeing any challenge.', t: 0.34 },
    { caption: 'Challenge and response: c = H(y, R) replaces the verifier, and sr = r + c·x proves knowledge without naming x.', t: 0.67 },
    { caption: 'Verify: a^sr / y^c rebuilds the commitment exactly, because the c·x exponent cancels against y^c.', t: 1 },
  ],
  height: (w) => (w < 560 ? 430 : 360),
  draw: (g, params, frame) => {
    const x = Math.round(numParam(params, 'fs-x', 7))
    const r = Math.round(numParam(params, 'fs-r', 5))
    const v = computeFiatShamir(x, r)
    claimStrip(g, 'Commit, challenge, respond', 'a = 5 mod 23 · order 22')
    let y = 84
    const rows: ReadonlyArray<Readonly<{ name: string; expr: string; result: string; color?: string }>> = [
      { name: 'y', expr: `a^x = 5^${x}`, result: `${v.y}` },
      { name: 'R', expr: `a^r = 5^${r}`, result: `${v.R}` },
      { name: 'c', expr: 'H_toy(y, R)', result: `${v.c}` },
      { name: 'sr', expr: `r + c·x = ${r} + ${v.c}·${x}`, result: `${v.sr}` },
      { name: "R'", expr: `a^sr / y^c`, result: `${v.rebuilt}`, color: Plot.COLOR.reference },
    ]
    const stages = [0, 1, 2, 2, 3]
    const visible = rows.filter((_, i) => frame.index >= (stages[i] ?? 0))
    visible.forEach((row, i) => {
      eqRow(g, y, g.w, row.name, row.expr, row.result, row.color)
      y += 36
      if (i < visible.length - 1) hline(g, 16, g.w - 16, y - 18)
    })
    if (frame.index >= 3) {
      serif(g, v.rebuilt === v.R ? "R' = R: accept. x was never sent." : "R' differs: reject.", 16, y + 8, 'left', Plot.COLOR.reference, Plot.SIZE.label, 600)
    }
    serif(g, 'x is the witness. a and y are public.', 16, g.h - 18, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
  },
}

const bilinearKeysFigure: FigureSpec = {
  id: 'canvas-bilinear-keys',
  title: 'Bilinear key generation',
  summary:
    'Key generation wheel: U=P1^u, V=P1^v, W=P1^{uv} in G1 and Y=P2^gamma in G2, exponents mod 11 in the toy group.',
  controls: [
    { kind: 'Slider', id: 'bk-u', label: 'u', min: 1, max: 10, step: 1, value: 3, unit: '' },
    { kind: 'Slider', id: 'bk-v', label: 'v', min: 1, max: 10, step: 1, value: 5, unit: '' },
    { kind: 'Slider', id: 'bk-gamma', label: 'γ (gamma)', min: 1, max: 10, step: 1, value: 4, unit: '' },
  ],
  frames: [
    { caption: 'Generators: P1 in G1 and P2 in G2, both of prime order (11 here). Exponents are read mod 11.', t: 0 },
    { caption: 'U = P1^u and V = P1^v: two public G1 points whose secret exponents u and v stay in the TEE.', t: 0.34 },
    { caption: 'W = U^v = V^u = P1^{uv}: both routes land on the same point, which is what opening will use.', t: 0.67 },
    { caption: 'Y = P2^γ in G2 completes the public key (U, V, W, Y). The private key (u, v, γ) never leaves the TEE.', t: 1 },
  ],
  height: (w) => (w < 560 ? 580 : 450),
  draw: (g, params, frame) => {
    const u = Math.round(numParam(params, 'bk-u', 3))
    const v = Math.round(numParam(params, 'bk-v', 5))
    const gamma = Math.round(numParam(params, 'bk-gamma', 4))
    claimStrip(g, 'Exponent arithmetic mod 11', 'P1 exponent 1 · P2 exponent 1')
    const mobile = g.w < 560
    const cx = mobile ? g.w / 2 : 130
    const cy = mobile ? 170 : 200
    const radius = mobile ? 86 : 96
    /* The exponent wheel: 11 positions, one per exponent class. */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    g.ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    g.ctx.stroke()
    g.ctx.restore()
    const point = (e: number): readonly [number, number] => {
      const a = -Math.PI / 2 + (modQ(e) / 11) * Math.PI * 2
      return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)]
    }
    for (let e = 0; e < 11; e++) {
      const [px, py] = point(e)
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.paper
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.arc(px, py, 9, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.stroke()
      g.ctx.restore()
      mono(g, `${e}`, px, py, 'center', Plot.COLOR.muted)
    }
    const mark = (e: number, label: string, color: string, filled: boolean): void => {
      const [px, py] = point(e)
      g.ctx.save()
      g.ctx.fillStyle = filled ? color : Plot.COLOR.paper
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.arc(px, py, 5, 0, Math.PI * 2)
      if (filled) g.ctx.fill()
      g.ctx.stroke()
      g.ctx.restore()
      serif(g, label, px, py - (py < cy ? 18 : -18), 'center', color, Plot.SIZE.tick, 600)
    }
    mark(1, 'P1', Plot.COLOR.ink, true)
    if (frame.index >= 1) {
      mark(u, 'U', Plot.COLOR.system, true)
      mark(v, 'V', Plot.COLOR.reference, false)
    }
    if (frame.index >= 2) mark(modQ(u * v), 'W', Plot.COLOR.system, false)
    const rowsX = mobile ? 16 : 280
    let y = mobile ? 330 : 96
    const rows: ReadonlyArray<Readonly<{ name: string; expr: string; result: string; stage: number }>> = [
      { name: 'U', expr: `P1^u, u=${u}`, result: `= ${valQ(u)}`, stage: 1 },
      { name: 'V', expr: `P1^v, v=${v}`, result: `= ${valQ(v)}`, stage: 1 },
      { name: 'W', expr: `U^v = P1^{${u}·${v}}`, result: `= ${valQ(u * v)}`, stage: 2 },
      { name: 'Y', expr: `P2^γ, γ=${gamma} (G2)`, result: `exp ${modQ(gamma)}`, stage: 3 },
    ]
    rows.forEach((row) => {
      if (frame.index < row.stage) return
      serif(g, row.name, rowsX, y, 'left', Plot.COLOR.ink, Plot.SIZE.label, 600)
      mathText(g, row.expr, rowsX + 44, y, 'left', Plot.COLOR.muted)
      mathText(g, row.result, g.w - 16, y, 'right')
      y += 34
    })
    if (frame.index >= 3) {
      box(g, 16, g.h - 86, g.w - 32, 58, Plot.COLOR.rule)
      serif(g, 'gpk = (U, V, W, Y) — on the business chain', 28, g.h - 66, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600)
      serif(g, 'gsk = (u, v, γ) — TEE only', 28, g.h - 42, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
    }
  },
}

const bilinearGridFigure: FigureSpec = {
  id: 'canvas-bilinear-grid',
  title: 'Bilinearity as a multiplier table',
  summary: 'Multiplier table of ab mod 11: the exponent e(P1^a, P2^b) lands on, for a across and b down.',
  controls: [],
  height: (w) => Math.max(220, Math.min(340, w * 0.62)),
  draw: (g) => {
    const left = 30
    const top = 22
    const cell = Math.floor(Math.min(g.w - left - 14, g.h - top - 30) / 11)
    for (let b = 0; b < 11; b++) {
      for (let a = 0; a < 11; a++) {
        const p = modQ(a * b)
        g.ctx.save()
        g.ctx.fillStyle = p === 0 ? Plot.COLOR.paper : Plot.tint(Plot.COLOR.system, p / 10, 0.12 + (p / 10) * 0.55)
        g.ctx.fillRect(left + a * cell, top + b * cell, cell - 1, cell - 1)
        g.ctx.restore()
      }
    }
    mono(g, '0', left - 4, top + 5 * cell, 'right', Plot.COLOR.muted)
    mono(g, '10', left - 4, top + 10 * cell + cell / 2, 'right', Plot.COLOR.muted)
    serif(g, 'b', left - 16, top - 10, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600)
    serif(g, 'a', left + 10 * cell + cell / 2, top + 11 * cell + 12, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600)
    mono(g, 'a·b mod 11', g.w - 14, g.h - 14, 'right', Plot.COLOR.muted)
  },
}

export const figures01: ReadonlyArray<FigureSpec> = [fiatFigure, bilinearKeysFigure, bilinearGridFigure]
