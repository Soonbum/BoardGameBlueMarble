import { TILE_COUNT } from '../game/board'

/** 보통 칸은 폭 1, 깊이 1.5이고 모서리는 1.5 × 1.5다. 판 한가운데가 원점이다. */
export const DEPTH = 1.5
export const BOARD_HALF = 6
/** 안쪽 가장자리의 집터. 주인 표시와 건물이 이 위에 놓인다. */
export const BAND = 0.44
const EDGE = BOARD_HALF - DEPTH / 2
const PER_SIDE = TILE_COUNT / 4

export type Side = 'left' | 'top' | 'right' | 'bottom'
const SIDES: readonly Side[] = ['left', 'top', 'right', 'bottom']

export interface Spot { x: number; z: number }
export interface TileBox extends Spot { width: number; depth: number; corner: boolean; side: Side }

/** 출발지는 왼쪽 아래이고, 시계 방향으로 돈다. */
export function tileBox(tile: number): TileBox {
  const side = SIDES[Math.floor(tile / PER_SIDE)]
  const k = tile % PER_SIDE
  const corner = k === 0
  const along = corner ? -EDGE : k - PER_SIDE / 2
  const at: Record<Side, Spot> = {
    left: { x: -EDGE, z: -along },
    top: { x: along, z: -EDGE },
    right: { x: EDGE, z: along },
    bottom: { x: -along, z: EDGE },
  }
  const upright = side === 'top' || side === 'bottom'
  return {
    ...at[side], side, corner,
    width: corner || !upright ? DEPTH : 1,
    depth: corner || upright ? DEPTH : 1,
  }
}
export const BOXES: readonly TileBox[] = Array.from({ length: TILE_COUNT }, (_, i) => tileBox(i))

/** 판 가운데를 향하는 방향 */
const INWARD: Record<Side, Spot> = {
  left: { x: 1, z: 0 }, top: { x: 0, z: 1 }, right: { x: -1, z: 0 }, bottom: { x: 0, z: -1 },
}

export interface Band extends Spot { width: number; depth: number }
export function bandBox(tile: number): Band {
  const { x, z, side } = BOXES[tile]
  const inward = INWARD[side]
  const shift = (DEPTH - BAND) / 2
  const upright = inward.x === 0
  return {
    x: x + inward.x * shift, z: z + inward.z * shift,
    width: upright ? 1 : BAND, depth: upright ? BAND : 1,
  }
}

/** 한 칸에 최대 네 명이 서로 겹치지 않게 서는 자리 */
export function pieceSpot(tile: number, player: number): Spot {
  const { x, z, side, corner } = BOXES[tile]
  const col = player % 2 ? 0.25 : -0.25
  const row = player < 2 ? 0.28 : -0.24
  if (corner) return { x: x + col * 1.5, z: z + row * 1.5 }
  // 띠를 비켜 바깥쪽에 선다.
  const inward = INWARD[side]
  return { x: x + col - inward.x * (BAND / 2), z: z + row - inward.z * (BAND / 2) }
}

export const BOUNDS = { minX: -BOARD_HALF, maxX: BOARD_HALF, minZ: -BOARD_HALF, maxZ: BOARD_HALF }
