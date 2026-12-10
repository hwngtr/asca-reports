/* Small drawing helpers shared by the ASCA figures: serif for names, mono
   for numbers, hairline boxes, and the top claim strip the original
   reports use. Nothing here knows about a specific figure. */

import { Plot } from './kernel'
import type { FigureCanvas, FigureParams } from './types'

export const numParam = (params: FigureParams, key: string, fallback: number): number => {
  const value = params[key]
  return typeof value === 'number' ? value : fallback
}

type Align = 'left' | 'center' | 'right'

export const serif = (
  g: FigureCanvas,
  text: string,
  x: number,
  y: number,
  align: Align = 'left',
  color: string = Plot.COLOR.ink,
  size: number = Plot.SIZE.label,
  weight = 400,
): void => {
  Plot.text(g.ctx, text, x, y, {
    size,
    weight,
    color,
    align,
    baseline: 'middle',
    font: Plot.SERIF,
  })
}

export const mono = (
  g: FigureCanvas,
  text: string,
  x: number,
  y: number,
  align: Align = 'left',
  color: string = Plot.COLOR.ink,
  size: number = Plot.SIZE.tick,
): void => {
  Plot.text(g.ctx, text, x, y, {
    size,
    weight: 400,
    color,
    align,
    baseline: 'middle',
    font: Plot.MONO,
  })
}

export const box = (
  g: FigureCanvas,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string = Plot.COLOR.rule,
  dashed = false,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Plot.LINE.hair
  if (dashed) ctx.setLineDash([4, 3])
  ctx.strokeRect(x, y, w, h)
  ctx.restore()
}

export const hline = (
  g: FigureCanvas,
  x0: number,
  x1: number,
  y: number,
  color: string = Plot.COLOR.rule,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Plot.LINE.hair
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()
  ctx.restore()
}

export const arrow = (
  g: FigureCanvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string = Plot.COLOR.ink,
  dashed = false,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Plot.LINE.guide
  if (dashed) ctx.setLineDash([5, 4])
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1, y1)
  ctx.stroke()
  const angle = Math.atan2(y1 - y0, x1 - x0)
  const s = 7
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 - s * Math.cos(angle - 0.42), y1 - s * Math.sin(angle - 0.42))
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 - s * Math.cos(angle + 0.42), y1 - s * Math.sin(angle + 0.42))
  ctx.stroke()
  ctx.restore()
}

/* Tiny canvas math typesetter. Figure strings carry TeX-style ^ and _
   markers (braced ^{...} / _{...} or a bare run such as ^rα, ^10, ^-255);
   this renders them as real raised/lowered runs instead of literal caret
   and brace characters. Superscript/subscript runs draw at 0.72 of the
   base size, the way TeX sets them. */
type MathRun = Readonly<{ text: string; kind: 'base' | 'sup' | 'sub' }>

const GREEK = /[\u0370-\u03FF]/
const ALNUM = /[A-Za-z0-9]/

const parseMathRuns = (text: string): ReadonlyArray<MathRun> => {
  const runs: Array<MathRun> = []
  let base = ''
  const flushBase = (): void => {
    if (base.length > 0) {
      runs.push({ text: base, kind: 'base' })
      base = ''
    }
  }
  let i = 0
  while (i < text.length) {
    const ch = text[i]!
    if (ch !== '^' && ch !== '_') {
      base += ch
      i++
      continue
    }
    const kind = ch === '^' ? 'sup' : 'sub'
    flushBase()
    i++
    if (text[i] === '{') {
      const end = text.indexOf('}', i)
      const stop = end === -1 ? text.length : end
      runs.push({ text: text.slice(i + 1, stop), kind })
      i = end === -1 ? text.length : end + 1
      continue
    }
    let run = ''
    if (text[i] === '-') {
      run += '-'
      i++
    }
    while (i < text.length && ALNUM.test(text[i]!)) {
      run += text[i]!
      i++
    }
    while (i < text.length && GREEK.test(text[i]!)) {
      run += text[i]!
      i++
    }
    if (run.length === 0 && i < text.length) {
      run = text[i]!
      i++
    }
    runs.push({ text: run, kind })
  }
  flushBase()
  return runs
}

export const mathText = (
  g: FigureCanvas,
  text: string,
  x: number,
  y: number,
  align: Align = 'left',
  color: string = Plot.COLOR.ink,
  size: number = Plot.SIZE.tick,
  font: string = Plot.MONO,
  weight = 400,
): void => {
  const ctx = g.ctx
  const runs = parseMathRuns(text)
  const supSize = size * 0.72
  const widths = runs.map((run) => {
    ctx.save()
    ctx.font = `${weight} ${run.kind === 'base' ? size : supSize}px ${font}`
    const width = ctx.measureText(run.text).width
    ctx.restore()
    return width
  })
  const total = widths.reduce((a, b) => a + b, 0)
  let cursor =
    align === 'right' ? x - total : align === 'center' ? x - total / 2 : x
  const baseBaseline = y + size * 0.35
  ctx.save()
  ctx.fillStyle = color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  runs.forEach((run, index) => {
    const runSize = run.kind === 'base' ? size : supSize
    ctx.font = `${weight} ${runSize}px ${font}`
    const baseline =
      run.kind === 'sup'
        ? baseBaseline - size * 0.48
        : run.kind === 'sub'
          ? baseBaseline + size * 0.18
          : baseBaseline
    ctx.fillText(run.text, cursor, baseline)
    cursor += widths[index]!
  })
  ctx.restore()
}

/* Claim at top right, readout under it in mono. Returns the strip height. */
export const claimStrip = (g: FigureCanvas, claim: string, readout: string): number => {
  serif(g, claim, g.w - 14, 16, 'right', Plot.COLOR.ink, Plot.SIZE.claim, 600)
  if (readout) mono(g, readout, g.w - 14, 34, 'right', Plot.COLOR.muted)
  return 48
}

/* One equation row: name left in serif, expression centre, result right in
   mono. Rows are spaced `rowH` apart starting at y0. */
export const eqRow = (
  g: FigureCanvas,
  y: number,
  w: number,
  name: string,
  expr: string,
  result: string,
  resultColor: string = Plot.COLOR.ink,
): void => {
  mathText(g, name, 16, y, 'left', Plot.COLOR.ink, Plot.SIZE.label, Plot.SERIF, 600)
  if (w < 520) {
    /* Narrow plates have no room for a middle column: the expression drops
       to a second muted line under the name instead of colliding with the
       result. Callers space rows 28-30px apart, which fits both lines. */
    mathText(g, result, w - 16, y, 'right', resultColor)
    mathText(g, expr, 16, y + 13, 'left', Plot.COLOR.muted)
    return
  }
  mathText(g, expr, Math.min(w * 0.52, 330), y, 'left', Plot.COLOR.muted)
  mathText(g, result, w - 16, y, 'right', resultColor)
}
