import { expect, it } from 'vitest'
import { won } from './money'

it('천원 단위까지 읽기 쉽게 쓴다', () => {
  expect([0, 4, 10, 26, 1200, 12005].map(won)).toEqual(['0원', '4천원', '1만원', '2만 6천원', '120만원', '1,200만 5천원'])
})
