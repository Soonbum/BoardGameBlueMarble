import { useEffect, useRef } from 'react'
import flagsUrl from '../assets/flags.png'
import { FLAGS, type Flag } from '../game/board'
import { ART_HEIGHT, ART_WIDTH, drawArt } from '../three/art'

const SCALE = 5

/** 보드 칸에 있는 땅 그림과 국기를 크게 보여준다. */
export function Picture({ name, flag }: { name: string; flag: Flag | null }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    drawArt(ref.current!.getContext('2d')!, name, 0, 0, ART_WIDTH * SCALE)
  }, [name])
  return (
    <div className="picture">
      <canvas ref={ref} width={ART_WIDTH * SCALE} height={ART_HEIGHT * SCALE} role="img" aria-label={`${name} 그림`} />
      {flag && <i
        className="flag"
        style={{
          backgroundImage: `url(${flagsUrl})`,
          backgroundSize: `${FLAGS.length * 100}% 100%`,
          backgroundPositionX: `${(FLAGS.indexOf(flag) / (FLAGS.length - 1)) * 100}%`,
        }}
      />}
    </div>
  )
}
