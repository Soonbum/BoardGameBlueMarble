import { BUILDING_NAMES, buildingCost, BUILDINGS, SHUTTLE, landAt, TILES, tollOf, type Tile } from '../game/board'
import { CARDS } from '../game/cards'
import { DONATION, ISLAND_TURNS, FLIGHT_FEE, LOAN_UNIT, SALARY, type GameState } from '../game/engine'
import { won } from '../game/money'
import { Coin } from './Coin'
import { LandControls, type Play } from './LandControls'
import { Modal } from './Modal'
import { Picture } from './Picture'

const about = (game: GameState): Record<Exclude<Tile['kind'], 'city' | 'special'>, string> => ({
  start: `닿거나 지날 때마다 월급 ${won(SALARY)}을 받습니다. 빚이 있으면 월급에서 ${won(LOAN_UNIT)}을 자동으로 갚습니다.`,
  island: `${ISLAND_TURNS}번 쉽니다. 더블이 나오면 한 번 더 굴려 그만큼 움직이고, 특수 무전기를 쓰면 바로 굴립니다.`,
  fund: `모인 사회복지기금을 모두 받습니다. 지금 ${won(game.fund)}이 모였습니다.`,
  terminal: `다음 차례에 주사위 대신 원하는 칸을 골라 떠납니다. 콜롬비아호에 다른 주인이 있으면 ${won(FLIGHT_FEE)}을 냅니다. 떠나지 않고 주사위를 굴려도 됩니다.`,
  key: `황금열쇠를 한 장 뽑습니다. 모두 ${CARDS.length}장입니다.`,
  donation: `사회복지기금에 ${won(DONATION)}을 냅니다.`,
})

export function TileDialog({ game, play, tile, onClose }: { game: GameState; play: Play; tile: number; onClose: () => void }) {
  const t = TILES[tile]
  const land = landAt(tile)
  const owned = game.lands[tile]
  if (t.kind !== 'city' && t.kind !== 'special') {
    return <Modal title={t.name} onClose={onClose}><p className="lead">{about(game)[t.kind]}</p></Modal>
  }
  const rows = t.kind === 'city' ? BUILDINGS : BUILDINGS.slice(0, 1)
  return (
    <Modal title={t.name} onClose={onClose}>
      <Picture name={t.name} flag={t.flag} />
      <p className="lead">
        땅값 {won(land!.price)}
        {t.kind === 'special' && ' · 건물을 지을 수 없는 특수 땅'}
        {tile === SHUTTLE && <><br />주인은 우주여행에서 떠나는 사람에게 {won(FLIGHT_FEE)}을 받습니다.</>}
        <br />
        {owned
          ? <span className="owner"><Coin player={game.players[owned.owner]} index={owned.owner} /> {game.players[owned.owner].name}의 땅</span>
          : '주인이 없습니다.'}
      </p>
      <table>
        <thead><tr><th>건물</th><th>짓는 값</th><th>이용료</th></tr></thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b} data-now={owned?.building === b || undefined}>
              <td>{BUILDING_NAMES[b]}</td>
              <td>{b === 0 ? '없음' : won(buildingCost(tile, b))}</td>
              <td>{won(tollOf(tile, b))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {owned?.owner === game.turn && game.phase !== 'over' && <LandControls game={game} play={play} tile={tile} />}
    </Modal>
  )
}
