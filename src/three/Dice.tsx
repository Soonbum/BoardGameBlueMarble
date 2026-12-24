import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, MeshLambertMaterial, Quaternion, Vector3, type Group } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Dice as Values } from '../game/engine'
import { DICE_MS } from '../game/useGame'
import { diceTexture } from './textures'

const SIZE = 0.72
const GEOMETRY = new RoundedBoxGeometry(SIZE, SIZE, SIZE, 3, 0.09)
/** 상자 면 순서(+x, -x, +y, -y, +z, -z)의 눈. 마주 보는 면의 합은 7이다. */
const FACES = [3, 4, 1, 6, 2, 5]
const NORMALS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(([x, y, z]) => new Vector3(x, y, z))
const UP = new Vector3(0, 1, 0)
const REST = [{ x: -0.62, z: -0.2, yaw: 0.35 }, { x: 0.6, z: 0.3, yaw: -0.5 }]

/** 눈 value가 위로 오는 자세 */
const restPose = (value: number, yaw: number) =>
  new Quaternion().setFromAxisAngle(UP, yaw)
    .multiply(new Quaternion().setFromUnitVectors(NORMALS[FACES.indexOf(value)], UP))

/** rollId가 바뀌면 굴러와 values에서 멈춘다. */
export function Dice({ values, rollId, onTap }: { values: Values; rollId: number; onTap?: () => void }) {
  const group = useRef<Group>(null)
  const seen = useRef(rollId)
  const startedAt = useRef<number | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  const shadowMap = useThree((s) => s.gl.shadowMap)
  const materials = useMemo(() => FACES.map((v) => new MeshLambertMaterial({ map: diceTexture(v) })), [])
  useEffect(() => () => materials.forEach((m) => { m.map?.dispose(); m.dispose() }), [materials])
  useEffect(() => invalidate(), [invalidate, values, rollId])

  useFrame(() => {
    if (!group.current) return
    if (seen.current !== rollId) {
      seen.current = rollId
      startedAt.current = performance.now()
    }
    const t = startedAt.current === null ? 1 : Math.min(1, (performance.now() - startedAt.current) / (DICE_MS * 0.85))
    group.current.children.forEach((die, i) => {
      const { x, z, yaw } = REST[i]
      const left = (1 - t) ** 2
      // 오른쪽 아래에서 날아와 두 번 튄다.
      const height = Math.abs(Math.cos(t * Math.PI * 2.5)) * (1 - t) * 2.2
      die.position.set(x + left * 3.4, SIZE / 2 + 0.01 + height, z + left * (2.6 - i))
      const spin = new Quaternion().setFromAxisAngle(new Vector3(0.6 - i, 0.4, -0.8).normalize(), left * (15 + i * 4))
      die.quaternion.copy(spin.multiply(restPose(values[i], yaw + MathUtils.lerp(0, 1.2, left))))
    })
    if (startedAt.current !== null) {
      shadowMap.needsUpdate = true
      if (t < 1) invalidate()
      else startedAt.current = null
    }
  })

  return (
    <group ref={group} onClick={onTap && ((e) => {
      if (e.delta > 8) return
      e.stopPropagation()
      onTap()
    })}>
      {[0, 1].map((i) => <mesh key={i} geometry={GEOMETRY} material={materials} castShadow />)}
    </group>
  )
}
