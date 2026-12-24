import { CanvasTexture, SRGBColorSpace } from 'three'
import { FLAGS, TILES, type Flag, type Tile } from '../game/board'
import { won } from '../game/money'
import flagsUrl from '../assets/flags.png'
import { ART_HEIGHT, ART_WIDTH, drawArt } from './art'
import { BAND, BOARD_HALF, bandBox, BOXES, DEPTH, type Side } from './layout'

const FONT = `"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif`
type Ctx = CanvasRenderingContext2D

function canvasTexture(width: number, height: number, draw: (ctx: Ctx) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** 배경색 위에서 읽히는 글자색 */
export function inkOn(color: string): string {
  const n = parseInt(color.slice(1), 16)
  const luma = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
  return luma > 150 ? '#1d2329' : '#ffffff'
}

const labelTexture = (color: string, label: string, size: number, y: number) =>
  canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = inkOn(color)
    ctx.font = `800 ${size}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, 64, y)
  })

/** 위에서 본 말의 색과 플레이어 번호 */
export const pieceFaceTexture = (color: string, label: string) => labelTexture(color, label, 46, 67)

/** 모델을 세우는 받침 윗면. 모델에 가리지 않게 번호를 앞쪽에 적는다. */
export const figureBaseTexture = (color: string, label: string) => labelTexture(color, label, 34, 108)

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}
export const diceTexture = (value: number) =>
  canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = '#fffaf0'
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = value === 1 ? '#e2553d' : '#17324a'
    for (const [x, y] of PIPS[value]) {
      ctx.beginPath()
      ctx.arc(64 + x * 32, 64 + y * 32, value === 1 ? 20 : 12, 0, Math.PI * 2)
      ctx.fill()
    }
  })

// ── 보드 ──────────────────────────────────────────────

const INK = '#17324a'
const PAPER = '#fbf3e0'
const SEA = '#1f6f86'
/** 지역 색 띠의 두께 */
const STRIP = 0.15

/** 칸 그림 기호. 크기 1 안에서 그린다. */
const ICONS: Partial<Record<Tile['kind'], (ctx: Ctx) => void>> = {
  // 비행기
  start: (ctx) => {
    ctx.rotate(Math.PI / 4)
    ctx.beginPath()
    ctx.ellipse(0, 0, 0.075, 0.48, 0, 0, Math.PI * 2)
    ctx.fill()
    for (const [y, span, sweep] of [[-0.1, 0.46, 0.24], [0.3, 0.2, 0.12]]) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(span, y + sweep)
      ctx.lineTo(span, y + sweep + 0.07)
      ctx.lineTo(0, y + 0.16)
      ctx.lineTo(-span, y + sweep + 0.07)
      ctx.lineTo(-span, y + sweep)
      ctx.fill()
    }
  },
  // 야자수와 모래섬
  island: (ctx) => {
    ctx.beginPath()
    ctx.ellipse(0, 0.36, 0.44, 0.13, 0, Math.PI, 0)
    ctx.fill()
    ctx.lineWidth = 0.07
    ctx.beginPath()
    ctx.moveTo(-0.06, 0.3)
    ctx.quadraticCurveTo(-0.02, 0, 0.08, -0.2)
    ctx.stroke()
    for (const a of [-2.7, -2, -1.1, -0.35, 0.3]) {
      ctx.beginPath()
      ctx.moveTo(0.08, -0.2)
      ctx.quadraticCurveTo(0.08 + Math.cos(a) * 0.2, -0.32 + Math.sin(a) * 0.14, 0.08 + Math.cos(a) * 0.36, -0.12 + Math.sin(a) * 0.22)
      ctx.stroke()
    }
  },
  // 동전을 받는 손 대신 겹친 동전
  fund: (ctx) => {
    ctx.lineWidth = 0.055
    for (const [x, y] of [[-0.17, 0.3], [-0.17, 0.16], [-0.17, 0.02], [0.2, 0.3], [0.2, 0.16]]) {
      ctx.beginPath()
      ctx.ellipse(x, y, 0.19, 0.075, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(0.2, 0)
    ctx.bezierCurveTo(-0.08, -0.16, 0.06, -0.42, 0.2, -0.26)
    ctx.bezierCurveTo(0.34, -0.42, 0.48, -0.16, 0.2, 0)
    ctx.fill()
  },
  // 지구를 도는 항로
  terminal: (ctx) => {
    ctx.lineWidth = 0.05
    ctx.beginPath()
    ctx.arc(0, 0, 0.27, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(0, 0, 0.11, 0.27, 0, 0, Math.PI * 2)
    ctx.moveTo(-0.27, 0)
    ctx.lineTo(0.27, 0)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(0, 0, 0.47, 0.17, -0.5, 0.35, Math.PI * 1.85)
    ctx.stroke()
  },
  key: (ctx) => {
    ctx.rotate(-Math.PI / 4)
    ctx.lineWidth = 0.09
    ctx.beginPath()
    ctx.arc(-0.24, 0, 0.16, 0, Math.PI * 2)
    ctx.moveTo(-0.08, 0)
    ctx.lineTo(0.42, 0)
    ctx.moveTo(0.38, 0)
    ctx.lineTo(0.38, 0.16)
    ctx.moveTo(0.22, 0)
    ctx.lineTo(0.22, 0.13)
    ctx.stroke()
  },
  // 새싹
  donation: (ctx) => {
    ctx.lineWidth = 0.06
    ctx.beginPath()
    ctx.moveTo(0, 0.4)
    ctx.quadraticCurveTo(0.02, 0.1, 0, -0.05)
    ctx.stroke()
    for (const s of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(0, 0.05)
      ctx.quadraticCurveTo(s * 0.06, -0.3, s * 0.42, -0.3)
      ctx.quadraticCurveTo(s * 0.36, 0.06, 0, 0.05)
      ctx.fill()
    }
  },
}

function icon(ctx: Ctx, kind: Tile['kind'], x: number, y: number, size: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ICONS[kind]?.(ctx)
  ctx.restore()
}

const TINTS: Partial<Record<Tile['kind'], string>> = {
  start: '#e2553d', island: '#2a8c82', fund: '#d08a1d', terminal: '#3d5ba9', key: '#f7d774', donation: '#cfe3bd', special: '#cfe6ee',
}

/** 띠를 뺀 나머지 자리의 가운데. 글자는 어느 변이든 아래쪽 화면에서 바로 읽힌다. */
function textArea(tile: number) {
  const { x, z, width, depth, side } = BOXES[tile]
  const shift = BAND / 2
  const by: Record<Side, [number, number]> = { left: [-shift, 0], right: [shift, 0], top: [0, -shift], bottom: [0, shift] }
  const [dx, dz] = by[side]
  return { x: x + dx, z: z + dz, width: width - Math.abs(dx) * 2, height: depth - Math.abs(dz) * 2 }
}

let flagSheet: HTMLImageElement | null = null
/** 국기 그림을 한 번만 받는다. 받지 못하면 국기 없이 그린다. */
export const flagsReady = (() => {
  let loading: Promise<void> | undefined
  return () => loading ??= new Promise((done) => {
    const image = new Image()
    image.onload = () => { flagSheet = image; done() }
    image.onerror = () => done()
    image.src = flagsUrl
  })
})()

function drawFlag(ctx: Ctx, flag: Flag, x: number, y: number, width: number) {
  if (!flagSheet) return
  const w = flagSheet.width / FLAGS.length
  const height = (width * flagSheet.height) / w
  const edge = width * 0.05
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x - edge, y - edge, width + edge * 2, height + edge * 2)
  ctx.drawImage(flagSheet, FLAGS.indexOf(flag) * w, 0, w, flagSheet.height, x, y, width, height)
}

function drawTile(ctx: Ctx, unit: number, index: number) {
  const tile = TILES[index]
  const box = BOXES[index]
  const px = (v: number) => (v + BOARD_HALF) * unit
  const [left, top] = [px(box.x - box.width / 2), px(box.z - box.depth / 2)]
  ctx.fillStyle = TINTS[tile.kind] ?? PAPER
  ctx.fillRect(left, top, box.width * unit, box.depth * unit)

  const write = (text: string, x: number, y: number, size: number, max: number, color = INK, weight = 800) => {
    ctx.fillStyle = color
    ctx.font = `${weight} ${size * unit}px ${FONT}`
    // 긴 이름은 눌러 찌그러뜨리지 않고 글자를 줄인다.
    const wide = ctx.measureText(text).width
    if (wide > max * unit) ctx.font = `${weight} ${(size * unit * max * unit) / wide}px ${FONT}`
    ctx.fillText(text, px(x), px(y))
  }

  if (box.corner) {
    icon(ctx, tile.kind, px(box.x), px(box.z - 0.16), 0.95 * unit, '#fffaf0')
    if (tile.name.length > 6) {
      write(tile.name.slice(0, -3), box.x, box.z + 0.4, 0.21, 1.36, '#fffaf0')
      write(tile.name.slice(-3), box.x, box.z + 0.61, 0.21, 1.36, '#fffaf0')
    } else write(tile.name, box.x, box.z + 0.54, 0.24, 1.36, '#fffaf0')
  } else {
    const area = textArea(index)
    if (tile.kind === 'city' || tile.kind === 'special') {
      const band = bandBox(index)
      // 지역 색은 가는 띠로만 칠해, 띠 전체를 덮는 주인 색과 헷갈리지 않게 한다.
      const [x, y, w, h] = [px(band.x - band.width / 2), px(band.z - band.depth / 2), band.width * unit, band.depth * unit]
      const strip = STRIP * unit
      ctx.fillStyle = tile.kind === 'city' ? tile.region : '#5a8fa3'
      if (box.side === 'top') ctx.fillRect(x, y + h - strip, w, strip)
      else if (box.side === 'bottom') ctx.fillRect(x, y, w, strip)
      else ctx.fillRect(box.side === 'left' ? x + w - strip : x, y, strip, h)
      const wide = area.width - 0.06
      const high = (wide * ART_HEIGHT) / ART_WIDTH
      const y0 = area.z - area.height / 2 + 0.03
      drawArt(ctx, tile.name, px(area.x - wide / 2), px(y0), wide * unit)
      if (tile.flag) drawFlag(ctx, tile.flag, px(area.x - wide / 2 + 0.03), px(y0 + 0.03), 0.38 * unit)
      // 그림 아래 남은 자리에 이름과 값을 쓴다.
      const rest = area.z + area.height / 2 - y0 - high
      const { name } = tile
      if (name.length > 6 && wide < 0.98) {
        // 한 줄에 넣으면 읽을 수 없을 만큼 작아지는 이름은 두 줄로 나눈다. 옆 변의 칸은 넓고 낮아서 한 줄에 쓴다.
        const cut = name.includes(' ') ? name.indexOf(' ') + 1 : Math.ceil(name.length / 2)
        write(name.slice(0, cut), area.x, y0 + high + rest * 0.19, 0.16, wide)
        write(name.slice(cut), area.x, y0 + high + rest * 0.5, 0.16, wide)
      } else write(name, area.x, y0 + high + rest * 0.33, 0.22, wide - 0.04)
      write(won(tile.price), area.x, y0 + high + rest * 0.8, 0.15, wide, '#3b5365', 700)
    } else {
      icon(ctx, tile.kind, px(box.x), px(box.z - 0.14), 0.62 * unit, INK)
      write(tile.name, box.x, box.z + 0.34, 0.2, box.width - 0.1)
    }
  }
  ctx.strokeStyle = INK
  ctx.lineWidth = unit * 0.022
  ctx.strokeRect(left, top, box.width * unit, box.depth * unit)
}

/** 가운데 바다와 항로 */
function drawSea(ctx: Ctx, unit: number) {
  const c = BOARD_HALF * unit
  ctx.fillStyle = SEA
  ctx.fillRect(0, 0, c * 2, c * 2)
  ctx.save()
  ctx.translate(c, c)
  // 아래 좌표는 안쪽 절반을 4로 보고 적었다.
  const s = (unit * (BOARD_HALF - DEPTH)) / 4
  ctx.scale(s, s)
  // 해도처럼 중심에서 퍼지는 방위선과 등심선
  ctx.strokeStyle = 'rgb(255 255 255 / 0.13)'
  ctx.lineWidth = 0.018
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * 1.75, Math.sin(a) * 1.75)
    ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6)
    ctx.stroke()
  }
  for (const r of [1.75, 2.55, 3.35]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgb(255 255 255 / 0.1)'
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const reach = i % 2 ? 2.3 : 3.2
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * reach, Math.sin(a) * reach)
    ctx.lineTo(Math.cos(a + 0.35) * 0.9, Math.sin(a + 0.35) * 0.9)
    ctx.lineTo(0, 0)
    ctx.fill()
  }
  // 귀퉁이를 잇는 점선 항로
  ctx.strokeStyle = 'rgb(255 236 190 / 0.6)'
  ctx.lineWidth = 0.035
  ctx.setLineDash([0.14, 0.12])
  for (const [x1, y1, cx, cy, x2, y2] of [
    [-3.7, 0.7, -1.6, -2.8, 3.7, -3.7], [-3.7, -3.7, 1.6, -3, 3.7, 3.7],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.quadraticCurveTo(cx, cy, x2, y2)
    ctx.stroke()
  }
  // 출발지 옆에서 첫 칸 쪽을 가리키는 화살표
  ctx.setLineDash([])
  ctx.fillStyle = '#ffd05a'
  ctx.beginPath()
  for (const [x, y] of [[-3.68, 3.75], [-3.68, 2.35], [-3.9, 2.35], [-3.45, 1.7], [-3, 2.35], [-3.22, 2.35], [-3.22, 3.75]]) ctx.lineTo(x, y)
  ctx.fill()
  ctx.restore()
  ctx.fillStyle = '#ffd05a'
  ctx.font = `800 ${0.34 * s}px ${FONT}`
  ctx.fillText('출발', c - 2.72 * s, c + 3.5 * s)
  ctx.fillStyle = '#fff4d8'
  ctx.font = `700 ${0.74 * s}px 'Gowun Batang', serif`
  ctx.fillText('지구 한 바퀴', c, c + 2.6 * s)
}

export function boardTexture() {
  // 확대했을 때 그림과 글자가 흐려지지 않을 만큼 크게 그린다.
  const size = 3072
  return canvasTexture(size, size, (ctx) => {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const unit = size / (BOARD_HALF * 2)
    drawSea(ctx, unit)
    TILES.forEach((_, i) => drawTile(ctx, unit, i))
  })
}
