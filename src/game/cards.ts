import { FUND, tileNamed } from './board'
import { MAN } from './money'

export type CardEffect =
  | { type: 'gain'; amount: number }
  | { type: 'lose'; amount: number }
  | { type: 'goto'; tile: number }
  | { type: 'step'; by: number }
  | { type: 'island' }
  | { type: 'terminal' }
  | { type: 'collect'; each: number }
  | { type: 'treat'; each: number }
  /** 별장 하나, 빌딩, 호텔마다 내는 돈 */
  | { type: 'upkeep'; villa: number; tower: number; hotel: number }
  /** 가지고 있다가 쓰는 열쇠 */
  | { type: 'keep'; item: 'radio' | 'voucher' }

export interface Card { title: string; text: string; effect: CardEffect }

/** 번호는 순서대로 1번부터다. */
export const CARDS: readonly Card[] = [
  { title: '사진 공모전 당선', text: '여행 사진이 표지에 실렸습니다. 10만원을 받습니다.', effect: { type: 'gain', amount: 10 * MAN } },
  { title: '사라진 캐리어', text: '짐이 다른 비행기에 실렸습니다. 새 옷값 5만원을 냅니다.', effect: { type: 'lose', amount: 5 * MAN } },
  { title: '순풍', text: '바람을 타고 앞으로 3칸 갑니다.', effect: { type: 'step', by: 3 } },
  { title: '구조 무전기', text: '가지고 있다가 외딴섬에서 쓰면 바로 나올 수 있습니다.', effect: { type: 'keep', item: 'radio' } },
  { title: '환전 타이밍', text: '환율이 좋을 때 바꿨습니다. 8만원을 받습니다.', effect: { type: 'gain', amount: 8 * MAN } },
  { title: '장마 대비 공사', text: '별장 하나에 2만원, 빌딩 5만원, 호텔 8만원씩 냅니다.', effect: { type: 'upkeep', villa: 2 * MAN, tower: 5 * MAN, hotel: 8 * MAN } },
  { title: '집이 그리워', text: '출발 공항으로 곧장 갑니다.', effect: { type: 'goto', tile: 0 } },
  { title: '여행지에서 맞은 생일', text: '다른 플레이어 모두에게 3만원씩 받습니다.', effect: { type: 'collect', each: 3 * MAN } },
  { title: '무료 숙박권', text: '가지고 있다가 이용료를 한 번 내지 않을 수 있습니다.', effect: { type: 'keep', item: 'voucher' } },
  { title: '짙은 안개', text: '배가 길을 잃고 외딴섬에 닿습니다. 월급은 없습니다.', effect: { type: 'island' } },
  { title: '젖은 여권', text: '여권을 다시 만듭니다. 6만원을 냅니다.', effect: { type: 'lose', amount: 6 * MAN } },
  { title: '기장의 초대', text: '전세기 터미널로 갑니다. 다음 차례에 원하는 곳으로 떠납니다.', effect: { type: 'terminal' } },
  { title: '거꾸로 든 지도', text: '길을 잘못 들어 뒤로 2칸 갑니다.', effect: { type: 'step', by: -2 } },
  { title: '벼룩시장', text: '기념품을 비싸게 팔았습니다. 4만원을 받습니다.', effect: { type: 'gain', amount: 4 * MAN } },
  { title: '바다가 부른다', text: '부산으로 갑니다.', effect: { type: 'goto', tile: tileNamed('부산') } },
  { title: '통 큰 한턱', text: '다른 플레이어 모두에게 2만원씩 냅니다.', effect: { type: 'treat', each: 2 * MAN } },
  { title: '마일리지 정산', text: '모아 둔 마일리지로 15만원을 받습니다.', effect: { type: 'gain', amount: 15 * MAN } },
  { title: '기금 감사패', text: '나눔 기금으로 가서 모인 돈을 받습니다.', effect: { type: 'goto', tile: FUND } },
  { title: '숙박업 세금', text: '별장 하나에 1만원, 빌딩 3만원, 호텔 6만원씩 냅니다.', effect: { type: 'upkeep', villa: 1 * MAN, tower: 3 * MAN, hotel: 6 * MAN } },
  { title: '광장 버스킹', text: '노래 한 곡에 박수가 쏟아집니다. 6만원을 받습니다.', effect: { type: 'gain', amount: 6 * MAN } },
  { title: '낯선 음식', text: '배탈이 났습니다. 병원비 10만원을 냅니다.', effect: { type: 'lose', amount: 10 * MAN } },
  { title: '노란 전차', text: '리스본으로 갑니다.', effect: { type: 'goto', tile: tileNamed('리스본') } },
  { title: '여행기 출간', text: '책이 많이 팔렸습니다. 20만원을 받습니다.', effect: { type: 'gain', amount: 20 * MAN } },
  { title: '야간 버스', text: '자고 일어나니 앞으로 5칸 와 있습니다.', effect: { type: 'step', by: 5 } },
]
