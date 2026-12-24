import { useState } from 'react'
import {
  BUILDING_NAMES, buildingCost, BUILDINGS, landAt, TILES, tollOf, type Building,
} from '../game/board'
import {
  buildingChange, canSell, canSetBuilding, landRefund, landsOf, sellLand, setBuilding, type GameState,
} from '../game/engine'
import { won } from '../game/money'
import { Modal } from './Modal'

export type Play = (action: (g: GameState) => GameState) => void
interface Props { game: GameState; play: Play }

const signed = (cost: number) => (cost > 0 ? `−${won(cost)}` : cost < 0 ? `+${won(-cost)}` : '0원')

function landWarning(g: GameState, tile: number) {
  const { building } = g.lands[tile]!
  const paid = landAt(tile)!.price + buildingCost(tile, building)
  return `${building > 0 ? '땅과 건물' : '땅'}을 ${won(paid)}에 샀지만 ${won(landRefund(g, tile))}에 팔립니다.`
}

function buildingWarning(g: GameState, tile: number, to: Building) {
  const { building } = g.lands[tile]!
  const refund = -buildingChange(g, tile, building === 2 && to === 1 ? 1 : 0)
  if (building === 2 && to === 1) return `별장 1채를 ${won(refund)}에 팝니다.`
  const sale = `지금 있는 건물(${BUILDING_NAMES[building]})을 ${won(refund)}에 팝니다.`
  return to === 0 ? sale : `${sale} 새로 지을 ${BUILDING_NAMES[to]} 값은 ${won(buildingCost(tile, to))}입니다.`
}

/** 경고의 버튼이 대화 상자 밖에 가려지지 않게 한다. */
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' })

/** 내 땅 하나의 건물을 고르거나 땅을 판다. */
export function LandControls({ game, play, tile }: Props & { tile: number }) {
  // 팔기 전에 반값이라는 경고를 보여 주고 한 번 더 묻는다.
  const [asking, setAsking] = useState<Building | 'land' | null>(null)
  const building = game.lands[tile]!.building
  const change = (to: Building) => {
    setAsking(null)
    play((g) => setBuilding(g, tile, to))
  }
  /** 있던 건물을 팔아야 하는 변경. 별장을 한 채 더 짓는 것은 아니다. */
  const sells = (to: Building) => building !== 0 && !(building === 1 && to === 2)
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
              onClick={() => (b === building ? setAsking(null) : sells(b) ? setAsking(b) : change(b))}
            >
              {BUILDING_NAMES[b]}
              <small>{b === building ? '지금' : signed(buildingChange(game, tile, b))}</small>
            </button>
          ))}
        </div>
      )}
      {asking === null ? (
        <div className="sell">
          <button type="button" disabled={!canSell(game)} onClick={() => setAsking('land')}>땅 팔기</button>
        </div>
      ) : (
        <div className="warning" role="alert" ref={reveal}>
          <p>
            <strong>산 값의 절반만 돌려받습니다.</strong><br />
            {asking === 'land' ? landWarning(game, tile) : buildingWarning(game, tile, asking)}
          </p>
          <div className="sell">
            <button type="button" onClick={() => setAsking(null)}>취소</button>
            {asking === 'land'
              ? <button type="button" className="primary" disabled={!canSell(game)} onClick={() => { setAsking(null); play((g) => sellLand(g, tile)) }}>반값에 팔기</button>
              : <button type="button" className="primary" disabled={!canSetBuilding(game, tile, asking)} onClick={() => change(asking)}>{asking === 0 || (building === 2 && asking === 1) ? '반값에 팔기' : '팔고 새로 짓기'}</button>}
          </div>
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
