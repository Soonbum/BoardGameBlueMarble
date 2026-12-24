import { useCallback, useEffect, useRef, useState } from 'react'
import type { GameState, Motion } from './engine'
import { playMotion, stopSound } from './sound'
import { saveGame } from './storage'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const DICE_MS = reduced ? 1 : 1100
/** 한 칸 가는 시간. 멀리 갈수록 빨라진다. */
export const stepMs = (steps: number) => (reduced ? 1 : Math.min(240, 2600 / Math.max(1, steps)))
export const motionMs = ({ dice, path }: Motion) => (dice ? DICE_MS : 0) + path.length * stepMs(path.length)

/**
 * 행동은 바로 확정해 저장하고, 주사위와 말이 멈출 때까지 다음 입력을 막는다.
 * shown은 움직임이 끝난 뒤에야 바뀌어 돈과 결과가 먼저 드러나지 않는다.
 */
export function useGame(initial: GameState) {
  const [game, setGame] = useState(initial)
  const [shown, setShown] = useState(initial)
  const latest = useRef(initial)
  const locked = useRef(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    locked.current = false
    stopSound()
    setShown(latest.current)
  }, [])

  const play = useCallback((action: (g: GameState) => GameState) => {
    if (locked.current) return
    const before = latest.current
    const next = action(before)
    if (next === before) return
    latest.current = next
    saveGame(next)
    setGame(next)
    if (next.motion.id === before.motion.id) {
      setShown(next)
      return
    }
    locked.current = true
    playMotion(next.motion, DICE_MS, stepMs(next.motion.path.length))
    timer.current = window.setTimeout(() => {
      locked.current = false
      setShown(next)
    }, motionMs(next.motion) + 120)
  }, [])

  return { game, shown, moving: game !== shown, play }
}
