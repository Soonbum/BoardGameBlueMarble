import { useEffect, useMemo } from 'react'
import { BoxGeometry, ConeGeometry, MeshLambertMaterial } from 'three'
import type { Building } from '../game/board'
import type { GameState } from '../game/engine'
import { bandBox } from './layout'
import { pieceFaceTexture } from './textures'

const SLAB = 0.07
const WALLS = new MeshLambertMaterial({ color: '#fff6e2' })
const GLASS = new MeshLambertMaterial({ color: '#41718f' })

const box = (w: number, h: number, d: number, y = 0) => new BoxGeometry(w, h, d).translate(0, y + h / 2, 0)
const VILLA_BODY = box(0.2, 0.15, 0.2)
const VILLA_ROOF = new ConeGeometry(0.19, 0.15, 4).rotateY(Math.PI / 4).translate(0, 0.225, 0)
const TOWER_BODY = box(0.28, 0.62, 0.28)
const TOWER_TOP = box(0.32, 0.06, 0.32, 0.62)
/** 창문 띠는 벽보다 조금 튀어나온 납작한 상자다. */
const TOWER_WINDOWS = [0.1, 0.24, 0.38, 0.52].map((y) => box(0.29, 0.06, 0.29, y))
const HOTEL_WING = box(0.42, 0.34, 0.34)
const HOTEL_BODY = box(0.28, 0.78, 0.28)
const HOTEL_ROOF = new ConeGeometry(0.24, 0.24, 4).rotateY(Math.PI / 4).translate(0, 0.9, 0)
const HOTEL_EDGE = box(0.45, 0.05, 0.37, 0.34)
const HOTEL_WINDOWS = [0.1, 0.22].map((y) => box(0.43, 0.05, 0.35, y)).concat([0.46, 0.58, 0.7].map((y) => box(0.29, 0.05, 0.29, y)))

function BuildingView({ building, roof, along }: { building: Building; roof: MeshLambertMaterial; along: 'x' | 'z' }) {
  if (building === 0) return null
  if (building <= 2) {
    const spots = building === 1 ? [0] : [-0.13, 0.13]
    return spots.map((s) => (
      <group key={s} position={along === 'x' ? [s, 0, 0] : [0, 0, s]}>
        <mesh geometry={VILLA_BODY} material={WALLS} castShadow />
        <mesh geometry={VILLA_ROOF} material={roof} castShadow />
      </group>
    ))
  }
  const [bodies, tops, windows] = building === 3
    ? [[TOWER_BODY], [TOWER_TOP], TOWER_WINDOWS]
    : [[HOTEL_WING, HOTEL_BODY], [HOTEL_ROOF, HOTEL_EDGE], HOTEL_WINDOWS]
  return (
    <>
      {bodies.map((g) => <mesh key={g.uuid} geometry={g} material={WALLS} castShadow />)}
      {tops.map((g) => <mesh key={g.uuid} geometry={g} material={roof} castShadow />)}
      {windows.map((g) => <mesh key={g.uuid} geometry={g} material={GLASS} />)}
    </>
  )
}

/** 주인 색 띠와 번호, 그 위의 건물 */
export function Lands({ game }: { game: GameState }) {
  const colors = game.players.map((p) => p.color).join()
  const paints = useMemo(() => colors.split(',').map((color, i) => {
    const map = pieceFaceTexture(color, String(i + 1))
    return { color: new MeshLambertMaterial({ color }), label: new MeshLambertMaterial({ map }) }
  }), [colors])
  useEffect(() => () => paints.forEach(({ color, label }) => {
    label.map?.dispose()
    label.dispose()
    color.dispose()
  }), [paints])

  return game.lands.map((land, tile) => {
    if (!land) return null
    const { x, z, width, depth } = bandBox(tile)
    const along = width > depth ? 'x' : 'z'
    const { color, label } = paints[land.owner]
    return (
      <group key={tile} position={[x, 0, z]}>
        <mesh position-y={SLAB / 2} material={color} receiveShadow castShadow>
          <boxGeometry args={[width - 0.04, SLAB, depth - 0.04]} />
        </mesh>
        <mesh position={along === 'x' ? [-0.31, SLAB + 0.004, 0] : [0, SLAB + 0.004, 0.31]} rotation-x={-Math.PI / 2} material={label}>
          <planeGeometry args={[0.34, 0.34]} />
        </mesh>
        <group position={along === 'x' ? [0.17, SLAB, 0] : [0, SLAB, -0.17]}>
          <BuildingView building={land.building} roof={color} along={along} />
        </group>
      </group>
    )
  })
}
