/* Report 04 figures: redraws of the paper's Fig. 2 (off-chain timings,
   12.1 / 17.3 / 0.8 ms stated in text for ASCA, remaining bars read from
   the printed chart) and Fig. 3 (on-chain Fabric timings and TPS, values
   labelled in the paper itself). Direct labels only, no chart chrome. */

import { Plot } from './kernel'
import { claimStrip, mono, serif } from './plate'
import type { FigureSpec } from './types'

const SCHEMES: ReadonlyArray<string> = ['ASCA', 'BBS-ASCA', 'Ref. [11]', 'Ref. [12]']
const GEN = [12.1, 25.0, 36.6, 24.4]
const VER = [17.3, 27.2, 38.6, 34.3]
const REG = [0.8, 0.8, 0.9, 0.9]
const METRICS: ReadonlyArray<Readonly<{ name: string; values: ReadonlyArray<number>; color: string }>> = [
  { name: 'Credential generation', values: GEN, color: Plot.COLOR.system },
  { name: 'Credential verification', values: VER, color: Plot.COLOR.reference },
  { name: 'Regulation (supervision)', values: REG, color: Plot.COLOR.counter },
]

const perfFigure: FigureSpec = {
  id: 'canvas-perf',
  title: 'Off-chain timing comparison (paper Fig. 2)',
  summary:
    'Grouped bars of generation, verification and regulation times for ASCA, BBS-ASCA, Ref 11 and Ref 12. ASCA is 12.1 ms generation and 17.3 ms verification.',
  controls: [],
  frames: [
    { caption: 'Generation: ASCA 12.1 ms against about 25 ms for BBS-ASCA read from the bars. The paper attributes the gap to fewer pairings.', t: 0 },
    { caption: 'Verification: ASCA 17.3 ms, still the cheapest, but the gap over BBS-ASCA is far smaller than 71%.', t: 0.5 },
    { caption: 'Regulation: about 0.8 ms everywhere, because opening is two exponentiations and a table lookup for every scheme.', t: 1 },
  ],
  height: (w) => (w < 560 ? 430 : 380),
  draw: (g, _params, frame) => {
    const metric = METRICS[frame.index] ?? METRICS[0]!
    claimStrip(g, metric.name, 'ms · 5,000-run averages (paper)')
    const base = g.h - 64
    const top = 70
    const maxV = 45
    const plotH = base - top
    const slot = (g.w - 48) / 4
    METRICS.forEach((m, mi) => {
      const active = m === metric
      SCHEMES.forEach((scheme, si) => {
        const value = m.values[si] ?? 0
        const bw = Math.max(10, slot * 0.22)
        const x = 24 + si * slot + mi * (bw + 3) + slot * 0.06
        const bh = (value / maxV) * plotH
        g.ctx.save()
        g.ctx.fillStyle = active ? m.color : Plot.COLOR.muted
        g.ctx.globalAlpha = active ? 1 : 0.38
        g.ctx.fillRect(x, base - bh, bw, bh)
        g.ctx.restore()
        if (active) mono(g, `${value.toFixed(1)}`, x + bw / 2, base - bh - 10, 'center', Plot.COLOR.ink)
        if (mi === 2) serif(g, scheme, 24 + si * slot + slot / 2, base + 18, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600)
      })
    })
    mono(g, '45', 24, top, 'right', Plot.COLOR.muted)
    mono(g, '0', 24, base, 'right', Plot.COLOR.muted)
    serif(g, 'ASCA values are stated in the paper text; other bars are read from Fig. 2.', 16, g.h - 14, 'left', Plot.COLOR.muted, Plot.SIZE.tick)
  },
}

const fabricFigure: FigureSpec = {
  id: 'canvas-fabric',
  title: 'On-chain Fabric test (paper Fig. 3)',
  summary:
    'Hyperledger Fabric results: registration 20.1 ms at 896 TPS, revocation 20.2 ms at 905 TPS, credential verification 22.3 ms at 122 TPS.',
  controls: [],
  frames: [
    { caption: 'Registration and revocation are plain list writes: about 20 ms and about 900 TPS in the paper test.', t: 0 },
    { caption: 'Verification costs the same wall time but throughput falls to 122 TPS: the pairing and proof checks run inside endorsement.', t: 1 },
  ],
  height: (w) => (w < 560 ? 460 : 400),
  draw: (g, _params, frame) => {
    claimStrip(g, 'Fabric 2.5.4 · 500 rounds each', 'paper Fig. 3 values, labelled in print')
    const rows = [
      { name: 'Registration', ms: 20.1, tps: 896 },
      { name: 'Revocation', ms: 20.2, tps: 905 },
      { name: 'Verification', ms: 22.3, tps: 122 },
    ]
    const base = g.h - 70
    const top = 86
    const plotH = base - top
    const panelW = (g.w - 48) / 2
    const panel = (x0: number, title: string, values: ReadonlyArray<number>, maxV: number, unit: string): void => {
      serif(g, title, x0 + panelW / 2, top - 24, 'center', Plot.COLOR.ink, Plot.SIZE.label, 600)
      values.forEach((value, i) => {
        const slot = panelW / 3
        const bw = Math.max(14, slot * 0.44)
        const x = x0 + i * slot + (slot - bw) / 2
        const bh = (value / maxV) * plotH
        const hot = i === 2 && frame.index >= 1
        g.ctx.save()
        g.ctx.fillStyle = hot ? Plot.COLOR.counter : Plot.COLOR.system
        g.ctx.fillRect(x, base - bh, bw, bh)
        g.ctx.restore()
        mono(g, `${value}${unit}`, x + bw / 2, base - bh - 12, 'center', hot ? Plot.COLOR.counter : Plot.COLOR.ink)
        serif(g, ['', '', ''][i] ?? '', x, base, 'center', Plot.COLOR.muted)
      })
    }
    panel(16, 'Running time', rows.map((r) => r.ms), 25, '')
    panel(32 + panelW, 'Throughput (TPS)', rows.map((r) => r.tps), 1000, '')
    rows.forEach((r, i) => {
      const slot = panelW / 3
      serif(g, r.name.replace('Registration', 'Register').replace('Verification', 'Verify'), 16 + i * slot + slot / 2, base + 20, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600)
      serif(g, r.name.replace('Registration', 'Register').replace('Verification', 'Verify'), 32 + panelW + i * slot + slot / 2, base + 20, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600)
    })
  },
}

export const figures04: ReadonlyArray<FigureSpec> = [perfFigure, fabricFigure]
