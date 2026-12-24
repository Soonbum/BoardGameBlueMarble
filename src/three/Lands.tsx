import { useEffect, useMemo } from 'react'
import { BoxGeometry, ConeGeometry, MeshLambertMaterial, type BufferGeometry } from 'three'
import type { Building } from '../game/board'
import type { GameState } from '../game/engine'
import { bandBox } from './layout'
import { pieceFaceTexture } from './textures'

const SLAB = 0.07
// 땅 주인은 바닥 색으로 알 수 있으므로, 건물은 종류마다 색과 윤곽을 다르게 한다.
const WALLS = new MeshLambertMaterial({ color: '#fff6e2' })
const VILLA_ROOF_PAINT = new MeshLambertMaterial({ color: '#7a3f22' })
const GLASS = new MeshLambertMaterial({ color: '#2f6f96' })
const STEEL = new MeshLambertMaterial({ color: '#dfe8ee' })
const HOTEL_ROOF_PAINT = new MeshLambertMaterial({ color: '#efb429' })
const HOTEL_TRIM = new MeshLambertMaterial({ color: '#a9283a' })

const box = (w: number, h: number, d: number, y = 0) => new BoxGeometry(w, h, d).translate(0, y + h / 2, 0)

type Part = [BufferGeometry, MeshLambertMaterial]
/** 뾰족한 지붕을 얹은 작은 집 */
const VILLA: Part[] = [
  [box(0.24, 0.17, 0.24), WALLS],
  [new ConeGeometry(0.22, 0.17, 4).rotateY(Math.PI / 4).translate(0, 0.255, 0), VILLA_ROOF_PAINT],
]
/** 옥상에 안테나가 선 파란 유리 건물 */
const TOWER: Part[] = [
  [box(0.28, 0.72, 0.28), GLASS],
  ...[0.16, 0.34, 0.52].map((y): Part => [box(0.3, 0.035, 0.3, y), STEEL]),
  [box(0.31, 0.04, 0.31, 0.72), STEEL],
  [box(0.035, 0.22, 0.035, 0.76), STEEL],
]
/** 양옆에 날개가 있고 금색 지붕을 얹은 넓은 건물 */
const HOTEL: Part[] = [
  [box(0.5, 0.36, 0.3), WALLS],
  [box(0.53, 0.05, 0.33, 0.36), HOTEL_TRIM],
  [box(0.24, 0.66, 0.32), WALLS],
  [box(0.27, 0.05, 0.35, 0.66), HOTEL_TRIM],
  [new ConeGeometry(0.23, 0.22, 4).rotateY(Math.PI / 4).translate(0, 0.82, 0), HOTEL_ROOF_PAINT],
  ...[0.09, 0.22].map((y): Part => [box(0.51, 0.05, 0.31, y), GLASS]),
]
const PARTS: Record<Building, Part[]> = { 0: [], 1: VILLA, 2: VILLA, 3: TOWER, 4: HOTEL }

function BuildingView({ building, along }: { building: Building; along: 'x' | 'z' }) {
  const spots = building === 2 ? [-0.14, 0.14] : [0]
  return (
    <group rotation-y={along === 'x' ? 0 : Math.PI / 2}>
      {spots.map((x) => (
        <group key={x} position-x={x}>
          {PARTS[building].map(([geometry, material]) => (
            <mesh key={geometry.uuid} geometry={geometry} material={material} castShadow />
          ))}
        </group>
      ))}
    </group>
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
          <BuildingView building={land.building} along={along} />
        </group>
      </group>
    )
  })
}
