/** 돈의 단위는 모두 만원이다. */
export type Building = 0 | 1 | 2 | 3 | 4
export const BUILDINGS: readonly Building[] = [0, 1, 2, 3, 4]
export const BUILDING_NAMES = ['땅만', '별장 1개', '별장 2개', '빌딩', '호텔'] as const

/** 국기의 나라 코드. src/assets/flags.png에 이 순서로 가로로 놓여 있다. */
export const FLAGS = [
  'np', 'vn', 'id', 'lk', 'jp', 'uz', 'ge', 'ke', 'ma', 'za', 'pl', 'hu', 'cz',
  'pt', 'es', 'gb-sct', 'gb', 'no', 'nl', 'it', 'au', 'mx', 'ca', 'us', 'kr',
] as const
export type Flag = (typeof FLAGS)[number]

export interface CityTile { kind: 'city'; name: string; flag: Flag; price: number; region: string; villa: number }
/** 건물을 지을 수 없고 이용료가 정해진 명소 */
export interface SightTile { kind: 'sight'; name: string; flag: Flag; price: number; toll: number }
export interface PlainTile { kind: 'start' | 'island' | 'fund' | 'terminal' | 'key' | 'donation'; name: string }
export type Tile = CityTile | SightTile | PlainTile
export type LandTile = CityTile | SightTile

const REGION_COLORS = ['#3f9c8a', '#7fae4c', '#c98a3a', '#b4604f', '#5d7fb8', '#8a6bb0', '#c0668c', '#4f97b5']
/** 별장 하나 값은 변마다 다르다. 빌딩은 3배, 호텔은 5배다. */
const VILLA = [5, 10, 15, 20]

const city = (name: string, flag: Flag, price: number, region: number): CityTile => ({
  kind: 'city', name, flag, price, region: REGION_COLORS[region], villa: VILLA[region >> 1],
})
const sight = (name: string, flag: Flag, price: number, toll: number): SightTile => ({ kind: 'sight', name, flag, price, toll })
const key: PlainTile = { kind: 'key', name: '행운 열쇠' }

export const TILES: readonly Tile[] = [
  { kind: 'start', name: '출발 공항' },
  city('카트만두', 'np', 6, 0), city('하노이', 'vn', 8, 0), key, city('자카르타', 'id', 10, 0),
  city('콜롬보', 'lk', 12, 1), sight('해저 열차', 'jp', 25, 20), city('타슈켄트', 'uz', 14, 1), city('트빌리시', 'ge', 16, 1),
  { kind: 'island', name: '외딴섬' },
  city('나이로비', 'ke', 18, 2), city('마라케시', 'ma', 20, 2), key, city('케이프타운', 'za', 22, 2),
  city('바르샤바', 'pl', 23, 3), city('부다페스트', 'hu', 24, 3), { kind: 'donation', name: '환경 기부금' }, city('프라하', 'cz', 26, 3),
  { kind: 'fund', name: '나눔 기금' },
  city('리스본', 'pt', 28, 4), city('바르셀로나', 'es', 30, 4), key, city('에든버러', 'gb-sct', 31, 4),
  city('런던', 'gb', 32, 5), sight('오로라 관측소', 'no', 40, 30), city('암스테르담', 'nl', 34, 5), city('로마', 'it', 36, 5),
  { kind: 'terminal', name: '전세기 터미널' },
  city('시드니', 'au', 38, 6), city('멕시코시티', 'mx', 40, 6), key, city('밴쿠버', 'ca', 42, 6),
  city('뉴욕', 'us', 44, 7), key, city('부산', 'kr', 48, 7), city('서울', 'kr', 55, 7),
]
export const TILE_COUNT = TILES.length
export const ISLAND = 9
export const FUND = 18
export const TERMINAL = 27

export const landAt = (tile: number): LandTile | null => {
  const t = TILES[tile]
  return t.kind === 'city' || t.kind === 'sight' ? t : null
}

/** 건물 값. 땅값은 넣지 않는다. */
export const buildingCost = (tile: number, b: Building): number => {
  const t = TILES[tile]
  return t.kind === 'city' ? t.villa * [0, 1, 2, 3, 5][b] : 0
}

const TOLL_RATE = [0.1, 0.4, 1.1, 2, 3.5]
export const tollOf = (tile: number, b: Building): number => {
  const t = TILES[tile]
  if (t.kind === 'sight') return t.toll
  return t.kind === 'city' ? Math.max(1, Math.round(t.price * TOLL_RATE[b])) : 0
}
