import { expect, it } from 'vitest'
import { TILES } from '../game/board'
import { hasArt } from './art'

it('살 수 있는 땅에는 모두 그림이 있다', () => {
  const lands = TILES.filter((t) => t.kind === 'city' || t.kind === 'sight').map((t) => t.name)
  expect(lands.filter((name) => !hasArt(name))).toEqual([])
})
