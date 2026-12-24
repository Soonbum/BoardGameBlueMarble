import { useState } from 'react'
import { borrow, canBorrow, canRepay, radioBuyers, LOAN_UNIT, loanRoom, MAX_LOAN, RADIO_PRICE, repay, sellRadio, type GameState } from '../game/engine'
import { won } from '../game/money'
import type { Play } from './LandControls'
import { Modal } from './Modal'

function Amount({ label, max, enabled, onSubmit }: { label: string; max: number; enabled: boolean; onSubmit: (n: number) => void }) {
  const [wanted, setWanted] = useState(LOAN_UNIT)
  const value = Math.min(wanted, max)
  const usable = enabled && max > 0
  return (
    <div className="amount">
      <button type="button" aria-label={`${label} 금액 줄이기`} disabled={!usable || value <= LOAN_UNIT} onClick={() => setWanted(value - LOAN_UNIT)}>−</button>
      <output>{won(value)}</output>
      <button type="button" aria-label={`${label} 금액 늘리기`} disabled={!usable || value >= max} onClick={() => setWanted(Math.min(max, value + LOAN_UNIT))}>+</button>
      <button type="button" className="primary" disabled={!usable} onClick={() => onSubmit(value)}>{label}</button>
    </div>
  )
}

export function BankDialog({ game, play, onClose }: { game: GameState; play: Play; onClose: () => void }) {
  const { cash, debt } = game.status[game.turn]
  // 갚는 돈은 10만원 단위에 맞춘다. 빚은 늘 10만원의 배수다.
  const payable = Math.floor(Math.min(cash, debt) / LOAN_UNIT) * LOAN_UNIT
  const buyers = radioBuyers(game)
  return (
    <Modal title="은행" onClose={onClose}>
      <p className="lead">현금 <b>{won(cash)}</b> · 빚 <b>{won(debt)}</b> (한도 {won(MAX_LOAN)})</p>
      <Amount label="빌리기" max={loanRoom(game)} enabled={canBorrow(game)} onSubmit={(n) => play((g) => borrow(g, n))} />
      <Amount label="갚기" max={payable} enabled={canRepay(game)} onSubmit={(n) => play((g) => repay(g, n))} />
      {buyers.length > 0 && (
        <div className="trade">
          <p>특수 무전기를 {won(RADIO_PRICE)}에 팔 수 있습니다. 살 사람과 먼저 정하세요.</p>
          {buyers.map((i) => (
            <button key={i} type="button" onClick={() => play((g) => sellRadio(g, i))}>{game.players[i].name}에게 팔기</button>
          ))}
        </div>
      )}
      <p>이자는 없습니다. 빚이 있으면 출발지를 지날 때마다 월급에서 {won(LOAN_UNIT)}을 자동으로 갚습니다.</p>
    </Modal>
  )
}
