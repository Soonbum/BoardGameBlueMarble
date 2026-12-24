import { expect, it } from 'vitest'
import { FLAGS, TILES } from '../game/board'
import { hasArt } from './art'

it('살 수 있는 땅에는 모두 그림이 있다', () => {
  const lands = TILES.filter((t) => t.kind === 'city' || t.kind === 'special').map((t) => t.name)
  expect(lands.filter((name) => !hasArt(name))).toEqual([])
})
it('국기 목록에는 보드에서 쓰는 나라만 겹치지 않게 있다', () => {
  const used = TILES.flatMap((t) => ('flag' in t && t.flag ? [t.flag] : []))
  expect([...FLAGS].sort()).toEqual([...new Set(used)].sort())
})
