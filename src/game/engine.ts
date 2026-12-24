import {
  buildingCost, FUND, ISLAND, SHUTTLE, landAt, TERMINAL, TILE_COUNT, TILES, tollOf, type Building,
} from './board'
import { CARDS, PRIZES } from './cards'
import { MAN, won } from './money'

export const PLAYER_COUNTS = [2, 3, 4] as const
export const MAX_PLAYERS = 4
/** 둘이 하면 땅을 더 많이 사게 되므로 넉넉히 시작한다. */
export const startCash = (players: number) => (players === 2 ? 700 : 350) * MAN
export const SALARY = 20 * MAN
export const MAX_LOAN = 100 * MAN
/** 대출은 이 단위로 빌리고, 한 바퀴마다 이만큼 자동으로 갚는다. */
export const LOAN_UNIT = 10 * MAN
export const DONATION = 15 * MAN
/** 특수 무전기를 다른 플레이어에게 팔 때 받는 돈 */
export const RADIO_PRICE = 20 * MAN
/** 남이 가진 콜롬비아호로 우주여행을 떠날 때 내는 돈 */
export const FLIGHT_FEE = 20 * MAN
export const ISLAND_TURNS = 3

export type DeckMode = 'ordered' | 'random'
export type Dice = [number, number]
export type Phase = 'roll' | 'travel' | 'buy' | 'card' | 'pay' | 'end' | 'build' | 'over'

export interface PlayerConfig { name: string; color: string; design: string }
export interface Player {
  cash: number
  debt: number
  tile: number
  laps: number
  /** 무인도에서 더 쉬어야 하는 차례 수 */
  island: number
  /** 다음 차례에 우주여행을 떠난다. */
  flying: boolean
  /** 초대권으로 와서 요금 없이 떠난다. */
  invited: boolean
  /** 1회전 종료 선언 뒤 출발지에 들어왔다. */
  home: boolean
  bankrupt: boolean
  /** 가지고 있는 열쇠의 카드 번호(0부터) */
  held: number[]
}
export interface Land { owner: number; building: Building }
export interface Due {
  /** ride는 특수 땅 via의 탈것 값이다. 다 내고 나서 fly로 간다. */
  kind: 'toll' | 'fee' | 'ride'
  amount: number
  to: number | 'bank' | 'fund'
  via?: number
  fly?: number
}
/** 화면이 따라 그릴 마지막 움직임. 새 움직임마다 id가 커진다. */
export interface Motion { id: number; player: number; path: number[]; dice: boolean }

export interface GameState {
  players: PlayerConfig[]
  status: Player[]
  lands: (Land | null)[]
  round: 1 | 2
  declared: boolean
  turn: number
  phase: Phase
  doubles: number
  /** 더블이 나와 한 번 더 굴릴 수 있다. */
  bonus: boolean
  dice: Dice
  fund: number
  deckMode: DeckMode
  /** 특수 땅은 1회전에도 이용료를 받는다. */
  earlySpecial: boolean
  deck: number[]
  discard: number[]
  card: number | null
  due: Due | null
  motion: Motion
  /** 파산한 순서 */
  fallen: number[]
  notice: string
}

const numbers = () => CARDS.map((_, i) => i)

function shuffle(cards: number[], random: () => number): number[] {
  const a = [...cards]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function createGame(players: PlayerConfig[], deckMode: DeckMode, earlySpecial = false, random = Math.random): GameState {
  return {
    players,
    status: players.map(() => ({
      cash: startCash(players.length), debt: 0, tile: 0, laps: 0, island: 0, flying: false, invited: false, home: false, bankrupt: false, held: [],
    })),
    lands: TILES.map(() => null),
    round: 1,
    declared: false,
    turn: 0,
    phase: 'roll',
    doubles: 0,
    bonus: false,
    dice: [3, 4],
    fund: 0,
    deckMode,
    earlySpecial,
    deck: deckMode === 'random' ? shuffle(numbers(), random) : numbers(),
    discard: [],
    card: null,
    due: null,
    motion: { id: 0, player: 0, path: [], dice: false },
    fallen: [],
    notice: '1회전입니다. 땅을 사며 세계를 돌아보세요.',
  }
}

// ── 보기 ──────────────────────────────────────────────

export const alive = (g: GameState) => g.status.flatMap((p, i) => (p.bankrupt ? [] : [i]))
export const landsOf = (g: GameState, player: number) =>
  g.lands.flatMap((l, tile) => (l?.owner === player ? [tile] : []))
const half = (n: number) => Math.floor(n / 2)

/** 땅과 그 위 건물을 은행에 팔 때 받는 돈 */
export const landRefund = (g: GameState, tile: number) =>
  half(landAt(tile)!.price) + half(buildingCost(tile, g.lands[tile]!.building))

/** 건물을 to로 바꿀 때 내는 돈. 음수면 돌려받는다. */
export function buildingChange(g: GameState, tile: number, to: Building): number {
  const from = g.lands[tile]!.building
  if (from === to) return 0
  const [a, b] = [buildingCost(tile, from), buildingCost(tile, to)]
  // 별장은 한 채씩 더하고 뺄 수 있다. 나머지는 있던 건물을 반값에 팔고 새로 짓는다.
  if (from === 1 && to === 2) return b - a
  if (from === 2 && to === 1) return -half(a - b)
  return b - half(a)
}

export const loanRoom = (g: GameState, player = g.turn) => MAX_LOAN - g.status[player].debt

export const canBorrow = (g: GameState) => g.phase !== 'over' && g.phase !== 'card' && loanRoom(g) > 0
export const canRepay = (g: GameState) =>
  g.phase !== 'over' && g.phase !== 'pay' && g.phase !== 'card' && g.status[g.turn].debt > 0 && g.status[g.turn].cash > 0
export const canBuild = (g: GameState) =>
  g.phase === 'build' || (g.round === 2 && ['roll', 'travel', 'buy', 'end'].includes(g.phase))
/** 낼 돈이 있을 때는 1회전에도 팔 수 있다. */
export const canSell = (g: GameState) => canBuild(g) || g.phase === 'pay'
export const canDeclare = (g: GameState) =>
  g.round === 1 && !g.declared && (g.phase === 'roll' || g.phase === 'end')

/** 대출하고 다 팔아서 마련할 수 있는 돈 */
const means = (g: GameState) => g.status[g.turn].cash +
  landsOf(g, g.turn).reduce((sum, t) => sum + landRefund(g, t), 0) + loanRoom(g)

/** 지금 낼 돈을 마련할 방법이 남았는지 */
export const canCover = (g: GameState) => !g.due || means(g) >= g.due.amount

/** 탈것 via를 타려면 값을 내야 하는 주인 */
function carrier(g: GameState, via: number): number | null {
  const owner = g.lands[via]?.owner
  return owner !== undefined && owner !== g.turn && collects(g, via) ? owner : null
}
/** 우주여행을 떠날 때 낼 요금 */
export const flightFee = (g: GameState) => (g.status[g.turn].invited || carrier(g, SHUTTLE) === null ? 0 : FLIGHT_FEE)
/** 요금을 마련할 수 없으면 떠나지 못하고 주사위를 굴린다. */
export const canFly = (g: GameState) => g.phase === 'travel' && means(g) >= flightFee(g)

export const heldCard = (g: GameState, item: 'radio' | 'voucher') =>
  g.status[g.turn].held.find((c) => {
    const { effect } = CARDS[c]
    return effect.type === 'keep' && effect.item === item
  })

/** 현금 + 땅값 + 건물값 - 빚 */
export const netWorth = (g: GameState, player: number) =>
  g.status[player].cash - g.status[player].debt +
  landsOf(g, player).reduce((sum, t) => sum + landAt(t)!.price + buildingCost(t, g.lands[t]!.building), 0)

/** 남은 사람은 자산 순, 파산한 사람은 늦게 파산한 순 */
export const ranking = (g: GameState) => [
  ...alive(g).sort((a, b) => netWorth(g, b) - netWorth(g, a)),
  ...[...g.fallen].reverse(),
]

// ── 진행 ──────────────────────────────────────────────
// 아래 step 함수들은 복사본을 고친다. 밖에는 act로 감싼 순수 함수만 내보낸다.

function act(g: GameState, allowed: boolean, change: (next: GameState) => void): GameState {
  if (!allowed) return g
  const next = structuredClone(g)
  change(next)
  return next
}

const me = (g: GameState) => g.status[g.turn]
const nameOf = (g: GameState, player = g.turn) => g.players[player].name

function travel(g: GameState, path: number[], dice = false) {
  g.motion = { id: g.motion.id + 1, player: g.turn, path, dice }
  if (path.length) me(g).tile = path[path.length - 1]
}

function finish(g: GameState) {
  g.due = null
  g.phase = g.bonus ? 'roll' : 'end'
}

function charge(g: GameState, due: Due) {
  g.due = due
  g.phase = 'pay'
}

function strand(g: GameState, dice = false) {
  travel(g, [ISLAND], dice)
  settleOnIsland(g)
}
function settleOnIsland(g: GameState) {
  me(g).island = ISLAND_TURNS
  g.bonus = false
  g.notice = `${g.notice} 무인도에서 ${ISLAND_TURNS}번 쉽니다.`.trim()
  finish(g)
}

/** 앞으로 steps칸. 출발지에 닿거나 지나면 월급과 상환을 먼저 처리하고, 도착해서 arrive를 한다. */
function advance(g: GameState, steps: number, dice = false, arrive = land) {
  const path: number[] = []
  for (let i = 1; i <= steps; i++) {
    const tile = (me(g).tile + i) % TILE_COUNT
    path.push(tile)
    // 종료를 선언했으면 출발지에서 멈춘다.
    if (tile === 0 && g.round === 1 && g.declared) break
  }
  travel(g, path, dice)
  if (!path.includes(0)) return arrive(g)
  me(g).laps++
  payday(g, arrive)
}

function payday(g: GameState, arrive: (g: GameState) => void) {
  // 월급이 상환금보다 많아서 상환 때문에 돈이 모자라는 일은 없다.
  const paid = Math.min(LOAN_UNIT, me(g).debt)
  me(g).cash += SALARY - paid
  me(g).debt -= paid
  g.notice = `월급 ${won(SALARY)}을 받${paid > 0 ? `아 빚 ${won(paid)}을 갚` : ''}았습니다.`
  if (g.round === 1 && g.declared) {
    me(g).home = true
    g.bonus = false
    g.notice += ' 1회전을 마쳤습니다.'
    return finish(g)
  }
  arrive(g)
}

/** 지금 이 땅에서 이용료를 받는지 */
const collects = (g: GameState, tile: number) =>
  g.round === 2 || (g.earlySpecial && TILES[tile].kind === 'special')

function takeFund(g: GameState) {
  const got = g.fund > 0 ? `사회복지기금으로 모인 ${won(g.fund)}을 받았습니다.` : '사회복지기금이 아직 비어 있습니다.'
  g.notice = `${g.notice} ${got}`.trim()
  me(g).cash += g.fund
  g.fund = 0
}

function land(g: GameState) {
  const { tile } = me(g)
  const t = TILES[tile]
  if (t.kind === 'city' || t.kind === 'special') {
    const owned = g.lands[tile]
    if (!owned) g.phase = 'buy'
    else if (owned.owner === g.turn) finish(g)
    else if (!collects(g, tile)) {
      g.notice = `${nameOf(g, owned.owner)}의 땅입니다. 1회전에는 이용료가 없습니다.`
      finish(g)
    } else charge(g, { kind: 'toll', amount: tollOf(tile, owned.building), to: owned.owner })
  } else if (t.kind === 'key') {
    if (g.deck.length === 0) {
      g.deck = g.deckMode === 'random' ? shuffle(g.discard, Math.random) : g.discard.sort((a, b) => a - b)
      g.discard = []
    }
    g.card = g.deck.shift()!
    g.phase = 'card'
  } else if (t.kind === 'donation') {
    charge(g, { kind: 'fee', amount: DONATION, to: 'fund' })
  } else if (t.kind === 'fund') {
    takeFund(g)
    finish(g)
  } else if (t.kind === 'island') {
    settleOnIsland(g)
  } else if (t.kind === 'terminal') {
    me(g).flying = true
    g.bonus = false
    g.notice = '다음 차례에 원하는 곳으로 떠납니다.'
    finish(g)
  } else finish(g)
}

/** 다음 사람에게 넘기거나, 모두 들어왔으면 1회전을 마친다. */
function passTurn(g: GameState) {
  g.doubles = 0
  g.bonus = false
  g.due = null
  g.card = null
  g.notice = ''
  const left = alive(g)
  if (left.length <= 1) {
    g.phase = 'over'
    return
  }
  if (g.round === 1 && left.every((i) => g.status[i].home)) {
    for (const p of g.status) p.home = false
    g.round = 2
    g.turn = left[0]
    g.phase = 'build'
    g.notice = '1회전이 끝났습니다. 내 땅에 건물을 지으세요.'
    return
  }
  do g.turn = (g.turn + 1) % g.players.length
  while (me(g).bankrupt || me(g).home)
  startTurn(g)
}

function startTurn(g: GameState) {
  g.phase = me(g).flying ? 'travel' : 'roll'
}

export const rollDice = (g: GameState, dice: Dice) => act(g, g.phase === 'roll', (n) => {
  const p = me(n)
  const double = dice[0] === dice[1]
  n.dice = dice
  n.notice = ''
  n.bonus = false
  if (p.island > 0) {
    if (!double) {
      p.island--
      travel(n, [], true)
      n.notice = p.island > 0 ? `더블이 아닙니다. ${p.island}번 더 쉽니다.` : '더블이 아닙니다. 다음 차례에 섬을 나갑니다.'
      return finish(n)
    }
    p.island = 0
    travel(n, [], true)
    n.notice = '섬에서 나왔습니다.'
    // 나온 사람은 다시 굴린 만큼 움직인다.
    n.bonus = true
    return finish(n)
  }
  if (double && ++n.doubles === 3) {
    n.notice = '더블이 세 번 나와 무인도로 갑니다.'
    return strand(n, true)
  }
  n.bonus = double
  advance(n, dice[0] + dice[1], true)
})

export const flyTo = (g: GameState, tile: number) =>
  act(g, canFly(g) && tile !== me(g).tile && tile >= 0 && tile < TILE_COUNT, (n) => {
    n.notice = ''
    if (me(n).invited) depart(n, tile)
    else ride(n, SHUTTLE, FLIGHT_FEE, tile)
  })

/** 우주여행을 떠나지 않고 주사위를 굴린다. */
export const stayGrounded = (g: GameState) => act(g, g.phase === 'travel', (n) => {
  me(n).flying = false
  me(n).invited = false
  n.phase = 'roll'
  n.notice = ''
})

/** 특수 땅 via의 탈것으로 tile까지 간다. 다른 주인이 있으면 값을 먼저 낸다. */
function ride(g: GameState, via: number, amount: number, tile: number) {
  const owner = carrier(g, via)
  if (owner !== null) charge(g, { kind: 'ride', amount, to: owner, via, fly: tile })
  else depart(g, tile)
}

function depart(g: GameState, tile: number) {
  me(g).flying = false
  me(g).invited = false
  advance(g, (tile - me(g).tile + TILE_COUNT) % TILE_COUNT)
}
/** 낼 돈을 처리한 뒤의 일 */
function settled(g: GameState, { fly }: Due) {
  g.due = null
  if (fly === undefined) finish(g)
  else depart(g, fly)
}

export const buyLand = (g: GameState) =>
  act(g, g.phase === 'buy' && me(g).cash >= landAt(me(g).tile)!.price, (n) => {
    const { tile } = me(n)
    me(n).cash -= landAt(tile)!.price
    n.lands[tile] = { owner: n.turn, building: 0 }
    n.notice = `${TILES[tile].name}의 땅을 샀습니다.`
    finish(n)
  })

export const skipLand = (g: GameState) => act(g, g.phase === 'buy', (n) => {
  n.notice = ''
  finish(n)
})

/** prize는 파티 초대권의 상금이다. */
export const applyCard = (g: GameState, prize = 0) => act(g, g.phase === 'card' && g.card !== null && PRIZES.includes(prize), (n) => {
  const index = n.card!
  const { effect, title } = CARDS[index]
  const p = me(n)
  n.card = null
  n.notice = ''
  if (effect.type === 'keep') {
    p.held.push(index)
    n.notice = `'${title}' 열쇠를 챙겼습니다.`
    return finish(n)
  }
  n.discard.push(index)
  const fee = (amount: number, to: Due['to']) => (amount > 0 ? charge(n, { kind: 'fee', amount, to }) : finish(n))
  switch (effect.type) {
    case 'gain':
      p.cash += effect.amount
      return finish(n)
    case 'talent':
      p.cash += prize
      return finish(n)
    case 'lose': return fee(effect.amount, 'bank')
    case 'goto': return advance(n, (effect.tile - p.tile + TILE_COUNT) % TILE_COUNT)
    case 'step': {
      if (effect.by > 0) return advance(n, effect.by)
      travel(n, Array.from({ length: -effect.by }, (_, i) => (p.tile - i - 1 + TILE_COUNT) % TILE_COUNT))
      return land(n)
    }
    case 'island': return strand(n)
    case 'invite':
      advance(n, (TERMINAL - p.tile + TILE_COUNT) % TILE_COUNT)
      // 1회전 종료 선언 뒤에는 출발지에서 멈출 수 있다.
      p.invited = p.flying
      return
    case 'ride': return ride(n, effect.via, tollOf(effect.via, 0), effect.tile)
    case 'tour':
      advance(n, TILE_COUNT, false, finish)
      if (n.motion.path.includes(FUND)) takeFund(n)
      return
    case 'halfSale': {
      const value = (t: number) => landAt(t)!.price + buildingCost(t, n.lands[t]!.building)
      const [best] = landsOf(n, n.turn).sort((a, b) => value(b) - value(a))
      if (best === undefined) n.notice = '가진 땅이 없어 팔지 않습니다.'
      else {
        const price = landRefund(n, best)
        n.notice = `${TILES[best].name}: ${won(price)}에 팔았습니다.`
        p.cash += price
        n.lands[best] = null
      }
      return finish(n)
    }
    case 'collect':
      for (const i of alive(n)) {
        if (i === n.turn) continue
        const paid = Math.min(effect.each, n.status[i].cash)
        n.status[i].cash -= paid
        p.cash += paid
      }
      return finish(n)
    case 'upkeep': {
      const rates = [0, effect.villa, effect.villa * 2, effect.tower, effect.hotel]
      const total = landsOf(n, n.turn).reduce((sum, t) => sum + rates[n.lands[t]!.building], 0)
      if (total === 0) n.notice = '건물이 없어 낼 돈이 없습니다.'
      return fee(total, 'bank')
    }
  }
})

function give(g: GameState, amount: number, to: Due['to']) {
  if (to === 'fund') g.fund += amount
  else if (to !== 'bank') g.status[to].cash += amount
}

export const payDue = (g: GameState) =>
  act(g, g.phase === 'pay' && g.due !== null && me(g).cash >= g.due.amount, (n) => {
    const due = n.due!
    const { amount, to } = due
    me(n).cash -= amount
    give(n, amount, to)
    n.notice = typeof to === 'number'
      ? `${nameOf(n, to)}에게 ${due.via === undefined ? '이용료' : `${TILES[due.via].name} 요금`} ${won(amount)}을 냈습니다.`
      : `${won(amount)}을 냈습니다.`
    settled(n, due)
  })

const useHeld = (n: GameState, card: number) => {
  me(n).held = me(n).held.filter((c) => c !== card)
  n.discard.push(card)
}

export const useVoucher = (g: GameState) =>
  act(g, g.due?.kind === 'toll' && heldCard(g, 'voucher') !== undefined, (n) => {
    useHeld(n, heldCard(n, 'voucher')!)
    n.notice = '우대권을 써서 이용료를 내지 않았습니다.'
    finish(n)
  })

export const useRadio = (g: GameState) =>
  act(g, g.phase === 'roll' && me(g).island > 0 && heldCard(g, 'radio') !== undefined, (n) => {
    useHeld(n, heldCard(n, 'radio')!)
    me(n).island = 0
    n.notice = '무전기로 구조를 불렀습니다. 주사위를 굴리세요.'
  })

/** 무전기를 살 수 있는 사람. 살지는 그 사람이 정하므로 파산을 따질 때는 넣지 않는다. */
export const radioBuyers = (g: GameState) =>
  g.phase !== 'card' && g.phase !== 'over' && heldCard(g, 'radio') !== undefined
    ? alive(g).filter((i) => i !== g.turn && g.status[i].cash >= RADIO_PRICE)
    : []
export const sellRadio = (g: GameState, buyer: number) => act(g, radioBuyers(g).includes(buyer), (n) => {
  const card = heldCard(n, 'radio')!
  me(n).held = me(n).held.filter((c) => c !== card)
  n.status[buyer].held.push(card)
  n.status[buyer].cash -= RADIO_PRICE
  me(n).cash += RADIO_PRICE
})

/** 열쇠나 사회복지기금, 탈것 요금은 낼 방법이 없으면 가진 현금만 내고 넘어간다. 파산은 이용료로만 한다. */
export const payPartly = (g: GameState) => act(g, g.due !== null && g.due.kind !== 'toll' && !canCover(g), (n) => {
  const { cash } = me(n)
  const due = n.due!
  give(n, cash, due.to)
  me(n).cash = 0
  n.notice = `모자라서 가진 돈 ${won(cash)}만 냈습니다.`
  settled(n, due)
})

/** 이용료를 마련할 방법이 없을 때만 파산한다. 남은 현금은 받을 사람에게 가고 땅은 주인 없는 땅이 된다. */
export const goBankrupt = (g: GameState) => act(g, g.due?.kind === 'toll' && !canCover(g), (n) => {
  const p = me(n)
  const spare = p.cash + landsOf(n, n.turn).reduce((sum, t) => sum + landRefund(n, t), 0)
  give(n, spare, n.due!.to)
  for (const t of landsOf(n, n.turn)) n.lands[t] = null
  n.discard.push(...p.held)
  Object.assign(p, { cash: 0, held: [], bankrupt: true, island: 0, flying: false, invited: false })
  n.fallen.push(n.turn)
  const name = nameOf(n)
  passTurn(n)
  n.notice = `${name} 파산. ${n.notice}`.trim()
})

export const endTurn = (g: GameState) => act(g, g.phase === 'end', passTurn)

export const declareEnd = (g: GameState) => act(g, canDeclare(g), (n) => {
  n.declared = true
  // 이미 한 바퀴 이상 돌고 출발지에 서 있으면 들어온 것으로 친다.
  for (const p of n.status) if (!p.bankrupt && p.tile === 0 && p.laps > 0) p.home = true
  if (n.phase === 'roll' && me(n).home) passTurn(n)
  if (n.round === 1) n.notice = '1회전 종료를 선언했습니다. 모두 출발지에 들어오면 끝납니다.'
})

/** 1회전 뒤 건물 구매를 마치고 다음 사람에게 넘긴다. */
export const finishBuilding = (g: GameState) => act(g, g.phase === 'build', (n) => {
  const next = alive(n).find((i) => i > n.turn)
  n.notice = ''
  if (next !== undefined) {
    n.turn = next
    return
  }
  n.turn = alive(n)[0]
  n.notice = '2회전입니다. 이제 다른 사람 땅에서는 이용료를 냅니다.'
  startTurn(n)
})

export function canSetBuilding(g: GameState, tile: number, to: Building): boolean {
  const owned = g.lands[tile]
  if (owned?.owner !== g.turn || TILES[tile].kind !== 'city' || owned.building === to) return false
  const cost = buildingChange(g, tile, to)
  // 돈을 낼 때는 줄여서 돈이 생기는 쪽만 된다.
  if (!canBuild(g)) return canSell(g) && to < owned.building && cost < 0
  return cost <= me(g).cash
}

export const setBuilding = (g: GameState, tile: number, to: Building) =>
  act(g, canSetBuilding(g, tile, to), (n) => {
    me(n).cash -= buildingChange(n, tile, to)
    n.lands[tile]!.building = to
  })

export const sellLand = (g: GameState, tile: number) =>
  act(g, canSell(g) && g.lands[tile]?.owner === g.turn, (n) => {
    me(n).cash += landRefund(n, tile)
    n.lands[tile] = null
  })

export const borrow = (g: GameState, amount: number) =>
  act(g, canBorrow(g) && amount > 0 && amount % LOAN_UNIT === 0 && amount <= loanRoom(g), (n) => {
    me(n).cash += amount
    me(n).debt += amount
  })

export const repay = (g: GameState, amount: number) =>
  act(g, canRepay(g) && amount > 0 && amount <= Math.min(me(g).cash, me(g).debt), (n) => {
    me(n).cash -= amount
    me(n).debt -= amount
  })

/** 2회전에서 파산을 기다리지 않고 자산으로 순위를 가린다. */
export const settle = (g: GameState) =>
  act(g, g.round === 2 && (g.phase === 'roll' || g.phase === 'end'), (n) => { n.phase = 'over' })
