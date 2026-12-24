import { describe, expect, it } from 'vitest'
import { buildingCost, ISLAND, landAt, TERMINAL, TILE_COUNT, TILES, tollOf, type Building } from './board'
import { CARDS } from './cards'
import * as e from './engine'
import type { GameState, Player } from './engine'
import { defaultSettings, parseGame } from './storage'

/** 금액을 따지기 쉽게 인원과 상관없이 300만원으로 시작한다. */
const start = (count = 2): GameState => {
  const g = e.createGame(defaultSettings().players.slice(0, count), 'ordered')
  return { ...g, status: g.status.map((s) => ({ ...s, cash: 300 })) }
}
/** 상황을 만들기 위해 상태를 바꾼 복사본 */
const setup = (change: (g: GameState) => void, count = 2) => {
  const g = structuredClone(start(count))
  change(g)
  return g
}
const second = (change: (g: GameState) => void = () => {}) => setup((g) => { g.round = 2; change(g) })
const p = (g: GameState, i = 0): Player => g.status[i]
const withCard = (title: string, change: (g: GameState) => void = () => {}) => setup((g) => {
  g.card = CARDS.findIndex((c) => c.title === title)
  g.phase = 'card'
  p(g).tile = 12
  change(g)
})

it('보드는 네 모서리에 특수 칸이 있는 36칸이다', () => {
  expect(TILE_COUNT).toBe(36)
  expect([0, 9, 18, 27].map((i) => TILES[i].kind)).toEqual(['start', 'island', 'fund', 'terminal'])
})

it('두 명이면 600만원, 더 많으면 300만원으로 시작한다', () => {
  const cash = (n: number) => e.createGame(defaultSettings().players.slice(0, n), 'ordered').status.map((s) => s.cash)
  expect([cash(2), cash(3), cash(4)]).toEqual([[600, 600], [300, 300, 300], [300, 300, 300, 300]])
})

it('빈 땅은 그 칸에 섰을 때만 살 수 있다', () => {
  for (const phase of ['roll', 'travel', 'card', 'pay', 'end', 'build'] as const) {
    const g = setup((s) => { s.phase = phase; p(s).tile = 4 })
    expect(e.buyLand(g)).toBe(g)
  }
  // 지나간 칸은 사지지 않고, 선 칸만 산다.
  const g = e.buyLand(e.rollDice(start(), [1, 3]))
  expect(g.lands.flatMap((l, i) => (l ? [i] : []))).toEqual([4])
  // 사지 않고 넘기면 기회가 끝난다.
  const skipped = e.skipLand(e.rollDice(start(), [1, 3]))
  expect(e.buyLand(skipped)).toBe(skipped)
})

describe('1회전', () => {
  it('빈 땅을 사고, 남의 땅에서는 이용료를 내지 않는다', () => {
    let g = e.buyLand(e.rollDice(start(), [1, 3]))
    expect(g.lands[4]).toEqual({ owner: 0, building: 0 })
    expect(p(g).cash).toBe(290)
    g = e.rollDice(e.endTurn(g), [1, 3])
    expect(g.phase).toBe('end')
    expect(p(g, 1).cash).toBe(300)
  })
  it('건물은 지을 수 없다', () => {
    const g = e.buyLand(e.rollDice(start(), [1, 3]))
    expect(e.setBuilding(g, 4, 1)).toBe(g)
  })
  it('열쇠로 옮겨 간 땅에서도 이용료가 없다', () => {
    const g = e.applyCard(withCard('바다가 부른다', (s) => { s.lands[34] = { owner: 1, building: 0 } }))
    expect(p(g).tile).toBe(34)
    expect(g.phase).toBe('end')
  })
  it('종료를 선언하면 공항에서 멈추고, 모두 들어오면 건물 구매로 넘어간다', () => {
    let g = e.declareEnd(setup((s) => { p(s).tile = 32; p(s, 1).tile = 34 }))
    g = e.rollDice(g, [5, 5])
    expect(p(g)).toMatchObject({ tile: 0, home: true, cash: 320 })
    expect(g.phase).toBe('end') // 더블이어도 더 굴리지 않는다
    g = e.endTurn(e.rollDice(e.endTurn(g), [1, 2]))
    expect(g).toMatchObject({ round: 2, phase: 'build', turn: 0 })
    g = e.finishBuilding(g)
    expect(g).toMatchObject({ phase: 'build', turn: 1 })
    expect(e.finishBuilding(g)).toMatchObject({ phase: 'roll', turn: 0 })
  })
  it('먼저 들어온 사람은 건너뛴다', () => {
    let g = e.declareEnd(setup((s) => { p(s).tile = 0; p(s).laps = 1 }))
    expect(g.turn).toBe(1)
    g = e.endTurn(e.skipLand(e.rollDice(g, [1, 3])))
    expect(g.turn).toBe(1)
  })
  it('아직 출발하지 않은 사람은 들어온 것이 아니다', () => {
    expect(p(e.declareEnd(start())).home).toBe(false)
  })
})

describe('2회전 건물', () => {
  const mine = (building: Building = 0) => second((g) => { g.lands[35] = { owner: 0, building } })
  it('차례에 몇 번이든 짓고 판다', () => {
    let g = e.setBuilding(mine(), 35, 4)
    expect(p(g).cash).toBe(200)
    g = e.setBuilding(g, 35, 0)
    expect(p(g).cash).toBe(250)
    expect(g.phase).toBe('roll')
  })
  it('별장은 한 채를 더 짓는 값만 낸다', () => {
    expect(e.buildingChange(mine(1), 35, 2)).toBe(20)
    expect(e.buildingChange(mine(2), 35, 1)).toBe(-10)
    expect(e.buildingChange(mine(2), 35, 4)).toBe(80)
  })
  it('휴양지와 남의 땅에는 짓지 못한다', () => {
    const g = second((s) => { s.lands[6] = { owner: 0, building: 0 }; s.lands[35] = { owner: 1, building: 0 } })
    expect(e.setBuilding(g, 6, 1)).toBe(g)
    expect(e.setBuilding(g, 35, 1)).toBe(g)
  })
  it('이용료는 건물에 따라 오르고 주인에게 간다', () => {
    let g = second((s) => { s.lands[35] = { owner: 1, building: 3 }; p(s).tile = 32 })
    g = e.rollDice(g, [1, 2])
    expect(g.due).toEqual({ kind: 'toll', amount: 110, to: 1 })
    g = e.payDue(g)
    expect([p(g).cash, p(g, 1).cash]).toEqual([190, 410])
  })
  it('건물이 있으면 땅 이용료를 더하지 않고 건물 이용료만 낸다', () => {
    const paid = ([0, 1, 2, 3, 4] as const).map((building) => {
      const g = second((s) => { s.lands[35] = { owner: 1, building }; p(s).tile = 32 })
      return e.rollDice(g, [1, 2]).due!.amount
    })
    expect(paid).toEqual([6, 22, 61, 110, 193])
  })
  it('비싼 건물일수록 이용료가 높다', () => {
    TILES.forEach((t, i) => {
      if (t.kind !== 'city') return
      const tolls = ([0, 1, 2, 3, 4] as const).map((b) => tollOf(i, b))
      expect(tolls).toEqual([...new Set(tolls)].sort((a, b) => a - b))
    })
  })
})

describe('대출과 파산', () => {
  it('100만원까지 10만원 단위로 빌린다', () => {
    const g = e.borrow(start(), 70)
    expect(p(g)).toMatchObject({ cash: 370, debt: 70 })
    expect(e.borrow(g, 40)).toBe(g)
    expect(e.borrow(g, 5)).toBe(g)
    expect(p(e.repay(g, 70))).toMatchObject({ cash: 300, debt: 0 })
  })
  const home = (cash: number, debt: number) =>
    e.rollDice(second((g) => { Object.assign(p(g), { cash, debt, tile: 32 }) }), [1, 5])
  it('출발지를 지나면 월급에서 10만원을 자동으로 갚고 도착한 칸을 처리한다', () => {
    const g = home(50, 40)
    expect(p(g)).toMatchObject({ cash: 60, debt: 30, tile: 2 })
    expect(g.phase).toBe('buy')
  })
  it('남은 빚이 적으면 그만큼만 갚고, 현금이 없어도 상환으로 파산하지 않는다', () => {
    expect(p(home(50, 6))).toMatchObject({ cash: 64, debt: 0 })
    expect(p(home(0, 100))).toMatchObject({ cash: 10, debt: 90, bankrupt: false })
  })
  const toll = (amount: number, change: (g: GameState) => void = () => {}) => second((g) => {
    g.phase = 'pay'
    g.due = { kind: 'toll', amount, to: 1 }
    p(g).cash = 5
    change(g)
  })
  it('이용료는 대출로 낼 수 있으면 파산하지 않고, 대출해도 모자라면 파산한다', () => {
    const near = toll(105)
    expect(e.goBankrupt(near)).toBe(near)
    expect(p(e.payDue(e.borrow(near, 100)))).toMatchObject({ cash: 0, debt: 100 })
    expect(e.goBankrupt(toll(106))).toMatchObject({ phase: 'over', fallen: [0] })
  })
  it('팔 땅이 있으면 팔아서 낼 수 있다', () => {
    const g = toll(130, (s) => { s.lands[35] = { owner: 0, building: 1 } })
    expect(e.goBankrupt(g)).toBe(g)
    expect(p(e.sellLand(g, 35)).cash).toBe(5 + 27 + 10)
  })
  it('열쇠나 기부금은 모자라도 가진 돈만 내고 파산하지 않는다', () => {
    const g = toll(15, (s) => { s.due = { kind: 'fee', amount: 15, to: 'fund' }; p(s).debt = 100 })
    expect(e.goBankrupt(g)).toBe(g)
    const next = e.payPartly(g)
    expect(next).toMatchObject({ phase: 'end', fund: 5 })
    expect(p(next)).toMatchObject({ cash: 0, bankrupt: false })
  })
  it('돈을 낼 때는 건물을 줄이기만 할 수 있다', () => {
    const g = second((s) => {
      s.phase = 'pay'
      s.due = { kind: 'fee', amount: 5, to: 'bank' }
      s.lands[35] = { owner: 0, building: 2 }
    })
    expect(e.setBuilding(g, 35, 3)).toBe(g)
    expect(p(e.setBuilding(g, 35, 0)).cash).toBe(320)
  })
  it('파산하면 남은 재산은 받을 사람에게 가고 땅은 비며, 세 명이면 계속한다', () => {
    const g = e.goBankrupt(setup((s) => {
      s.round = 2
      s.phase = 'pay'
      s.due = { kind: 'toll', amount: 193, to: 2 }
      Object.assign(p(s), { cash: 5, debt: 100 })
      s.lands[1] = { owner: 0, building: 0 }
    }, 3))
    expect(p(g, 2).cash).toBe(308)
    expect(g.lands[1]).toBeNull()
    expect(g).toMatchObject({ phase: 'roll', turn: 1 })
  })
})

describe('특수 칸과 열쇠', () => {
  it('외딴섬에서는 세 번 쉬고, 더블이면 바로 나온다', () => {
    const stuck = second((g) => { Object.assign(p(g), { tile: ISLAND, island: 3 }) })
    let g = stuck
    for (const left of [2, 1, 0]) {
      g = e.rollDice(g, [1, 2])
      expect(p(g)).toMatchObject({ tile: ISLAND, island: left })
      g = { ...g, phase: 'roll' }
    }
    expect(p(e.rollDice(g, [1, 2])).tile).toBe(12)
    const out = e.rollDice(stuck, [2, 2])
    expect(p(out)).toMatchObject({ tile: 13, island: 0 })
    expect(out.bonus).toBe(false)
  })
  it('더블이면 한 번 더, 세 번째는 외딴섬', () => {
    let g = e.skipLand(e.rollDice(start(), [1, 1]))
    expect(g.phase).toBe('roll')
    g = e.skipLand(e.rollDice(g, [1, 1]))
    g = e.rollDice(g, [1, 1])
    expect(p(g)).toMatchObject({ tile: ISLAND, island: 3 })
    expect(g.phase).toBe('end')
  })
  it('기부금은 기금에 모이고 기금 칸에서 받는다', () => {
    let g = e.payDue(e.rollDice(setup((s) => { p(s).tile = 13 }), [1, 2]))
    expect(g.fund).toBe(15)
    g = e.rollDice({ ...e.endTurn(g), status: g.status.map((s) => ({ ...s, tile: 15 })) }, [1, 2])
    expect(p(g, 1).cash).toBe(315)
    expect(g.fund).toBe(0)
  })
  it('터미널에 서면 다음 차례에 원하는 곳으로 간다', () => {
    let g = e.rollDice(setup((s) => { p(s).tile = 24 }), [1, 2])
    expect(p(g)).toMatchObject({ tile: TERMINAL, flying: true })
    g = { ...g, phase: 'travel' }
    expect(e.flyTo(g, TERMINAL)).toBe(g)
    const flown = e.flyTo(g, 5)
    expect(p(flown)).toMatchObject({ tile: 5, flying: false, cash: 320 })
  })
  it('번호 모드는 1번부터 차례로, 랜덤 모드는 섞어서 뽑는다', () => {
    expect(start().deck).toEqual(CARDS.map((_, i) => i))
    const g = e.createGame(start().players, 'random', () => 0.3)
    expect(g.deck).not.toEqual(start().deck)
    expect([...g.deck].sort((a, b) => a - b)).toEqual(start().deck)
  })
  it('다 뽑으면 번호 모드는 다시 앞 번호부터 뽑는다', () => {
    const g = e.rollDice(setup((s) => { s.discard = s.deck.reverse(); s.deck = [] }), [1, 2])
    expect(g.card).toBe(0)
  })
  it('숙박권으로 이용료를, 무전기로 외딴섬을 넘긴다', () => {
    let g = e.applyCard(withCard('무료 숙박권'))
    g.due = { kind: 'toll', amount: 200, to: 1 }
    g.phase = 'pay'
    g = e.useVoucher(g)
    expect(p(g)).toMatchObject({ cash: 300, held: [] })
    g = e.applyCard(withCard('구조 무전기', (s) => { p(s).island = 2 }))
    expect(p(e.useRadio({ ...g, phase: 'roll' })).island).toBe(0)
  })
  it('안개로 섬에 가면 월급이 없고, 집으로 가면 받는다', () => {
    expect(p(e.applyCard(withCard('짙은 안개')))).toMatchObject({ tile: ISLAND, cash: 300, laps: 0 })
    expect(p(e.applyCard(withCard('집이 그리워')))).toMatchObject({ tile: 0, cash: 320, laps: 1 })
  })
  it('뒤로 가도 월급을 받지 않는다', () => {
    expect(p(e.applyCard(withCard('거꾸로 든 지도')))).toMatchObject({ tile: 10, cash: 300 })
  })
  it('생일은 가진 만큼만 받고, 한턱은 모두에게 나눠 낸다', () => {
    const born = e.applyCard(withCard('여행지에서 맞은 생일', (s) => { p(s, 1).cash = 2 }))
    expect([p(born).cash, p(born, 1).cash]).toEqual([302, 0])
    const treat = e.payDue(e.applyCard(withCard('통 큰 한턱')))
    expect([p(treat).cash, p(treat, 1).cash]).toEqual([298, 302])
  })
})

it('2회전에서 정산하면 자산 순으로 순위를 매긴다', () => {
  const g = e.settle(second((s) => { p(s, 1).cash = 290; s.lands[35] = { owner: 1, building: 1 } }))
  expect(g.phase).toBe('over')
  expect(e.netWorth(g, 1)).toBe(290 + 55 + buildingCost(35, 1))
  expect(e.ranking(g)).toEqual([1, 0])
})

/** 되풀이할 수 있는 난수 */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 2 ** 32
}

function bot(g: GameState, random: () => number): GameState {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]
  const s = p(g, g.turn)
  switch (g.phase) {
    case 'roll': {
      if (random() < 0.05) {
        const next = e.canDeclare(g) ? e.declareEnd(g) : e.borrow(g, 10)
        if (next !== g) return next
      }
      if (random() < 0.3 && s.debt > 0 && s.cash > 150) return e.repay(g, Math.min(10, s.debt))
      if (random() < 0.5) {
        const next = improve(g, random)
        if (next !== g) return next
      }
      const radio = e.useRadio(g)
      return radio !== g ? radio : e.rollDice(g, [pick([1, 2, 3, 4, 5, 6]), pick([1, 2, 3, 4, 5, 6])])
    }
    case 'travel': return e.flyTo(g, Math.floor(random() * TILE_COUNT))
    case 'buy': return random() < 0.9 && s.cash >= landAt(s.tile)!.price ? e.buyLand(g) : e.skipLand(g)
    case 'card': return e.applyCard(g)
    case 'pay': {
      for (const action of [e.useVoucher, e.payDue, e.payPartly, e.goBankrupt]) if (action(g) !== g) return action(g)
      const loan = e.borrow(g, 10)
      return loan !== g ? loan : e.sellLand(g, pick(e.landsOf(g, g.turn)))
    }
    case 'end': return e.endTurn(g)
    case 'build': {
      const next = improve(g, random)
      return next !== g && random() < 0.9 ? next : e.finishBuilding(g)
    }
    case 'over': return g
  }
}
function improve(g: GameState, random: () => number): GameState {
  for (const t of e.landsOf(g, g.turn)) {
    const to = (1 + Math.floor(random() * 4)) as Building
    if (to > g.lands[t]!.building && p(g, g.turn).cash - e.buildingChange(g, t, to) > 40) {
      const next = e.setBuilding(g, t, to)
      if (next !== g) return next
    }
  }
  return g
}

it('아무렇게나 둬도 막히지 않고 끝나며, 언제 저장해도 되살릴 수 있다', () => {
  const turns: number[] = []
  for (let seed = 1; seed <= 90; seed++) {
    const random = seeded(seed)
    let g = e.createGame(defaultSettings().players.slice(0, 2 + (seed % 3)), seed % 2 ? 'ordered' : 'random', random)
    let steps = 0
    let count = 0
    while (g.phase !== 'over' && steps++ < 20000) {
      const next = bot(g, random)
      if (next === g && g.phase !== 'travel') throw new Error(`막힘: ${seed} ${JSON.stringify(g)}`)
      if (next.phase === 'roll' && g.phase === 'end') count++
      g = next
      if (steps % 7 === 0 && !parseGame(JSON.parse(JSON.stringify(g)))) throw new Error(`저장 불가: ${JSON.stringify(g)}`)
      for (const s of g.status) if (s.cash < 0 || s.debt < 0 || s.debt > e.MAX_LOAN) throw new Error('돈 오류')
    }
    expect(g.phase).toBe('over')
    turns.push(count)
  }
  turns.sort((a, b) => a - b)
  // 너무 싱겁거나 끝없이 이어지지 않아야 한다.
  expect(turns[45]).toBeGreaterThan(30)
  expect(turns[45]).toBeLessThan(400)
})
