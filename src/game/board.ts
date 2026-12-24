import { MAN } from './money'

/** 이 파일의 목록에는 만원으로 적고, 밖으로는 천원 단위로 내보낸다. */
export type Building = 0 | 1 | 2 | 3 | 4
export const BUILDINGS: readonly Building[] = [0, 1, 2, 3, 4]
export const BUILDING_NAMES = ['땅만', '별장 1개', '별장 2개', '빌딩', '호텔'] as const

/** 국기의 나라 코드. src/assets/flags.png에 이 순서로 가로로 놓여 있다. */
export const FLAGS = [
  'eg', 'tr', 'gr', 'it', 'kr', 'es', 'pt', 'br', 'ar', 'ca', 'ch', 'de',
  'dk', 'se', 'fr', 'gb', 'ph', 'us', 'sg', 'cn', 'tw', 'jp', 'au',
] as const
export type Flag = (typeof FLAGS)[number]

export interface CityTile { kind: 'city'; name: string; flag: Flag; price: number; region: string; villa: number }
/** 건물을 지을 수 없고 이용료가 정해진 특수 땅 */
export interface SpecialTile { kind: 'special'; name: string; flag: Flag | null; price: number; toll: number }
export interface PlainTile { kind: 'start' | 'island' | 'fund' | 'terminal' | 'key' | 'donation'; name: string }
export type Tile = CityTile | SpecialTile | PlainTile
export type LandTile = CityTile | SpecialTile

const REGION_COLORS = ['#3f9c8a', '#7fae4c', '#c98a3a', '#b4604f', '#5d7fb8', '#8a6bb0', '#c0668c', '#4f97b5']
/** 별장 하나 값은 변마다 다르다. 빌딩은 3배, 호텔은 5배다. */
const VILLA = [5, 10, 15, 20]

const city = (name: string, flag: Flag, price: number, region: number): CityTile => ({
  kind: 'city', name, flag, price: price * MAN, region: REGION_COLORS[region], villa: VILLA[region >> 1] * MAN,
})
const special = (name: string, flag: Flag | null, price: number, toll: number): SpecialTile => ({
  kind: 'special', name, flag, price: price * MAN, toll: toll * MAN,
})
const key: PlainTile = { kind: 'key', name: '행운 열쇠' }

export const TILES: readonly Tile[] = [
  { kind: 'start', name: '출발 공항' },
  city('카이로', 'eg', 6, 0), city('이스탄불', 'tr', 8, 0), key, city('아테네', 'gr', 10, 0),
  city('로마', 'it', 12, 1), special('제주', 'kr', 25, 20), city('마드리드', 'es', 14, 1), city('리스본', 'pt', 16, 1),
  { kind: 'island', name: '외딴섬' },
  city('상파울루', 'br', 18, 2), city('부에노스아이레스', 'ar', 20, 2), key, city('오타와', 'ca', 22, 2),
  city('베른', 'ch', 23, 3), city('베를린', 'de', 24, 3), { kind: 'donation', name: '환경 기부금' }, city('코펜하겐', 'dk', 26, 3),
  { kind: 'fund', name: '나눔 기금' },
  city('스톡홀름', 'se', 28, 4), city('파리', 'fr', 30, 4), key, city('런던', 'gb', 31, 4),
  city('마닐라', 'ph', 32, 5), special('하와이', 'us', 40, 30), city('싱가포르', 'sg', 34, 5), city('베이징', 'cn', 36, 5),
  { kind: 'terminal', name: '전세기 터미널' },
  city('타이베이', 'tw', 38, 6), city('도쿄', 'jp', 40, 6), key, city('시드니', 'au', 42, 6),
  city('뉴욕', 'us', 44, 7), special('전세기', null, 35, 25), special('부산', 'kr', 45, 40), special('서울', 'kr', 80, 120),
]
export const TILE_COUNT = TILES.length
export const ISLAND = 9
export const FUND = 18
export const TERMINAL = 27

/** 이름으로 칸 번호를 찾는다. */
export function tileNamed(name: string): number {
  const tile = TILES.findIndex((t) => t.name === name)
  if (tile < 0) throw new Error(`없는 칸: ${name}`)
  return tile
}

/** 이 땅의 주인은 전세기 터미널에서 떠나는 사람에게 요금을 받는다. */
export const JET = tileNamed('전세기')

export const landAt = (tile: number): LandTile | null => {
  const t = TILES[tile]
  return t.kind === 'city' || t.kind === 'special' ? t : null
}

/** 건물 값. 땅값은 넣지 않는다. */
export const buildingCost = (tile: number, b: Building): number => {
  const t = TILES[tile]
  return t.kind === 'city' ? t.villa * [0, 1, 2, 3, 5][b] : 0
}

/** 땅값에 대한 이용료의 비율: 땅만, 별장 1개, 별장 2개, 빌딩, 호텔 */
const TOLL_RATE = [0.06, 0.45, 1.3, 2.6, 4.2]
export const tollOf = (tile: number, b: Building): number => {
  const t = TILES[tile]
  if (t.kind === 'special') return t.toll
  return t.kind === 'city' ? Math.max(1, Math.round(t.price * TOLL_RATE[b])) : 0
}
