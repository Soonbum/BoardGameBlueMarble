import { Component, useState, type ReactNode } from 'react'
import { landAt, TILES, tollOf } from '../game/board'
import { CARDS, PRIZES } from '../game/cards'
import * as engine from '../game/engine'
import type { Dice, GameState } from '../game/engine'
import { won } from '../game/money'
import { setSound } from '../game/sound'
import { loadSound, saveSound } from '../game/storage'
import { useGame } from '../game/useGame'
import { Scene } from '../three/Scene'
import { BankDialog } from './BankDialog'
import { Coin } from './Coin'
import { LandsDialog, type Play } from './LandControls'
import { Confirm } from './Modal'
import { Picture } from './Picture'
import { RulesDialog } from './RulesDialog'
import { Scoreboard } from './Scoreboard'
import { TileDialog } from './TileDialog'

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed
      ? <p className="no-webgl">이 브라우저에서 3D 화면을 열지 못했습니다. WebGL을 켜거나 다른 브라우저로 열어 주세요. 진행 중인 게임은 저장되어 있습니다.</p>
      : this.props.children
  }
}

const throwDice = (): Dice => [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]

const DUE_NAMES = { toll: '이용료', fee: '낼 돈', ride: '요금' }

/** 지금 할 일을 설명하는 한 문장 */
function message(g: GameState): string {
  const me = g.status[g.turn]
  switch (g.phase) {
    case 'roll':
      if (g.bonus) return `${g.notice} 더블! 한 번 더 굴리세요.`.trim()
      if (me.island > 0) return `무인도입니다. 더블이 나오면 나갑니다. (${me.island}번 남음)`
      return g.notice || '주사위를 굴리세요.'
    case 'travel': {
      if (!engine.canFly(g)) return `콜롬비아호 요금 ${won(engine.flightFee(g))}이 모자랍니다. 주사위를 굴리세요.`
      const fee = engine.flightFee(g)
      return `떠날 칸을 보드나 목록에서 고르세요.${fee > 0 ? ` 요금은 ${won(fee)}입니다.` : ''}`
    }
    case 'buy': {
      const land = landAt(me.tile)!
      const short = me.cash < land.price ? ' 현금이 모자랍니다.' : ''
      return `${withTopic(land.name)} 비어 있습니다. 땅값 ${won(land.price)}, 이용료 ${won(tollOf(me.tile, 0))}.${short}`
    }
    case 'card': return CARDS[g.card!].effect.type === 'talent' ? '다른 플레이어들이 상금을 고르세요.' : '황금열쇠를 뽑았습니다.'
    case 'pay': {
      const { kind, amount, to, via } = g.due!
      const owner = typeof to === 'number' ? `${g.players[to].name}의 ${TILES[via ?? me.tile].name}. ` : ''
      const short = amount - me.cash
      const need = !engine.canCover(g) ? ' 대출하고 다 팔아도 모자랍니다.' : short > 0 ? ` ${won(short)}이 모자랍니다.` : ''
      return `${owner}${DUE_NAMES[kind]} ${won(amount)}.${need}`
    }
    case 'end': return g.notice || '차례를 마치세요.'
    case 'build': return g.notice || '내 땅에 건물을 짓고 구매를 마치세요.'
    case 'over': return ''
  }
}

/** 받침이 있으면 '은', 없으면 '는' */
function withTopic(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  return `${word}${code >= 0 && code <= 11171 && code % 28 > 0 ? '은' : '는'}`
}

function PayActions({ game, play }: { game: GameState; play: Play }) {
  const { cash } = game.status[game.turn]
  const { amount, kind } = game.due!
  if (!engine.canCover(game) && kind !== 'toll') {
    return <button type="button" className="primary" onClick={() => play(engine.payPartly)}>가진 돈만 내기</button>
  }
  if (!engine.canCover(game) && !(kind === 'toll' && engine.heldCard(game, 'voucher') !== undefined)) {
    return <button type="button" className="primary" onClick={() => play(engine.goBankrupt)}>파산하기</button>
  }
  const loan = Math.ceil((amount - cash) / engine.LOAN_UNIT) * engine.LOAN_UNIT
  const loanable = loan > 0 && engine.canBorrow(game) && loan <= engine.loanRoom(game)
  return (
    <>
      {kind === 'toll' && engine.heldCard(game, 'voucher') !== undefined && (
        <button type="button" onClick={() => play(engine.useVoucher)}>우대권 쓰기</button>
      )}
      {loanable && <button type="button" onClick={() => play((g) => engine.borrow(g, loan))}>{won(loan)} 대출</button>}
      <button type="button" className="primary" disabled={cash < amount} onClick={() => play(engine.payDue)}>{won(amount)} 내기</button>
    </>
  )
}

interface ActionProps {
  game: GameState
  play: Play
  roll: () => void
  target: number | null
  onTarget: (tile: number) => void
  onFly: () => void
  onLands: () => void
}

function Actions({ game, play, roll, target, onTarget, onFly, onLands }: ActionProps) {
  const me = game.status[game.turn]
  switch (game.phase) {
    case 'roll':
      return (
        <>
          {me.island > 0 && engine.heldCard(game, 'radio') !== undefined && (
            <button type="button" onClick={() => play(engine.useRadio)}>무전기 쓰기</button>
          )}
          <button type="button" className="primary" onClick={roll}>{game.bonus ? '한 번 더 굴리기' : '주사위 굴리기'}</button>
        </>
      )
    case 'travel':
      return (
        <>
          <button type="button" onClick={() => play(engine.stayGrounded)}>안 떠나기</button>
          <select aria-label="떠날 칸" value={target ?? ''} onChange={(e) => onTarget(Number(e.target.value))}>
            <option value="" disabled>칸 고르기</option>
            {TILES.map((t, i) => i !== me.tile && <option key={i} value={i}>{i}. {t.name}</option>)}
          </select>
          <button type="button" className="primary" disabled={target === null || !engine.canFly(game)} onClick={onFly}>떠나기</button>
        </>
      )
    case 'buy': {
      const { price } = landAt(me.tile)!
      return (
        <>
          <button type="button" onClick={() => play(engine.skipLand)}>사지 않기</button>
          <button type="button" className="primary" disabled={me.cash < price} onClick={() => play(engine.buyLand)}>{won(price)}에 사기</button>
        </>
      )
    }
    case 'card':
      if (CARDS[game.card!].effect.type === 'talent') {
        return PRIZES.map((prize) => (
          <button key={prize} type="button" onClick={() => play((g) => engine.applyCard(g, prize))}>{prize ? won(prize) : '없음'}</button>
        ))
      }
      return <button type="button" className="primary" onClick={() => play((g) => engine.applyCard(g))}>확인</button>
    case 'pay': return <PayActions game={game} play={play} />
    case 'end': return <button type="button" className="primary" onClick={() => play(engine.endTurn)}>차례 마치기</button>
    case 'build':
      return (
        <>
          <button type="button" onClick={onLands}>건물 짓기</button>
          <button type="button" className="primary" onClick={() => play(engine.finishBuilding)}>구매 완료</button>
        </>
      )
    case 'over': return null
  }
}

interface Props {
  initial: GameState
  onExit: () => void
  onRestart: () => void
}
type Dialog = 'rules' | 'bank' | 'lands' | 'declare' | 'settle' | { tile: number }

export function GameScreen({ initial, onExit, onRestart }: Props) {
  const { game, shown, moving, play } = useGame(initial)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const [sound, setSoundOn] = useState(loadSound)
  const close = () => setDialog(null)
  const toggleSound = () => {
    setSoundOn(!sound)
    setSound(!sound)
    saveSound(!sound)
  }

  const player = shown.players[shown.turn]
  const traveling = shown.phase === 'travel' && !moving
  const over = shown.phase === 'over' && !moving
  const roll = () => play((g) => engine.rollDice(g, throwDice()))
  const fly = () => {
    if (target === null) return
    play((g) => engine.flyTo(g, target))
    setTarget(null)
  }
  const onTile = (tile: number) => {
    if (traveling) {
      if (tile !== shown.status[shown.turn].tile) setTarget(tile)
    } else setDialog({ tile })
  }
  const here = landAt(shown.status[shown.turn].tile)
  const card = shown.phase === 'card' && !moving ? shown.card : null
  const ranks = over ? engine.ranking(shown) : []

  return (
    <div className="game">
      <header className="top">
        <Scoreboard game={shown} />
        <nav>
          <button type="button" onClick={() => setResetKey((k) => k + 1)}>시점 초기화</button>
          <button type="button" onClick={toggleSound}>{sound ? '소리 끄기' : '소리 켜기'}</button>
          <button type="button" onClick={() => setDialog('rules')}>규칙</button>
          <button type="button" onClick={onExit}>나가기</button>
        </nav>
      </header>

      <div className="stage">
        <SceneBoundary>
          <Scene
            game={game}
            shown={shown}
            selected={traveling ? target : typeof dialog === 'object' && dialog ? dialog.tile : null}
            resetKey={resetKey}
            onTile={onTile}
            onDice={shown.phase === 'roll' && !moving ? roll : undefined}
          />
        </SceneBoundary>
        <p className="round">{shown.round}회전{shown.round === 1 && shown.declared && ' · 종료 선언됨'}</p>
        {here && shown.phase === 'buy' && !moving && (
          <figure className="postcard">
            <Picture name={here.name} flag={here.flag} />
            <figcaption>{here.name}</figcaption>
          </figure>
        )}
        {card !== null && (
          <article className="card" aria-live="polite">
            <span>황금열쇠 {card + 1}번</span>
            <h2>{CARDS[card].title}</h2>
            <p>{CARDS[card].text}</p>
          </article>
        )}
      </div>

      <footer className="panel">
        {over ? (
          <div className="result">
            <h2>{shown.players[ranks[0]].name} 우승!</h2>
            <ol>
              {ranks.map((i) => (
                <li key={i}>{shown.players[i].name} <b>{shown.status[i].bankrupt ? '파산' : won(engine.netWorth(shown, i))}</b></li>
              ))}
            </ol>
            <div className="buttons">
              <button type="button" className="primary" onClick={onRestart}>같은 설정으로 다시</button>
              <button type="button" onClick={onExit}>설정 바꾸기</button>
            </div>
          </div>
        ) : (
          <>
            <div className="turn">
              <Coin player={player} index={shown.turn} />
              <strong>{player.name} 차례</strong>
            </div>
            <p className="notice" aria-live="polite">{moving ? '이동하고 있습니다.' : message(shown)}</p>
            {/* 움직이는 동안에는 결과가 미리 보이지 않게 이전 버튼을 잠가 둔다. */}
            <fieldset className="actions" disabled={moving}>
              <Actions
                game={shown} play={play} roll={roll} target={target}
                onTarget={setTarget} onFly={fly} onLands={() => setDialog('lands')}
              />
            </fieldset>
            <fieldset className="tools" disabled={moving}>
              <button type="button" onClick={() => setDialog('lands')}>내 땅</button>
              <button type="button" onClick={() => setDialog('bank')}>은행</button>
              {shown.round === 1
                ? <button type="button" disabled={!engine.canDeclare(shown)} onClick={() => setDialog('declare')}>1회전 종료 선언</button>
                : <button type="button" disabled={shown.phase !== 'roll' && shown.phase !== 'end'} onClick={() => setDialog('settle')}>정산하고 끝내기</button>}
            </fieldset>
          </>
        )}
      </footer>

      {dialog === 'rules' && <RulesDialog onClose={close} />}
      {dialog === 'bank' && <BankDialog game={shown} play={play} onClose={close} />}
      {dialog === 'lands' && <LandsDialog game={shown} play={play} onClose={close} />}
      {dialog === 'declare' && (
        <Confirm
          title="1회전 종료 선언" action="종료 선언" onClose={close} onConfirm={() => play(engine.declareEnd)}
          text="이제부터 출발지에 들어온 말은 멈춥니다. 모두 들어오면 1회전이 끝납니다. 선언은 되돌릴 수 없습니다."
        />
      )}
      {dialog === 'settle' && (
        <Confirm
          title="정산하고 끝내기" action="지금 끝내기" onClose={close} onConfirm={() => play(engine.settle)}
          text="현금, 땅값, 건물값을 더하고 빚을 빼서 순위를 가립니다. 게임은 여기서 끝납니다."
        />
      )}
      {typeof dialog === 'object' && dialog && <TileDialog game={shown} play={play} tile={dialog.tile} onClose={close} />}
    </div>
  )
}
