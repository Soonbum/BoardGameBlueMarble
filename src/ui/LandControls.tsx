import { useState } from 'react'
import { BUILDING_NAMES, BUILDINGS, landAt, TILES, tollOf } from '../game/board'
import {
  buildingChange, canSell, canSetBuilding, landRefund, landsOf, sellLand, setBuilding, type GameState,
} from '../game/engine'
import { won } from '../game/money'
import { Modal } from './Modal'

export type Play = (action: (g: GameState) => GameState) => void
interface Props { game: GameState; play: Play }

const signed = (cost: number) => (cost > 0 ? `−${won(cost)}` : cost < 0 ? `+${won(-cost)}` : '0원')

/** 내 땅 하나의 건물을 고르거나 땅을 판다. */
export function LandControls({ game, play, tile }: Props & { tile: number }) {
  const [asking, setAsking] = useState(false)
  const building = game.lands[tile]!.building
  return (
    <div className="land-controls">
      {TILES[tile].kind === 'city' && (
        <div className="buildings" role="group" aria-label={`${TILES[tile].name} 건물`}>
          {BUILDINGS.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={b === building}
              disabled={b !== building && !canSetBuilding(game, tile, b)}
              onClick={() => play((g) => setBuilding(g, tile, b))}
            >
              {BUILDING_NAMES[b]}
              <small>{b === building ? '지금' : signed(buildingChange(game, tile, b))}</small>
            </button>
          ))}
        </div>
      )}
      {asking ? (
        <div className="sell">
          <button type="button" onClick={() => setAsking(false)}>취소</button>
          <button type="button" className="primary" disabled={!canSell(game)} onClick={() => { setAsking(false); play((g) => sellLand(g, tile)) }}>
            {won(landRefund(game, tile))}에 팔기
          </button>
        </div>
      ) : (
        <div className="sell">
          <button type="button" disabled={!canSell(game)} onClick={() => setAsking(true)}>땅 팔기</button>
        </div>
      )}
    </div>
  )
}

export function LandsDialog({ game, play, onClose }: Props & { onClose: () => void }) {
  const mine = landsOf(game, game.turn)
  const hint = game.phase === 'pay'
    ? '낼 돈을 마련하려고 건물과 땅을 반값에 팔 수 있습니다.'
    : canSell(game)
      ? '땅마다 건물을 하나씩 지을 수 있습니다. 팔면 산 값의 절반을 받습니다.'
      : '건물은 1회전이 끝난 뒤부터 지을 수 있습니다.'
  return (
    <Modal title="내 땅" onClose={onClose}>
      <p className="lead">현금 <b>{won(game.status[game.turn].cash)}</b><br />{hint}</p>
      {mine.length === 0 && <p>아직 산 땅이 없습니다.</p>}
      <ul className="lands">
        {mine.map((tile) => {
          const land = landAt(tile)!
          return (
            <li key={tile}>
              <div className="land-name">
                <i style={{ background: land.kind === 'city' ? land.region : '#5a8fa3' }} />
                <strong>{land.name}</strong>
                <span>이용료 {won(tollOf(tile, game.lands[tile]!.building))}</span>
              </div>
              <LandControls game={game} play={play} tile={tile} />
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}
