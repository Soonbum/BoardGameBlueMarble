import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, MeshBasicMaterial, type Group } from 'three'
import type { GameState, Motion, PlayerConfig } from '../game/engine'
import { DICE_MS, stepMs } from '../game/useGame'
import { lighten } from './colors'
import { pieceSpot, type Spot } from './layout'
import { getDesign } from './pieceDesigns'

const SCALE = 0.56

interface PieceProps { config: PlayerConfig; player: number; tile: number; motion: Motion | null; hidden: boolean; current: boolean }

function Piece({ config, player, tile, motion, hidden, current }: PieceProps) {
  const ref = useRef<Group>(null)
  // 저장된 게임을 열었을 때는 지난 움직임을 되풀이하지 않는다.
  const seen = useRef(motion?.id)
  const trip = useRef<{ points: Spot[]; startedAt: number | null; wait: number } | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  const shadowMap = useThree((s) => s.gl.shadowMap)
  const marker = useMemo(() => new MeshBasicMaterial({ color: lighten(config.color), toneMapped: false }), [config.color])
  useEffect(() => () => marker.dispose(), [marker])

  useLayoutEffect(() => {
    const g = ref.current!
    if (motion && motion.id !== seen.current && motion.path.length) {
      trip.current = {
        points: [{ x: g.position.x, z: g.position.z }, ...motion.path.map((t) => pieceSpot(t, player))],
        startedAt: null,
        wait: motion.dice ? DICE_MS : 0,
      }
    } else if (!trip.current) {
      const { x, z } = pieceSpot(tile, player)
      g.position.set(x, 0, z)
    }
    if (motion) seen.current = motion.id
    invalidate()
  }, [invalidate, motion, player, tile])

  useFrame(() => {
    const now = trip.current
    if (!now) return
    now.startedAt ??= performance.now()
    const g = ref.current!
    const { points } = now
    const t = (performance.now() - now.startedAt - now.wait) / stepMs(points.length - 1)
    if (t >= points.length - 1) {
      const end = points[points.length - 1]
      g.position.set(end.x, 0, end.z)
      g.rotation.y = 0
      trip.current = null
    } else {
      if (t > 0) {
        const i = Math.floor(t)
        const f = MathUtils.smoothstep(t - i, 0, 1)
        const [a, b] = [points[i], points[i + 1]]
        const far = Math.hypot(b.x - a.x, b.z - a.z)
        g.position.set(MathUtils.lerp(a.x, b.x, f), Math.sin(f * Math.PI) * Math.min(1.6, 0.25 + far * 0.18), MathUtils.lerp(a.z, b.z, f))
        g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
      }
      // 요청할 때만 그리므로, 도착할 때까지 매 프레임 다음 그리기를 요청한다.
      invalidate()
    }
    shadowMap.needsUpdate = true
  })

  const { Model } = getDesign(config.design)
  return (
    <group ref={ref} visible={!hidden}>
      <group scale={SCALE}>
        <Model color={config.color} label={String(player + 1)} variant={player} castShadow />
      </group>
      {current && (
        <>
          <mesh material={marker} position-y={0.95} rotation-x={Math.PI}>
            <coneGeometry args={[0.13, 0.22, 4]} />
          </mesh>
          <mesh material={marker} position-y={0.012} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.26, 0.33, 32]} />
          </mesh>
        </>
      )}
    </group>
  )
}

export function Pieces({ game, shown }: { game: GameState; shown: GameState }) {
  return game.players.map((config, i) => (
    <Piece
      key={i}
      config={config}
      player={i}
      tile={game.status[i].tile}
      motion={game.motion.player === i ? game.motion : null}
      hidden={shown.status[i].bankrupt}
      current={shown.phase !== 'over' && shown.turn === i}
    />
  ))
}
