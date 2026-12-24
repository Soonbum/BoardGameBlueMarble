import { useEffect } from 'react'
import { TILES } from '../game/board'
import { PLAYER_COUNTS, startCash, type DeckMode, type PlayerConfig } from '../game/engine'
import { won } from '../game/money'
import type { Settings } from '../game/storage'
import { getDesign, PIECE_DESIGNS } from '../three/pieceDesigns'
import { inkOn } from '../three/textures'

interface Props {
  settings: Settings
  onChange: (settings: Settings) => void
  onStart: () => void
  onResume?: () => void
}

const SPECIALS = TILES.flatMap((t) => (t.kind === 'special' ? [t.name] : [])).join(', ')

const DECK_MODES: { id: DeckMode; name: string; hint: string }[] = [
  { id: 'ordered', name: '번호대로', hint: '1번 열쇠부터 차례로 나옵니다.' },
  { id: 'random', name: '랜덤', hint: '섞어서 뽑고, 다 뽑으면 다시 섞습니다.' },
]

export function SetupScreen({ settings, onChange, onStart, onResume }: Props) {
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch })
  const setPlayer = (index: number, patch: Partial<PlayerConfig>) =>
    set({ players: settings.players.map((p, i) => (i === index ? { ...p, ...patch } : p)) })
  const active = settings.players.slice(0, settings.playerCount)
  const designIds = active.map((p) => p.design).join()
  useEffect(() => {
    for (const id of designIds.split(',')) getDesign(id).preload?.()
  }, [designIds])
  const sameColor = (color: string) => active.filter((p) => p.color.toLowerCase() === color.toLowerCase()).length > 1

  return (
    <main className="setup">
      <header>
        <h1>지구 한 바퀴</h1>
        <p>세계 도시를 사고 건물을 지어 마지막까지 살아남으세요. 한 기기에서 돌아가며 합니다.</p>
      </header>

      {onResume && (
        <section className="resume">
          <p>진행 중인 게임이 있습니다. 새로 시작하면 사라집니다.</p>
          <button type="button" onClick={onResume}>이어하기</button>
        </section>
      )}

      <section>
        <fieldset className="choice">
          <legend>플레이어 수</legend>
          {PLAYER_COUNTS.map((n) => (
            <label key={n}>
              <input type="radio" name="count" checked={settings.playerCount === n} onChange={() => set({ playerCount: n })} />
              <span>{n}명</span>
            </label>
          ))}
        </fieldset>
        <p className="hint">한 사람당 {won(startCash(settings.playerCount))}으로 시작합니다.</p>
      </section>

      <section>
        <fieldset className="choice">
          <legend>행운 열쇠 순서</legend>
          {DECK_MODES.map((m) => (
            <label key={m.id}>
              <input type="radio" name="deck" checked={settings.deckMode === m.id} onChange={() => set({ deckMode: m.id })} />
              <span>{m.name}</span>
            </label>
          ))}
        </fieldset>
        <p className="hint">{DECK_MODES.find((m) => m.id === settings.deckMode)!.hint}</p>
      </section>

      <section>
        <fieldset className="choice">
          <legend>특수 땅의 1회전 이용료</legend>
          {[true, false].map((on) => (
            <label key={String(on)}>
              <input type="radio" name="special" checked={settings.earlySpecial === on} onChange={() => set({ earlySpecial: on })} />
              <span>{on ? '받기' : '안 받기'}</span>
            </label>
          ))}
        </fieldset>
        <p className="hint">{SPECIALS}에 적용합니다. 2회전에는 항상 받습니다.</p>
      </section>

      <section>
        <h2>플레이어</h2>
        <ol className="players">
          {active.map((p, i) => (
            <li key={i}>
              <label className="swatch" style={{ background: p.color, color: inkOn(p.color) }}>
                {i + 1}
                <input type="color" aria-label={`${i + 1}번 말 색`} value={p.color} onChange={(e) => setPlayer(i, { color: e.target.value })} />
              </label>
              <input
                type="text"
                aria-label={`${i + 1}번 이름`}
                value={p.name}
                maxLength={12}
                placeholder={`플레이어 ${i + 1}`}
                onChange={(e) => setPlayer(i, { name: e.target.value })}
              />
              <select aria-label={`${i + 1}번 말 모양`} value={getDesign(p.design).id} onChange={(e) => setPlayer(i, { design: e.target.value })}>
                {PIECE_DESIGNS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {sameColor(p.color) && <small>같은 색을 쓰는 플레이어가 있습니다.</small>}
            </li>
          ))}
        </ol>
      </section>

      <div className="start">
        <button type="button" className="primary" onClick={onStart}>게임 시작</button>
      </div>
    </main>
  )
}
