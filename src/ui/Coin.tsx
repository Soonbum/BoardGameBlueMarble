import type { PlayerConfig } from '../game/engine'
import { inkOn } from '../three/textures'

/** 플레이어 색과 번호 */
export const Coin = ({ player, index }: { player: PlayerConfig; index: number }) => (
  <span className="coin" style={{ background: player.color, color: inkOn(player.color) }}>{index + 1}</span>
)
