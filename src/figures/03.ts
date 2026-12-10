/* Report 03 figures: the NIZK proof of Eqs. (3.14)-(3.26) as a live
   prover/verifier computation, and the pairing-plus-opening algebra of
   the Verify and Supervise algorithms (Eq. 3.27) in exponent form. */

import { Plot } from './kernel'
import { box, claimStrip, eqRow, hline, mathText, mono, numParam, serif } from './plate'
import { computeAsca, computeNizk, invQ, modQ, valQ, type AscaParams } from './asca-math'
import { paramsFrom, simControls } from './02'
import type { FigureCanvas, FigureSpec } from './types'

const FIXED: AscaParams = { u: 3, v: 5, gamma: 4, k: 6, msk: 7, alpha: 3, beta: 2 }

const nizkFigure: FigureSpec = {
  id: 'canvas-nizk',
  title: 'ASCA NIZK prover and verifier',
  summary:
    'Live NIZK: prover commitments A1-A4, toy Fiat-Shamir challenge, responses, and verifier reconstructions B1-B4 that must match.',
  controls: [
    { kind: 'Slider', id: 'nz-alpha', label: 'α · randomiser', min: 1, max: 10, step: 1, value: 3, unit: '' },
    { kind: 'Slider', id: 'nz-beta', label: 'β · randomiser', min: 1, max: 10, step: 1, value: 2, unit: '' },
    { kind: 'Slider', id: 'nz-ra', label: 'rα · prover random', min: 0, max: 10, step: 1, value: 4, unit: '' },
    { kind: 'Slider', id: 'nz-rb', label: 'rβ · prover random', min: 0, max: 10, step: 1, value: 5, unit: '' },
    { kind: 'Slider', id: 'nz-rmu', label: 'rμ · prover random', min: 0, max: 10, step: 1, value: 6, unit: '' },
  ],
  frames: [
    { caption: 'Commitments (paper T1′-T4′): the prover sends A1-A4 built from fresh rα, rβ, rμ. Eq. (3.14)-(3.17).', t: 0 },
    { caption: 'Challenge and responses (paper Eq. 3.18-3.21): c binds every commitment; each response mixes its witness with c.', t: 0.34 },
    { caption: 'Reconstruction (paper T1′′-T4′′, Eq. 3.22-3.25): the verifier rebuilds A1-A4 from the responses alone.', t: 0.67 },
    { caption: 'Accept only if the rebuilt commitments hash back to the same c. Eq. (3.26). The witness never appears.', t: 1 },
  ],
  height: (w) => (w < 560 ? 790 : 630),
  draw: (g: FigureCanvas, params, frame) => {
    const p: AscaParams = {
      ...FIXED,
      alpha: Math.round(numParam(params, 'nz-alpha', 3)),
      beta: Math.round(numParam(params, 'nz-beta', 2)),
    }
    const ra = Math.round(numParam(params, 'nz-ra', 4))
    const rb = Math.round(numParam(params, 'nz-rb', 5))
    const rmu = Math.round(numParam(params, 'nz-rmu', 6))
    const v = computeAsca(p)
    const n = computeNizk(p, v, ra, rb, rmu)
    claimStrip(g, 'Prover commits, verifier rebuilds', 'fixed keys u3 v5 γ4 k6 msk7')
    let y = 78
    const header = (text: string): void => {
      mathText(g, text, 16, y, 'left', Plot.COLOR.muted)
      y += 8
      hline(g, 16, g.w - 16, y + 4)
      y += 20
    }
    const row = (name: string, expr: string, exp: number, color: string = Plot.COLOR.ink): void => {
      eqRow(g, y, g.w, name, expr, `g^${exp} = ${valQ(exp)}`, color)
      y += 30
    }
    header("COMMITMENTS · PAPER T1'-T4'")
    row('A1', `U^rα`, n.A1)
    row('A2', `V^rβ`, n.A2)
    row('A3', `R1^rα · W^{rα+rβ}`, n.A3)
    row('A4', `R1^rμ · R2^rα`, n.A4)
    if (frame.index >= 1) {
      y += 6
      header('CHALLENGE + RESPONSES')
      mathText(g, `c = H_toy(Pu,R1,R2,T1,T2,T3,A1-A4) = ${n.challenge} mod 11`, 16, y, 'left', Plot.COLOR.muted)
      y += 28
      eqRow(g, y, g.w, 's_α', `r_α + c/α`, `${n.sAlpha}`)
      y += 28
      eqRow(g, y, g.w, 's_β', `r_β + c·β`, `${n.sBeta}`)
      y += 28
      eqRow(g, y, g.w, 's_μ', `r_μ + c·μ, μ=${v.mu}`, `${n.sMu}`)
      y += 34
    }
    if (frame.index >= 2) {
      y += 4
      header("RECONSTRUCTIONS · PAPER T1''-T4''")
      row('B1', `U^sα · T1^{-c}`, n.B1, Plot.COLOR.reference)
      row('B2', `V^sβ · T2^{-c}`, n.B2, Plot.COLOR.reference)
      row('B3', `R1^sα · W^{sα+sβ} · T3^{-c}`, n.B3, Plot.COLOR.reference)
      row('B4', `R1^sμ · R2^sα · Pu^{-c}`, n.B4, Plot.COLOR.reference)
    }
    if (frame.index >= 3) {
      const ok = n.A1 === n.B1 && n.A2 === n.B2 && n.A3 === n.B3 && n.A4 === n.B4
      y += 6
      serif(
        g,
        ok ? 'A1=B1 · A2=B2 · A3=B3 · A4=B4 — same c: accept π' : 'A mismatch: reject π',
        16, y,
        'left',
        ok ? Plot.COLOR.reference : Plot.COLOR.counter,
        Plot.SIZE.label, 600,
      )
      mathText(g, 'π = (c, s_α, s_β, s_μ). α, β, μ and k stay with the prover.', 16, y + 26, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.SERIF)
    }
  },
}

const openingFigure: FigureSpec = {
  id: 'canvas-pairing-opening',
  title: 'Pairing check, opening, revocation',
  summary:
    'Exponent form of the pairing check e(R1,Y)=e(R2,P2), the opening K = T3/(T1^v T2^u), and revocation by removing Pu from the allow-list.',
  controls: simControls('op-'),
  frames: [
    { caption: 'Pairing check in exponents: e(R1, Y) multiplies the R1 exponent by γ and lands exactly on the R2 exponent.', t: 0 },
    { caption: 'Opening (Eq. 3.27): dividing T3 by T1^v·T2^u cancels the W^{1/α+β} mask and recovers K.', t: 0.34 },
    { caption: 'The cancellation in plain exponents: the two subtractions remove uv/α and uvβ, leaving K untouched.', t: 0.67 },
    { caption: 'Revocation: Pu leaves SCListi at once. The printed Verify never reads ReList, so removal is the effective gate.', t: 1 },
  ],
  height: (w) => (w < 560 ? 760 : 600),
  draw: (g: FigureCanvas, params, frame) => {
    const p = paramsFrom(params, 'op-')
    const v = computeAsca(p)
    claimStrip(g, 'Two checks, one opening', 'pairing in exponent form')
    let y = 80
    const header = (text: string): void => {
      mathText(g, text, 16, y, 'left', Plot.COLOR.muted)
      y += 8
      hline(g, 16, g.w - 16, y + 4)
      y += 20
    }
    header('PAIRING · e(R1, Y) ?= e(R2, P2)')
    if (!v.valid) {
      serif(g, 'k+γ = 0 mod 11: no credential exists in the toy group.', 16, y + 8, 'left', Plot.COLOR.counter, Plot.SIZE.label, 600)
      serif(g, 'Move k or γ in the sliders above.', 16, y + 34, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
      return
    }
    eqRow(g, y, g.w, 'e(R1,Y)', `exp(R1)·γ = ${v.R1}·${p.gamma}`, `exp ${v.pairLeft}`)
    y += 30
    eqRow(g, y, g.w, 'e(R2,P2)', `exp(R2)·1`, `exp ${v.pairRight}`, Plot.COLOR.reference)
    y += 28
    mono(g, `exp(R2) = α·msk − k·exp(R1) = ${modQ(p.alpha * p.msk - p.k * v.R1)}`, 16, y, 'left', Plot.COLOR.muted)
    y += 34
    if (frame.index >= 1) {
      header("OPENING · K' = T3 / (T1^v · T2^u)")
      eqRow(g, y, g.w, 'T1^v', `exp = v·exp(T1)`, `exp ${modQ(p.v * v.T1)}`)
      y += 30
      eqRow(g, y, g.w, 'T2^u', `exp = u·exp(T2)`, `exp ${modQ(p.u * v.T2)}`)
      y += 30
      eqRow(g, y, g.w, "K'", `exp(T3) − above`, `g^${v.openedK} = ${valQ(v.openedK)}`, Plot.COLOR.reference)
      y += 30
      mono(g, `K exponent is ${v.K}: ${v.openedK === v.K ? 'opened K matches the TEE record' : 'MISMATCH'}`, 16, y, 'left', v.openedK === v.K ? Plot.COLOR.reference : Plot.COLOR.counter)
      y += 36
    }
    if (frame.index >= 2) {
      header('WHY THE MASK CANCELS')
      mathText(g, `T1^v exponent  = uv/α = ${modQ(p.v * v.T1)}`, 16, y, 'left', Plot.COLOR.muted)
      y += 26
      mathText(g, `T2^u exponent  = uvβ = ${modQ(p.u * v.T2)}`, 16, y, 'left', Plot.COLOR.muted)
      y += 26
      mono(g, `T3 exponent    = K + uv(1/α+β) = ${v.T3}`, 16, y, 'left', Plot.COLOR.muted)
      y += 26
      mono(g, `subtract:        K = ${v.K}  (1/α here is ${invQ(p.alpha)})`, 16, y, 'left', Plot.COLOR.ink)
      y += 40
    }
    if (frame.index >= 3) {
      header('REVOKE · AuthRevoke')
      const bh = 58
      box(g, 16, y, (g.w - 40) / 2, bh, Plot.COLOR.rule)
      box(g, g.w / 2 + 8, y, (g.w - 40) / 2, bh, Plot.COLOR.counter, true)
      serif(g, 'SCListi', 28, y + 20, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600)
      mono(g, `Pu = ${valQ(v.Pu)} present`, 28, y + 42, 'left')
      serif(g, 'ReList (public)', g.w / 2 + 20, y + 20, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600)
      mono(g, `Pu removed · (k,K)`, g.w / 2 + 20, y + 42, 'left', Plot.COLOR.counter)
      y += bh + 22
      serif(g, 'Next Verify stops at gate 1: Pu ∉ SCListi. ReList is never consulted by the printed Verify.', 16, y, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
    }
  },
}

export const figures03: ReadonlyArray<FigureSpec> = [nizkFigure, openingFigure]
