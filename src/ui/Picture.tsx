import { useEffect, useRef } from 'react'
import { ART_HEIGHT, ART_WIDTH, drawArt } from '../three/art'

const SCALE = 5

/** 보드 칸에 있는 땅 그림을 크게 보여준다. */
export function Picture({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    drawArt(ref.current!.getContext('2d')!, name, 0, 0, ART_WIDTH * SCALE)
  }, [name])
  return <canvas ref={ref} className="picture" width={ART_WIDTH * SCALE} height={ART_HEIGHT * SCALE} role="img" aria-label={`${name} 그림`} />
}
