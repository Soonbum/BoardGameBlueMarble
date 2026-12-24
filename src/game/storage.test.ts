import { expect, it } from 'vitest'
import { buyLand, createGame, rollDice } from './engine'
import { defaultSettings, parseGame, parseSettings } from './storage'

const start = () => createGame(defaultSettings().players.slice(0, 3), 'random')

it('저장한 게임을 그대로 되살린다', () => {
  const game = buyLand(rollDice(start(), [2, 3]))
  expect(parseGame(JSON.parse(JSON.stringify(game)))).toEqual(game)
})
it('망가진 저장본은 버린다', () => {
  const g = start()
  const bad = [
    null, 1, {}, { ...g, turn: 9 }, { ...g, status: [] }, { ...g, phase: 'pay' }, { ...g, deck: g.deck.slice(1) },
    { ...g, lands: g.lands.map((_, i) => (i === 0 ? { owner: 0, building: 0 } : null)) },
    { ...g, status: g.status.map((s) => ({ ...s, debt: 2000 })) }, { ...g, phase: 'buy' },
  ]
  for (const raw of bad) expect(parseGame(raw)).toBeNull()
})
it('설정은 쓸 수 있는 값만 살린다', () => {
  const one = { name: '가', color: '#112233', design: 'tower' }
  const s = parseSettings({ playerCount: 5, deckMode: 'random', players: [one, { ...one, color: 'red' }] })
  expect(s).toMatchObject({ playerCount: 2, deckMode: 'random' })
  expect(s.players).toHaveLength(4)
  expect(s.players[0]).toEqual(one)
  expect(s.players[1].color).toBe('#2f7fe0')
})
