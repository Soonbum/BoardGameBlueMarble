import type { Motion } from './engine'
import { loadSound } from './storage'

export interface Hit { kind: 'dice' | 'step'; /** 움직임이 시작된 뒤 몇 ms */ at: number; volume: number }

/** 주사위가 바닥에 닿는 때. three/Dice.tsx의 튀는 움직임과 같다. */
const BOUNCES = [0.2, 0.6, 1]
/** 이보다 촘촘하면 따로 들리지 않으므로 도착하는 소리만 낸다. */
const MIN_STEP_MS = 40

/** 움직임에 맞춰 낼 소리. diceMs는 주사위를 기다리는 시간, stepMs는 한 칸 가는 시간이다. */
export function hitsOf({ dice, path }: Motion, diceMs: number, stepMs: number): Hit[] {
  const hits: Hit[] = []
  if (dice) {
    // 움직임 줄이기를 켜면 화면은 바로 바뀌지만 소리는 알아들을 만큼 벌린다.
    const roll = Math.max(diceMs * 0.85, 200)
    BOUNCES.forEach((t, i) => {
      const volume = [1, 0.6, 0.35][i]
      hits.push({ kind: 'dice', at: roll * t, volume }, { kind: 'dice', at: roll * t + 28 + i * 9, volume: volume * 0.8 })
    })
  }
  const start = dice ? diceMs : 0
  path.forEach((_, i) => {
    const last = i === path.length - 1
    if (last || stepMs >= MIN_STEP_MS) hits.push({ kind: 'step', at: start + (i + 1) * stepMs, volume: last ? 1 : 0.6 })
  })
  return hits
}

function noise(ctx: BaseAudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}

/** 짧게 울리고 사라지는 음량 */
function fade(ctx: BaseAudioContext, out: AudioNode, at: number, volume: number, seconds: number) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(volume, at)
  gain.gain.exponentialRampToValueAtTime(0.001, at + seconds)
  gain.connect(out)
  return gain
}

/** 파일 없이 소리를 만들어 out으로 예약한다. start는 움직임이 시작되는 시각(초)이다. */
export function schedule(ctx: BaseAudioContext, out: AudioNode, hits: Hit[], start: number) {
  const rough = noise(ctx)
  const tap = (at: number, volume: number, band: number, seconds: number) => {
    const source = ctx.createBufferSource()
    source.buffer = rough
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = band
    filter.Q.value = 1.2
    source.connect(filter).connect(fade(ctx, out, at, volume, seconds))
    source.start(at)
    source.stop(at + seconds)
  }
  const body = (at: number, volume: number, from: number, to: number, seconds: number) => {
    const tone = ctx.createOscillator()
    tone.type = 'triangle'
    tone.frequency.setValueAtTime(from, at)
    tone.frequency.exponentialRampToValueAtTime(to, at + seconds)
    tone.connect(fade(ctx, out, at, volume, seconds))
    tone.start(at)
    tone.stop(at + seconds)
  }
  hits.forEach(({ kind, at, volume }, i) => {
    const when = start + at / 1000
    if (kind === 'dice') {
      // 딱딱한 주사위가 판에 부딪히는 소리
      tap(when, volume * 0.9, 2400 + (i % 3) * 500, 0.05)
      body(when, volume * 0.35, 760 + (i % 3) * 90, 380, 0.05)
    } else {
      // 나무 말을 내려놓는 소리
      body(when, volume * 0.6, i % 2 ? 460 : 520, 210, 0.09)
      tap(when, volume * 0.3, 1100, 0.03)
    }
  })
}

let context: AudioContext | null = null
let playing: GainNode | null = null
let enabled = loadSound()

/** 예약해 둔 소리까지 멈춘다. */
export function stopSound() {
  playing?.disconnect()
  playing = null
}

export function setSound(on: boolean) {
  enabled = on
  if (!on) stopSound()
}

/** 브라우저가 소리를 막지 않게, 누르거나 만진 순간에 불러야 한다. */
export function playMotion(motion: Motion, diceMs: number, stepMs: number) {
  if (!enabled) return
  try {
    context ??= new AudioContext()
    // 다른 앱을 쓰다 돌아오면 멈춰 있을 수 있다.
    if (context.state !== 'running') void context.resume().catch(() => {})
    stopSound()
    playing = context.createGain()
    playing.gain.value = 1.4
    playing.connect(context.destination)
    schedule(context, playing, hitsOf(motion, diceMs, stepMs), context.currentTime)
  } catch {
    // 소리를 낼 수 없는 기기에서도 게임은 계속한다.
  }
}
