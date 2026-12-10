/* Report 02 figures: the dual-chain architecture of Fig. 1, and the live
   ASCA credential simulator built on the toy group in asca-math.ts. */

import { Plot } from './kernel'
import { arrow, box, claimStrip, eqRow, hline, mathText, mono, numParam, serif } from './plate'
import { computeAsca, invQ, modQ, valQ, type AscaParams } from './asca-math'
import type { FigureCanvas, FigureSpec } from './types'

const paramsFrom = (
  params: Readonly<Record<string, number | string>>,
  prefix: string,
): AscaParams => ({
  u: Math.round(numParam(params, prefix + 'u', 3)),
  v: Math.round(numParam(params, prefix + 'v', 5)),
  gamma: Math.round(numParam(params, prefix + 'gamma', 4)),
  k: Math.round(numParam(params, prefix + 'k', 6)),
  msk: Math.round(numParam(params, prefix + 'msk', 7)),
  alpha: Math.round(numParam(params, prefix + 'alpha', 3)),
  beta: Math.round(numParam(params, prefix + 'beta', 2)),
})

const simControls = (prefix: string): FigureSpec['controls'] => [
  { kind: 'Slider', id: prefix + 'u', label: 'u · exchange secret', min: 1, max: 10, step: 1, value: 3, unit: '' },
  { kind: 'Slider', id: prefix + 'v', label: 'v · exchange secret', min: 1, max: 10, step: 1, value: 5, unit: '' },
  { kind: 'Slider', id: prefix + 'gamma', label: 'γ · exchange secret', min: 1, max: 10, step: 1, value: 4, unit: '' },
  { kind: 'Slider', id: prefix + 'k', label: 'k · token secret', min: 1, max: 10, step: 1, value: 6, unit: '' },
  { kind: 'Slider', id: prefix + 'msk', label: 'msk · user secret', min: 1, max: 10, step: 1, value: 7, unit: '' },
  { kind: 'Slider', id: prefix + 'alpha', label: 'α · randomiser', min: 1, max: 10, step: 1, value: 3, unit: '' },
  { kind: 'Slider', id: prefix + 'beta', label: 'β · randomiser', min: 1, max: 10, step: 1, value: 2, unit: '' },
]

type Seg = Readonly<{ x0: number; y0: number; x1: number; y1: number; stage: number }>

const architectureFigure: FigureSpec = {
  id: 'canvas-architecture',
  title: 'ASCA dual-chain architecture',
  summary:
    'Architecture diagram: user applies to the regional equity exchange, token is stored in the TEE, user invokes the contract, contract verifies against the business chain, exchange regulates and revokes.',
  controls: [],
  frames: [
    { caption: '1.1-1.2 Apply: the user sends (Pu, info) to the exchange and Pu is written to the on-chain allow-list.', t: 0 },
    { caption: '1.3-1.4 Authorise: the exchange returns authToken and stores a copy with info inside the TEE.', t: 0.2 },
    { caption: '2 Invoke: the user presents a fresh CALL credential to the business contract. No identity travels with it.', t: 0.4 },
    { caption: '3.1-3.2 Verify: the contract checks the credential against on-chain parameters, then returns the result.', t: 0.6 },
    { caption: '4 Regulate: the exchange reads CALL from the contract log and opens it with the group secret key.', t: 0.8 },
    { caption: '5 Revoke: the exchange removes Pu from the allow-list, so the next Verify stops at its first gate.', t: 1 },
  ],
  height: (w) => (w < 560 ? 540 : 460),
  draw: (g, _params, frame) => {
    const w = g.w
    /* Anchored geometry: every arrow endpoint is derived from the box or
       chain block it must touch, so shafts land on edges at any width.
       Chain block centres sit on a regular grid over the exchange and
       contract centres; the contract is centred exactly under block 4,
       which is what 3.1 points at. */
    const exchCx = w * 0.42
    const spacing = w * 0.11
    const contractCx = exchCx + spacing * 3
    const userCx = w * 0.54
    const chainY = 40
    const chainBottom = chainY + 22
    const centers = [0, 1, 2, 3, 4, 5].map((i) => exchCx + (i - 1) * spacing)
    const tee = { x: 14, y: 150, w: w < 560 ? Math.max(48, w * 0.15) : Math.max(56, w * 0.18), h: 52 }
    const exchW = w < 560 ? w * 0.3 : w * 0.26
    const exch = { x: exchCx - exchW / 2, y: 150, w: exchW, h: 52 }
    const contract = { x: contractCx - w * 0.12, y: 150, w: w * 0.24, h: 52 }
    const user = { x: userCx - w * 0.1, y: g.h - 110, w: w * 0.2, h: 52 }
    const top = exch.y
    const bot = exch.y + exch.h
    const labelBox = (
      b: { x: number; y: number; w: number; h: number },
      lines: ReadonlyArray<string>,
      size: number = Plot.SIZE.label,
    ): void => {
      box(g, b.x, b.y, b.w, b.h, Plot.COLOR.ink)
      lines.forEach((line, i) => {
        serif(g, line, b.x + b.w / 2, b.y + b.h / 2 + (i - (lines.length - 1) / 2) * 18, 'center', Plot.COLOR.ink, size, 600)
      })
    }
    /* Chain blocks across the top, centred on the anchor grid above. */
    serif(g, 'Local business chain', w / 2, 24, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600)
    const bw = Math.max(24, Math.min(64, spacing - 12))
    centers.forEach((c) => {
      box(g, c - bw / 2, chainY, bw, 22, Plot.COLOR.ink)
      box(g, c - 7, chainY + 7, 14, 8, Plot.COLOR.muted)
    })
    labelBox(tee, ['TEE'])
    labelBox(exch, ['Regional equity', 'exchange'], w < 560 ? Plot.SIZE.tick : Plot.SIZE.label)
    labelBox(contract, ['Business', 'contract'])
    labelBox(user, ['User'])
    /* Flow 2 (invoke) and 3.2 (result return) run as a parallel pair
       between the user top edge and the contract bottom edge. */
    const invoke = { x0: userCx + user.w * 0.3, y0: user.y, x1: contractCx - contract.w * 0.32, y1: bot }
    const result = { x0: contractCx + contract.w * 0.32, y0: bot, x1: userCx + user.w * 0.48, y1: user.y }
    const segs: ReadonlyArray<Seg> = [
      { x0: userCx - user.w * 0.15, y0: user.y, x1: exchCx - exch.w * 0.18, y1: bot, stage: 0 },
      { x0: centers[1]!, y0: top, x1: centers[1]!, y1: chainBottom, stage: 0 },
      { x0: exchCx + exch.w * 0.17, y0: bot, x1: userCx + user.w * 0.17, y1: user.y, stage: 1 },
      { x0: exch.x, y0: top + 26, x1: tee.x + tee.w, y1: tee.y + 26, stage: 1 },
      { x0: invoke.x0, y0: invoke.y0, x1: invoke.x1, y1: invoke.y1, stage: 2 },
      { x0: contractCx, y0: top, x1: centers[4]!, y1: chainBottom, stage: 3 },
      { x0: result.x0, y0: result.y0, x1: result.x1, y1: result.y1, stage: 3 },
      { x0: centers[2]!, y0: top, x1: centers[2]!, y1: chainBottom, stage: 4 },
      { x0: centers[0]!, y0: top, x1: centers[0]!, y1: chainBottom, stage: 5 },
    ]
    /* Short numeric badges only (paper Fig. 1 numbering). The storyboard
       caption names each flow; long labels collide with the arrows. */
    const midY = (bot + user.y) / 2
    const flowLabels: ReadonlyArray<Readonly<{ text: string; x: number; y: number; stage: number; align: 'left' | 'right' | 'center' }>> = [
      { text: '1.1', x: (userCx - user.w * 0.15 + (exchCx - exch.w * 0.18)) / 2 - 10, y: midY, stage: 0, align: 'right' },
      { text: '1.2', x: centers[1]! - 8, y: 100, stage: 0, align: 'right' },
      { text: '1.3', x: (exchCx + exch.w * 0.17 + (userCx + user.w * 0.17)) / 2 + 10, y: midY, stage: 1, align: 'left' },
      { text: '1.4', x: (tee.x + tee.w + exch.x) / 2, y: tee.y + 14, stage: 1, align: 'center' },
      { text: '2', x: (invoke.x0 + invoke.x1) / 2 - 14, y: (invoke.y0 + invoke.y1) / 2 - 16, stage: 2, align: 'center' },
      { text: '3.1', x: contractCx - 8, y: 106, stage: 3, align: 'right' },
      { text: '3.2', x: (result.x0 + result.x1) / 2 + 16, y: (result.y0 + result.y1) / 2 + 14, stage: 3, align: 'left' },
      { text: '4', x: centers[2]! + 8, y: 106, stage: 4, align: 'left' },
      { text: '5', x: centers[0]! - 8, y: 122, stage: 5, align: 'right' },
    ]
    segs.forEach((s) => {
      if (frame.index >= s.stage) arrow(g, s.x0, s.y0, s.x1, s.y1, Plot.COLOR.ink)
    })
    flowLabels.forEach((l) => {
      if (frame.index >= l.stage) mono(g, l.text, l.x, l.y, l.align, Plot.COLOR.muted)
    })
    /* Dark-only ambient pulse travelling along the current flow. */
    const amb = frame.ambient ?? 0
    if (amb > 0) {
      const seg = segs.filter((s) => s.stage === frame.index).pop()
      if (seg) {
        const t = (amb * 0.45) % 1
        const px = seg.x0 + (seg.x1 - seg.x0) * t
        const py = seg.y0 + (seg.y1 - seg.y0) * t
        g.ctx.save()
        g.ctx.fillStyle = Plot.COLOR.system
        g.ctx.beginPath()
        g.ctx.arc(px, py, 4, 0, Math.PI * 2)
        g.ctx.fill()
        g.ctx.restore()
      }
    }
  },
}

const simulatorFigure: FigureSpec = {
  id: 'canvas-asca-simulator',
  title: 'ASCA toy credential simulator',
  summary:
    'Live toy ASCA credential: keys U V W Y, user code Pu, token K, randomised T1 T2 T3 and R1 R2, with the pairing exponents, all mod 11.',
  controls: simControls('sim-'),
  frames: [
    { caption: 'System keys: the exchange publishes (U, V, W, Y) and keeps (u, v, γ) in the TEE. Eq. (3.1)-(3.4).', t: 0 },
    { caption: 'Authorisation: Pu = P1^msk, then K = Pu^{1/(k+γ)}. The pair (k, K) becomes the user authToken. Eq. (3.5)-(3.6).', t: 0.25 },
    { caption: 'Randomisation: fresh α and β hide K inside T3 = K·W^{1/α+β}. Eq. (3.7)-(3.9).', t: 0.5 },
    { caption: 'Pairing inputs: R1 = K^α and R2 = R1^{-k}·Pu^α. Their pairing exponents already agree, as Report 03 proves.', t: 0.75 },
    { caption: 'CALL = (Pu, R1, R2, T1, T2, T3, π). Notice Pu travels in the clear: that is the linkability question of Report 04.', t: 1 },
  ],
  height: (w) => (w < 560 ? 940 : 790),
  draw: (g: FigureCanvas, params, frame) => {
    const p = paramsFrom(params, 'sim-')
    const v = computeAsca(p)
    claimStrip(g, 'Toy ASCA simulator', 'q = 11 · toy group')
    let y = 76
    const header = (text: string): void => {
      mono(g, text, 16, y, 'left', Plot.COLOR.muted)
      y += 8
      hline(g, 16, g.w - 16, y + 4)
      y += 20
    }
    const row = (name: string, expr: string, exp: number, g2 = false): void => {
      const result = g2 ? `exp ${modQ(exp)}` : `g^${exp} = ${valQ(exp)}`
      eqRow(g, y, g.w, name, expr, result)
      y += 30
    }
    header('SYSTEM KEYS · G1 UNLESS G2')
    row('U', `P1^u`, v.U)
    row('V', `P1^v`, v.V)
    row('W', `P1^{u·v}`, v.W)
    row('Y', `P2^γ`, v.Y, true)
    if (frame.index >= 1) {
      y += 8
      header('AUTHORISATION · AUTH (= k, K)')
      row('Pu', `P1^msk`, v.Pu)
      const denom = modQ(p.k + p.gamma)
      mono(g, `k+γ = ${denom} mod 11`, 16, y, 'left', Plot.COLOR.muted)
      y += 30
      if (!v.valid) {
        mathText(g, 'K = Pu^{1/(k+γ)} is undefined here: k+γ = 0 mod 11.', 16, y + 6, 'left', Plot.COLOR.counter, Plot.SIZE.label, Plot.SERIF, 600)
        mathText(g, 'Move k or γ. In BLS12-381 this toy-only collision has probability ~2^-255.', 16, y + 32, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.SERIF)
        return
      }
      row('K', `Pu^{1/${denom}}`, v.K)
      serif(g, `1/(k+γ) = ${invQ(p.k + p.gamma)} mod 11, so K exponent = msk·${invQ(p.k + p.gamma)}.`, 16, y + 2, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
      y += 30
    }
    if (frame.index >= 2) {
      y += 8
      header('RANDOMISED CREDENTIAL · USER')
      row('T1', `U^{1/α}, 1/α=${invQ(p.alpha)}`, v.T1)
      row('T2', `V^β`, v.T2)
      row('T3', `K·W^{1/α+β}`, v.T3)
    }
    if (frame.index >= 3) {
      y += 8
      header('PAIRING INPUTS')
      row('R1', `K^α`, v.R1)
      row('R2', `R1^{-k}·Pu^α`, v.R2)
      mono(g, `μ = k/α = ${v.mu} mod 11 (Report 03)`, 16, y, 'left', Plot.COLOR.muted)
      y += 30
      mono(g, `e(R1,Y) exp ${v.pairLeft}  =  e(R2,P2) exp ${v.pairRight}`, 16, y, 'left', Plot.COLOR.reference)
      y += 34
    }
    if (frame.index >= 4) {
      box(g, 16, y, g.w - 32, 66, Plot.COLOR.system)
      serif(g, 'CALL = (Pu, R1, R2, T1, T2, T3, π)', 28, y + 22, 'left', Plot.COLOR.ink, Plot.SIZE.label, 600)
      serif(g, `${valQ(v.Pu)}, ${valQ(v.R1)}, ${valQ(v.R2)}, ${valQ(v.T1)}, ${valQ(v.T2)}, ${valQ(v.T3)} — π is Report 03`, 28, y + 46, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
      serif(g, 'Pu: identity hidden, calls linkable.', 16, y + 92, 'left', Plot.COLOR.counter, Plot.SIZE.tick, 600)
    }
  },
}

export const figures02: ReadonlyArray<FigureSpec> = [architectureFigure, simulatorFigure]
export { paramsFrom, simControls }
