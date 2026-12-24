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

export interface CityTile { kind: 'city'; name: string; flag: Flag; price: number; region: string; villa: number; tolls: number[] }
/** 건물을 지을 수 없고 이용료가 정해진 특수 땅 */
export interface SpecialTile { kind: 'special'; name: string; flag: Flag | null; price: number; toll: number }
export interface PlainTile { kind: 'start' | 'island' | 'fund' | 'terminal' | 'key' | 'donation'; name: string }
export type Tile = CityTile | SpecialTile | PlainTile
export type LandTile = CityTile | SpecialTile

const REGION_COLORS = ['#3f9c8a', '#7fae4c', '#c98a3a', '#b4604f', '#5d7fb8', '#8a6bb0', '#c0668c', '#4f97b5']
/** 별장 하나 값은 변마다 다르다. 빌딩은 3배, 호텔은 5배다. */
const VILLA = [5, 10, 15, 20]

/** tolls: 땅만, 별장 1개, 별장 2개, 빌딩, 호텔 */
const city = (name: string, flag: Flag, price: number, region: number, tolls: number[]): CityTile => ({
  kind: 'city', name, flag, price: price * MAN, region: REGION_COLORS[region], villa: VILLA[region >> 1] * MAN,
  tolls: tolls.map((toll) => Math.round(toll * MAN)),
})
const special = (name: string, flag: Flag | null, price: number, toll: number): SpecialTile => ({
  kind: 'special', name, flag, price: price * MAN, toll: toll * MAN,
})
const key: PlainTile = { kind: 'key', name: '황금열쇠' }

export const TILES: readonly Tile[] = [
  { kind: 'start', name: '출발지' },
  city('타이베이', 'tw', 5, 0, [0.2, 1, 3, 9, 25]),
  key,
  city('베이징', 'cn', 8, 0, [0.4, 2, 6, 18, 45]),
  city('마닐라', 'ph', 8, 0, [0.4, 2, 6, 18, 45]),
  special('제주도', 'kr', 20, 30),
  city('싱가포르', 'sg', 10, 1, [0.6, 3, 9, 27, 55]),
  key,
  city('카이로', 'eg', 10, 1, [0.6, 3, 9, 27, 55]),
  city('이스탄불', 'tr', 12, 1, [0.8, 4, 10, 30, 60]),
  { kind: 'island', name: '무인도' },
  city('아테네', 'gr', 14, 2, [1, 5, 15, 45, 75]),
  key,
  city('코펜하겐', 'dk', 16, 2, [1.2, 6, 18, 50, 90]),
  city('스톡홀름', 'se', 16, 2, [1.2, 6, 18, 50, 90]),
  special('콩코드여객기', null, 20, 30),
  city('베른', 'ch', 18, 3, [1.4, 7, 20, 55, 95]),
  key,
  city('베를린', 'de', 18, 3, [1.4, 7, 20, 55, 95]),
  city('오타와', 'ca', 20, 3, [1.6, 8, 22, 60, 100]),
  { kind: 'fund', name: '사회복지기금접수처' },
  city('부에노스아이레스', 'ar', 22, 4, [1.8, 9, 25, 70, 105]),
  key,
  city('상파울루', 'br', 24, 4, [2, 10, 30, 75, 110]),
  city('시드니', 'au', 24, 4, [2, 10, 30, 75, 110]),
  special('부산', 'kr', 50, 60),
  city('하와이', 'us', 26, 5, [2.2, 11, 33, 80, 115]),
  city('리스본', 'pt', 26, 5, [2.2, 11, 33, 80, 115]),
  special('퀸 엘리자베스호', null, 30, 25),
  city('마드리드', 'es', 28, 5, [2.4, 12, 36, 85, 120]),
  { kind: 'terminal', name: '우주여행' },
  city('도쿄', 'jp', 30, 6, [2.6, 13, 39, 90, 127]),
  special('콜롬비아호', null, 45, 40),
  city('파리', 'fr', 32, 6, [2.8, 15, 45, 100, 140]),
  city('로마', 'it', 32, 6, [2.8, 15, 45, 100, 140]),
  key,
  city('런던', 'gb', 35, 7, [3.5, 17, 50, 110, 150]),
  city('뉴욕', 'us', 35, 7, [3.5, 17, 50, 110, 150]),
  { kind: 'donation', name: '사회복지기금' },
  special('서울', 'kr', 100, 200),
]
export const TILE_COUNT = TILES.length
export const ISLAND = 10
export const FUND = 20
export const TERMINAL = 30

/** 이름으로 칸 번호를 찾는다. */
export function tileNamed(name: string): number {
  const tile = TILES.findIndex((t) => t.name === name)
  if (tile < 0) throw new Error(`없는 칸: ${name}`)
  return tile
}

/** 이 땅의 주인은 우주여행 칸에서 떠나는 사람에게 요금을 받는다. */
export const SHUTTLE = tileNamed('콜롬비아호')

export const landAt = (tile: number): LandTile | null => {
  const t = TILES[tile]
  return t.kind === 'city' || t.kind === 'special' ? t : null
}

/** 건물 값. 땅값은 넣지 않는다. */
export const buildingCost = (tile: number, b: Building): number => {
  const t = TILES[tile]
  return t.kind === 'city' ? t.villa * [0, 1, 2, 3, 5][b] : 0
}

export const tollOf = (tile: number, b: Building): number => {
  const t = TILES[tile]
  return t.kind === 'special' ? t.toll : t.kind === 'city' ? t.tolls[b] : 0
}
