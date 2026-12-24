import { describe, expect, it } from 'vitest'
import { buildingCost, ISLAND, JET, landAt, TERMINAL, TILE_COUNT, tileNamed, TILES, tollOf, type Building } from './board'
import { CARDS } from './cards'
import * as e from './engine'
import type { GameState, Player } from './engine'
import { defaultSettings, parseGame } from './storage'

/** 금액을 따지기 쉽게 인원과 상관없이 300만원으로 시작한다. */
const start = (count = 2): GameState => {
  const g = e.createGame(defaultSettings().players.slice(0, count), 'ordered')
  return { ...g, status: g.status.map((s) => ({ ...s, cash: 3000 })) }
}
/** 상황을 만들기 위해 상태를 바꾼 복사본 */
const setup = (change: (g: GameState) => void, count = 2) => {
  const g = structuredClone(start(count))
  change(g)
  return g
}
const second = (change: (g: GameState) => void = () => {}) => setup((g) => { g.round = 2; change(g) })
/** 건물을 지을 수 있는 땅 하나: 땅값 44만원, 별장 20만원 */
const NY = tileNamed('뉴욕')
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

it('두 명이면 700만원, 더 많으면 350만원으로 시작한다', () => {
  const cash = (n: number) => e.createGame(defaultSettings().players.slice(0, n), 'ordered').status.map((s) => s.cash)
  expect([cash(2), cash(3), cash(4)]).toEqual([[7000, 7000], [3500, 3500, 3500], [3500, 3500, 3500, 3500]])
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
    expect(p(g).cash).toBe(2900)
    g = e.rollDice(e.endTurn(g), [1, 3])
    expect(g.phase).toBe('end')
    expect(p(g, 1).cash).toBe(3000)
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
    expect(p(g)).toMatchObject({ tile: 0, home: true, cash: 3200 })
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
  const mine = (building: Building = 0) => second((g) => { g.lands[NY] = { owner: 0, building } })
  it('차례에 몇 번이든 짓고 판다', () => {
    let g = e.setBuilding(mine(), NY, 4)
    expect(p(g).cash).toBe(2000)
    g = e.setBuilding(g, NY, 0)
    expect(p(g).cash).toBe(2500)
    expect(g.phase).toBe('roll')
  })
  it('별장은 한 채를 더 짓는 값만 낸다', () => {
    expect(e.buildingChange(mine(1), NY, 2)).toBe(200)
    expect(e.buildingChange(mine(2), NY, 1)).toBe(-100)
    expect(e.buildingChange(mine(2), NY, 4)).toBe(800)
  })
  it('휴양지와 남의 땅에는 짓지 못한다', () => {
    const g = second((s) => { s.lands[6] = { owner: 0, building: 0 }; s.lands[NY] = { owner: 1, building: 0 } })
    expect(e.setBuilding(g, 6, 1)).toBe(g)
    expect(e.setBuilding(g, NY, 1)).toBe(g)
  })
  it('이용료는 건물에 따라 오르고 주인에게 간다', () => {
    let g = second((s) => { s.lands[NY] = { owner: 1, building: 3 }; p(s).tile = NY - 3 })
    g = e.rollDice(g, [1, 2])
    expect(g.due).toEqual({ kind: 'toll', amount: 1144, to: 1 })
    g = e.payDue(g)
    expect([p(g).cash, p(g, 1).cash]).toEqual([1856, 4144])
  })
  it('건물이 있으면 땅 이용료를 더하지 않고 건물 이용료만 낸다', () => {
    const paid = ([0, 1, 2, 3, 4] as const).map((building) => {
      const g = second((s) => { s.lands[NY] = { owner: 1, building }; p(s).tile = NY - 3 })
      return e.rollDice(g, [1, 2]).due!.amount
    })
    expect(paid).toEqual([26, 198, 572, 1144, 1848])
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
    const g = e.borrow(start(), 700)
    expect(p(g)).toMatchObject({ cash: 3700, debt: 700 })
    expect(e.borrow(g, 400)).toBe(g)
    expect(e.borrow(g, 50)).toBe(g)
    expect(p(e.repay(g, 700))).toMatchObject({ cash: 3000, debt: 0 })
  })
  const home = (cash: number, debt: number) =>
    e.rollDice(second((g) => { Object.assign(p(g), { cash, debt, tile: 32 }) }), [1, 5])
  it('출발지를 지나면 월급에서 10만원을 자동으로 갚고 도착한 칸을 처리한다', () => {
    const g = home(500, 400)
    expect(p(g)).toMatchObject({ cash: 600, debt: 300, tile: 2 })
    expect(g.phase).toBe('buy')
  })
  it('남은 빚이 적으면 그만큼만 갚고, 현금이 없어도 상환으로 파산하지 않는다', () => {
    expect(p(home(500, 60))).toMatchObject({ cash: 640, debt: 0 })
    expect(p(home(0, 1000))).toMatchObject({ cash: 100, debt: 900, bankrupt: false })
  })
  const toll = (amount: number, change: (g: GameState) => void = () => {}) => second((g) => {
    g.phase = 'pay'
    g.due = { kind: 'toll', amount, to: 1 }
    p(g).cash = 50
    change(g)
  })
  it('이용료는 대출로 낼 수 있으면 파산하지 않고, 대출해도 모자라면 파산한다', () => {
    const near = toll(1050)
    expect(e.goBankrupt(near)).toBe(near)
    expect(p(e.payDue(e.borrow(near, 1000)))).toMatchObject({ cash: 0, debt: 1000 })
    expect(e.goBankrupt(toll(1060))).toMatchObject({ phase: 'over', fallen: [0] })
  })
  it('팔 땅이 있으면 팔아서 낼 수 있다', () => {
    const g = toll(1300, (s) => { s.lands[NY] = { owner: 0, building: 1 } })
    expect(e.goBankrupt(g)).toBe(g)
    expect(p(e.sellLand(g, NY)).cash).toBe(50 + 220 + 100)
  })
  it('열쇠나 기부금은 모자라도 가진 돈만 내고 파산하지 않는다', () => {
    const g = toll(150, (s) => { s.due = { kind: 'fee', amount: 150, to: 'fund' }; p(s).debt = 1000 })
    expect(e.goBankrupt(g)).toBe(g)
    const next = e.payPartly(g)
    expect(next).toMatchObject({ phase: 'end', fund: 50 })
    expect(p(next)).toMatchObject({ cash: 0, bankrupt: false })
  })
  it('돈을 낼 때는 건물을 줄이기만 할 수 있다', () => {
    const g = second((s) => {
      s.phase = 'pay'
      s.due = { kind: 'fee', amount: 50, to: 'bank' }
      s.lands[NY] = { owner: 0, building: 2 }
    })
    expect(e.setBuilding(g, NY, 3)).toBe(g)
    expect(p(e.setBuilding(g, NY, 0)).cash).toBe(3200)
  })
  it('파산하면 남은 재산은 받을 사람에게 가고 땅은 비며, 세 명이면 계속한다', () => {
    const g = e.goBankrupt(setup((s) => {
      s.round = 2
      s.phase = 'pay'
      s.due = { kind: 'toll', amount: 1930, to: 2 }
      Object.assign(p(s), { cash: 50, debt: 1000 })
      s.lands[1] = { owner: 0, building: 0 }
    }, 3))
    expect(p(g, 2).cash).toBe(3080)
    expect(g.lands[1]).toBeNull()
    expect(g).toMatchObject({ phase: 'roll', turn: 1 })
  })
})

describe('특수 칸과 열쇠', () => {
  it('외딴섬에서는 세 번 쉬고, 더블이면 한 번 더 굴려 나온다', () => {
    const stuck = second((g) => { Object.assign(p(g), { tile: ISLAND, island: 3 }) })
    let g = stuck
    for (const left of [2, 1, 0]) {
      g = e.rollDice(g, [1, 2])
      expect(p(g)).toMatchObject({ tile: ISLAND, island: left })
      g = { ...g, phase: 'roll' }
    }
    expect(p(e.rollDice(g, [1, 2])).tile).toBe(12)
    const out = e.rollDice(stuck, [2, 2])
    expect(p(out)).toMatchObject({ tile: ISLAND, island: 0 })
    expect(out.phase).toBe('roll')
    expect(p(e.rollDice(out, [1, 2])).tile).toBe(ISLAND + 3)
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
    expect(g.fund).toBe(150)
    g = e.rollDice({ ...e.endTurn(g), status: g.status.map((s) => ({ ...s, tile: 15 })) }, [1, 2])
    expect(p(g, 1).cash).toBe(3150)
    expect(g.fund).toBe(0)
  })
  it('터미널에 서면 다음 차례에 원하는 곳으로 간다', () => {
    let g = e.rollDice(setup((s) => { p(s).tile = 24 }), [1, 2])
    expect(p(g)).toMatchObject({ tile: TERMINAL, flying: true })
    g = { ...g, phase: 'travel' }
    expect(e.flyTo(g, TERMINAL)).toBe(g)
    const flown = e.flyTo(g, 5)
    expect(p(flown)).toMatchObject({ tile: 5, flying: false, cash: 3200 })
  })
  it('전세기 주인이 따로 있으면 요금을 내고 떠난다', () => {
    const flying = (owner: number, change: (g: GameState) => void = () => {}) => second((s) => {
      s.lands[JET] = { owner, building: 0 }
      Object.assign(p(s), { tile: TERMINAL, flying: true })
      s.phase = 'travel'
      change(s)
    })
    const g = e.flyTo(flying(1), 5)
    expect(g).toMatchObject({ phase: 'pay', due: { kind: 'flight', amount: 200, to: 1, fly: 5 } })
    expect(parseGame(JSON.parse(JSON.stringify(g)))).toEqual(g)
    const paid = e.payDue(g)
    expect(p(paid)).toMatchObject({ tile: 5, flying: false, cash: 3000 - 200 + 200 })
    expect(p(paid, 1).cash).toBe(3200)
    expect(p(e.flyTo(flying(0), 5)).tile).toBe(5)
    // 요금을 마련할 수 없으면 가진 돈만 내고 떠난다.
    const poor = e.flyTo(flying(1, (s) => { Object.assign(p(s), { cash: 30, debt: 1000 }) }), 30)
    expect(p(e.payPartly(poor))).toMatchObject({ tile: 30, cash: 0, bankrupt: false })
  })
  it('특수 땅은 고르면 1회전에도 이용료를 받는다', () => {
    const at = (earlySpecial: boolean, tile: number) => e.rollDice(setup((s) => {
      s.earlySpecial = earlySpecial
      s.lands[tile] = { owner: 1, building: 0 }
      p(s).tile = tile - 3
    }), [1, 2])
    expect(at(true, tileNamed('제주')).due).toMatchObject({ kind: 'toll', amount: 200 })
    expect(at(false, tileNamed('제주')).due).toBeNull()
    expect(at(true, NY).due).toBeNull()
  })
  it('번호 모드는 1번부터 차례로, 랜덤 모드는 섞어서 뽑는다', () => {
    expect(start().deck).toEqual(CARDS.map((_, i) => i))
    const g = e.createGame(start().players, 'random', false, () => 0.3)
    expect(g.deck).not.toEqual(start().deck)
    expect([...g.deck].sort((a, b) => a - b)).toEqual(start().deck)
  })
  it('다 뽑으면 번호 모드는 다시 앞 번호부터 뽑는다', () => {
    const g = e.rollDice(setup((s) => { s.discard = s.deck.reverse(); s.deck = [] }), [1, 2])
    expect(g.card).toBe(0)
  })
  it('숙박권으로 이용료를, 무전기로 외딴섬을 넘긴다', () => {
    let g = e.applyCard(withCard('무료 숙박권'))
    g.due = { kind: 'toll', amount: 2000, to: 1 }
    g.phase = 'pay'
    g = e.useVoucher(g)
    expect(p(g)).toMatchObject({ cash: 3000, held: [] })
    g = e.applyCard(withCard('구조 무전기', (s) => { p(s).island = 2 }))
    expect(p(e.useRadio({ ...g, phase: 'roll' })).island).toBe(0)
  })
  it('안개로 섬에 가면 월급이 없고, 집으로 가면 받는다', () => {
    expect(p(e.applyCard(withCard('짙은 안개')))).toMatchObject({ tile: ISLAND, cash: 3000, laps: 0 })
    expect(p(e.applyCard(withCard('집이 그리워')))).toMatchObject({ tile: 0, cash: 3200, laps: 1 })
  })
  it('뒤로 가도 월급을 받지 않는다', () => {
    expect(p(e.applyCard(withCard('거꾸로 든 지도')))).toMatchObject({ tile: 10, cash: 3000 })
  })
  it('생일은 가진 만큼만 받고, 한턱은 모두에게 나눠 낸다', () => {
    const born = e.applyCard(withCard('여행지에서 맞은 생일', (s) => { p(s, 1).cash = 20 }))
    expect([p(born).cash, p(born, 1).cash]).toEqual([3020, 0])
    const treat = e.payDue(e.applyCard(withCard('통 큰 한턱')))
    expect([p(treat).cash, p(treat, 1).cash]).toEqual([2980, 3020])
  })
})

it('2회전에서 정산하면 자산 순으로 순위를 매긴다', () => {
  const g = e.settle(second((s) => { p(s, 1).cash = 2900; s.lands[NY] = { owner: 1, building: 1 } }))
  expect(g.phase).toBe('over')
  expect(e.netWorth(g, 1)).toBe(2900 + 440 + buildingCost(NY, 1))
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
        const next = e.canDeclare(g) ? e.declareEnd(g) : e.borrow(g, 100)
        if (next !== g) return next
      }
      if (random() < 0.3 && s.debt > 0 && s.cash > 1500) return e.repay(g, Math.min(100, s.debt))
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
      const loan = e.borrow(g, 100)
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
    if (to > g.lands[t]!.building && p(g, g.turn).cash - e.buildingChange(g, t, to) > 400) {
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
    let g = e.createGame(defaultSettings().players.slice(0, 2 + (seed % 3)), seed % 2 ? 'ordered' : 'random', seed % 4 < 2, random)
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
