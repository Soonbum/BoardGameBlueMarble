import { ISLAND, landAt, TILE_COUNT, TILES } from './board'
import { CARDS } from './cards'
import {
  ISLAND_TURNS, MAX_LOAN, PLAYER_COUNTS, type DeckMode, type Due, type GameState, type Player, type PlayerConfig,
} from './engine'

// 같은 주소(github.io)를 쓰는 다른 게임과 섞이지 않게 이름을 붙인다.
const SETTINGS_KEY = 'worldlap:settings:v1'
// v3: 40칸 보드. 돈은 천원 단위다. 칸과 돈의 단위가 다른 이전 저장본과는 섞이면 안 된다.
const GAME_KEY = 'worldlap:game:v3'
const SOUND_KEY = 'worldlap:sound:v1'

export interface Settings {
  playerCount: number
  deckMode: DeckMode
  earlySpecial: boolean
  /** 항상 4명분을 보관해 인원을 줄였다 늘려도 이름과 색이 남는다. */
  players: PlayerConfig[]
}

const DEFAULT_COLORS = ['#d9402f', '#2f7fe0', '#f2b61f', '#8b4fc4']

export const defaultSettings = (): Settings => ({
  playerCount: 2,
  deckMode: 'ordered',
  earlySpecial: true,
  players: DEFAULT_COLORS.map((color, i) => ({ name: `플레이어 ${i + 1}`, color, design: 'pawn' })),
})

type Json = Record<string, unknown>
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v)
const isInt = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max
const isBool = (v: unknown): v is boolean => typeof v === 'boolean'
const isColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)
const isConfig = (v: unknown): v is PlayerConfig =>
  isObject(v) && typeof v.name === 'string' && isColor(v.color) && typeof v.design === 'string'
const isCount = (v: unknown): v is number => PLAYER_COUNTS.some((n) => n === v)
const isDeckMode = (v: unknown): v is DeckMode => v === 'ordered' || v === 'random'
const isTile = (v: unknown) => isInt(v, 0, TILE_COUNT - 1)
const isCards = (v: unknown): v is number[] => Array.isArray(v) && v.every((c) => isInt(c, 0, CARDS.length - 1))

export function parseSettings(raw: unknown): Settings {
  const base = defaultSettings()
  if (!isObject(raw)) return base
  const players = Array.isArray(raw.players) ? raw.players : []
  return {
    playerCount: isCount(raw.playerCount) ? raw.playerCount : base.playerCount,
    deckMode: isDeckMode(raw.deckMode) ? raw.deckMode : base.deckMode,
    earlySpecial: isBool(raw.earlySpecial) ? raw.earlySpecial : base.earlySpecial,
    players: base.players.map((p, i) => (isConfig(players[i]) ? players[i] : p)),
  }
}

const isPlayer = (v: unknown): v is Player =>
  isObject(v) && isInt(v.cash, 0) && isInt(v.debt, 0, MAX_LOAN) && isTile(v.tile) && isInt(v.laps, 0) &&
  isInt(v.island, 0, ISLAND_TURNS) && (v.island === 0 || v.tile === ISLAND) &&
  isBool(v.flying) && isBool(v.invited) && isBool(v.home) && isBool(v.bankrupt) && isCards(v.held)

const isDue = (v: unknown, last: number): v is Due =>
  isObject(v) && ['toll', 'fee', 'ride'].includes(v.kind as string) && isInt(v.amount, 1) &&
  (v.kind === 'ride' ? isTile(v.fly) && isTile(v.via) : v.fly === undefined && v.via === undefined) &&
  (isInt(v.to, 0, last) || ['bank', 'fund'].includes(v.to as string))

/** 저장본이 망가졌거나 형식이 다르면 null */
export function parseGame(raw: unknown): GameState | null {
  if (!isObject(raw)) return null
  const { players, status, lands, phase, dice, motion, fallen, deck, discard } = raw
  if (!Array.isArray(players) || !isCount(players.length) || !players.every(isConfig)) return null
  const last = players.length - 1
  if (!Array.isArray(status) || status.length !== players.length || !status.every(isPlayer)) return null
  if (!isInt(raw.turn, 0, last) || (status[raw.turn].bankrupt && phase !== 'over')) return null
  if (!Array.isArray(lands) || lands.length !== TILE_COUNT) return null
  if (!lands.every((l, i) => l === null || (
    isObject(l) && landAt(i) !== null && isInt(l.owner, 0, last) && !status[l.owner].bankrupt &&
    isInt(l.building, 0, TILES[i].kind === 'city' ? 4 : 0)
  ))) return null
  if (raw.round !== 1 && raw.round !== 2) return null
  if (!['roll', 'travel', 'buy', 'card', 'pay', 'end', 'build', 'over'].includes(phase as string)) return null
  if (phase === 'pay' ? !isDue(raw.due, last) : raw.due !== null) return null
  if (phase === 'card' ? !isInt(raw.card, 0, CARDS.length - 1) : raw.card !== null) return null
  if (phase === 'buy' && (!landAt(status[raw.turn].tile) || lands[status[raw.turn].tile])) return null
  if (!isBool(raw.declared) || !isBool(raw.bonus) || !isInt(raw.doubles, 0, 3) || !isInt(raw.fund, 0)) return null
  if (!Array.isArray(dice) || dice.length !== 2 || !dice.every((d) => isInt(d, 1, 6))) return null
  if (!isDeckMode(raw.deckMode) || !isBool(raw.earlySpecial) || !isCards(deck) || !isCards(discard)) return null
  // 열쇠는 어디에 있든 한 장씩만 있어야 한다.
  const cards = [...deck, ...discard, ...status.flatMap((p) => p.held), ...(raw.card === null ? [] : [raw.card])]
  if (cards.length !== CARDS.length || new Set(cards).size !== CARDS.length) return null
  if (!isObject(motion) || !isInt(motion.id, 0) || !isInt(motion.player, 0, last) || !isBool(motion.dice) ||
    !Array.isArray(motion.path) || !motion.path.every(isTile)) return null
  if (!Array.isArray(fallen) || !fallen.every((i) => isInt(i, 0, last)) ||
    fallen.length !== status.filter((p) => p.bankrupt).length) return null
  if (typeof raw.notice !== 'string') return null
  return raw as unknown as GameState
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 사생활 보호 모드 등에서 저장이 막혀도 게임은 계속한다.
  }
}

export const loadSettings = () => parseSettings(read(SETTINGS_KEY))
export const saveSettings = (settings: Settings) => write(SETTINGS_KEY, settings)
export const loadGame = () => parseGame(read(GAME_KEY))
export const saveGame = (game: GameState) => write(GAME_KEY, game)
/** 끈 적이 없으면 소리를 낸다. */
export const loadSound = () => read(SOUND_KEY) !== false
export const saveSound = (on: boolean) => write(SOUND_KEY, on)
