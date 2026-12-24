import type { GameState } from '../game/engine'
import { won } from '../game/money'
import { Coin } from './Coin'

function state(g: GameState, i: number): string {
  const p = g.status[i]
  if (p.bankrupt) return '파산'
  if (p.home) return '도착'
  if (p.island > 0) return `섬 ${p.island}`
  if (p.flying) return '우주여행'
  return p.held.length > 0 ? `열쇠 ${p.held.length}` : ''
}

/** 플레이어별 현금과 빚 */
export function Scoreboard({ game }: { game: GameState }) {
  return (
    <ol className="score" aria-label="플레이어별 돈">
      {game.players.map((p, i) => {
        const { cash, debt, bankrupt } = game.status[i]
        const tag = state(game, i)
        return (
          <li key={i} aria-current={(game.phase !== 'over' && i === game.turn) || undefined} data-out={bankrupt || undefined}>
            <Coin player={p} index={i} />
            <span className="who">
              <span className="name" title={p.name}>{p.name}</span>
              {tag && <span className="tag">{tag}</span>}
            </span>
            <span className="cash">
              <b>{won(cash)}</b>
              {debt > 0 && <small>빚 {won(debt)}</small>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
