import { useEffect, useMemo, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { MeshBasicMaterial, MeshLambertMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { GameState } from '../game/engine'
import { CameraRig } from './CameraRig'
import { lighten } from './colors'
import { MAX_DPR, SHADOW_MAP_SIZE } from './device'
import { Dice } from './Dice'
import { Lands } from './Lands'
import { BOARD_HALF, BOXES } from './layout'
import { Pieces } from './Pieces'
import { boardTexture, flagsReady } from './textures'

/** 이보다 많이 끌면 누른 것이 아니라 시점을 돌린 것으로 본다. */
const TAP_SLOP = 8
const FRAME = new RoundedBoxGeometry(BOARD_HALF * 2 + 0.5, 0.4, BOARD_HALF * 2 + 0.5, 3, 0.12).translate(0, -0.21, 0)
const FRAME_MATERIAL = new MeshLambertMaterial({ color: '#e9b04d' })

function Board({ onTile }: { onTile: (tile: number) => void }) {
  const invalidate = useThree((s) => s.invalidate)
  const [ready, setReady] = useState(0)
  // 제목 글꼴과 국기가 늦게 와도 보드에 반영되게 다시 그린다.
  const map = useMemo(() => boardTexture(), [ready])
  useEffect(() => () => map.dispose(), [map])
  useEffect(() => invalidate(), [invalidate, map])
  useEffect(() => {
    let live = true
    const redraw = () => { if (live) setReady((n) => n + 1) }
    const font = document.fonts.load("700 40px 'Gowun Batang'", '지구 한 바퀴').catch(() => [])
    Promise.all([font, flagsReady()]).then(redraw)
    return () => { live = false }
  }, [])
  return (
    <>
      <mesh geometry={FRAME} material={FRAME_MATERIAL} receiveShadow />
      <mesh
        rotation-x={-Math.PI / 2}
        receiveShadow
        onClick={(e) => {
          if (e.delta > TAP_SLOP) return
          const { x, z } = e.point
          const tile = BOXES.findIndex((b) => Math.abs(x - b.x) <= b.width / 2 && Math.abs(z - b.z) <= b.depth / 2)
          if (tile >= 0) onTile(tile)
        }}
      >
        <planeGeometry args={[BOARD_HALF * 2, BOARD_HALF * 2]} />
        <meshLambertMaterial map={map} />
      </mesh>
    </>
  )
}

/** 고른 칸의 테두리 */
function Selection({ tile, color }: { tile: number; color: string }) {
  const { x, z, width, depth } = BOXES[tile]
  const material = useMemo(() => new MeshBasicMaterial({ color: lighten(color), toneMapped: false }), [color])
  useEffect(() => () => material.dispose(), [material])
  const T = 0.07
  return (
    <group position={[x, 0.03, z]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={material} position-z={(s * (depth - T)) / 2}><boxGeometry args={[width, 0.05, T]} /></mesh>
          <mesh material={material} position-x={(s * (width - T)) / 2}><boxGeometry args={[T, 0.05, depth]} /></mesh>
        </group>
      ))}
    </group>
  )
}

export interface SceneProps {
  /** 이미 확정된 상태. 말과 주사위가 이 상태를 향해 움직인다. */
  game: GameState
  /** 움직임이 끝나 화면에 드러난 상태 */
  shown: GameState
  selected: number | null
  resetKey: number
  onTile: (tile: number) => void
  onDice?: () => void
}

function World({ game, shown, selected, resetKey, onTile, onDice }: SceneProps) {
  const { gl, invalidate } = useThree()
  const [rollId, setRollId] = useState(game.motion.id)
  if (game.motion.dice && game.motion.id !== rollId) setRollId(game.motion.id)

  // 그림자는 무언가 움직일 때만 다시 그린다. (움직이는 쪽에서 needsUpdate를 켠다)
  useEffect(() => {
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [gl, invalidate, game, shown])

  return (
    <>
      <color attach="background" args={['#12344a']} />
      <hemisphereLight args={['#ffffff', '#5b7c8c', 2.1]} />
      <directionalLight
        position={[-5, 14, 4]}
        intensity={2}
        color="#fff1d6"
        castShadow
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-camera-left={-8.6}
        shadow-camera-right={8.6}
        shadow-camera-top={8.6}
        shadow-camera-bottom={-8.6}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <CameraRig resetKey={resetKey} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.42} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshLambertMaterial color="#17415b" />
      </mesh>
      <Board onTile={onTile} />
      <Lands game={shown} />
      {selected !== null && <Selection tile={selected} color={shown.players[shown.turn].color} />}
      <Pieces game={game} shown={shown} />
      <Dice values={game.dice} rollId={rollId} onTap={onDice} />
    </>
  )
}

export function Scene(props: SceneProps) {
  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={[1, MAX_DPR]}
      camera={{ fov: 38, near: 0.5, far: 200 }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false
        gl.shadowMap.needsUpdate = true
      }}
    >
      <World {...props} />
    </Canvas>
  )
}
