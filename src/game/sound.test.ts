import { expect, it } from 'vitest'
import { hitsOf } from './sound'

const motion = (dice: boolean, steps: number) => ({ id: 1, player: 0, dice, path: Array.from({ length: steps }, (_, i) => i + 1) })
const steps = (dice: boolean, count: number, ms: number) =>
  hitsOf(motion(dice, count), 1100, ms).filter((h) => h.kind === 'step').map((h) => h.at)

it('주사위가 멈춘 뒤 칸마다 한 번씩 말 소리가 난다', () => {
  expect(steps(true, 3, 240)).toEqual([1340, 1580, 1820])
  const dice = hitsOf(motion(true, 3), 1100, 240).filter((h) => h.kind === 'dice')
  expect(Math.max(...dice.map((h) => h.at))).toBeLessThan(1100)
})
it('카드로 움직이면 말 소리만, 제자리면 주사위 소리만 난다', () => {
  expect(hitsOf(motion(false, 2), 1100, 240).map((h) => h.kind)).toEqual(['step', 'step'])
  expect(hitsOf(motion(true, 0), 1100, 240).every((h) => h.kind === 'dice')).toBe(true)
})
it('아주 빠르게 움직이면 도착하는 소리만 낸다', () => {
  expect(steps(false, 12, 1)).toEqual([12])
})
