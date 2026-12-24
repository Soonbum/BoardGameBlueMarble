import { FUND, tileNamed } from './board'
import { MAN } from './money'

export type CardEffect =
  | { type: 'gain'; amount: number }
  | { type: 'lose'; amount: number }
  | { type: 'goto'; tile: number }
  | { type: 'step'; by: number }
  | { type: 'island' }
  /** 요금 없이 우주여행을 떠난다. */
  | { type: 'invite' }
  /** 특수 땅 via의 탈것으로 tile까지 간다. */
  | { type: 'ride'; via: number; tile: number }
  /** 한 바퀴를 돌아 제자리로 온다. */
  | { type: 'tour' }
  /** 가장 비싼 땅을 반값에 판다. */
  | { type: 'halfSale' }
  /** 다른 사람들이 상금을 정한다. */
  | { type: 'talent' }
  | { type: 'collect'; each: number }
  /** 별장 하나, 빌딩, 호텔마다 내는 돈 */
  | { type: 'upkeep'; villa: number; tower: number; hotel: number }
  /** 가지고 있다가 쓰는 열쇠 */
  | { type: 'keep'; item: 'radio' | 'voucher' }

export interface Card { title: string; text: string; effect: CardEffect }

const go = (name: string): CardEffect => ({ type: 'goto', tile: tileNamed(name) })
const gain = (man: number): CardEffect => ({ type: 'gain', amount: man * MAN })
const lose = (man: number): CardEffect => ({ type: 'lose', amount: man * MAN })
const upkeep = (villa: number, tower: number, hotel: number): CardEffect =>
  ({ type: 'upkeep', villa: villa * MAN, tower: tower * MAN, hotel: hotel * MAN })
const voucher: Card = { title: '우대권', text: '가지고 있다가 남의 땅 이용료를 한 번 내지 않습니다.', effect: { type: 'keep', item: 'voucher' } }

/** 번호는 순서대로 1번부터다. */
export const CARDS: readonly Card[] = [
  { title: '장학금', text: '열심히 공부한 보람이 있습니다. 10만원을 받습니다.', effect: gain(10) },
  { title: '관광여행: 제주도', text: '제주도로 갑니다. 주인이 있으면 이용료를 냅니다.', effect: go('제주도') },
  { title: '병원비', text: '치료를 받았습니다. 5만원을 냅니다.', effect: lose(5) },
  { title: '특수 무전기', text: '가지고 있다가 무인도에서 쓰면 바로 나옵니다. 은행에 20만원에 팔 수도 있습니다.', effect: { type: 'keep', item: 'radio' } },
  { title: '이사', text: '뒤로 2칸 갑니다.', effect: { type: 'step', by: -2 } },
  { title: '생일 축하', text: '다른 플레이어 모두에게 축하금을 1천원씩 받습니다.', effect: { type: 'collect', each: 0.1 * MAN } },
  { title: '건물 수리비', text: '별장 하나에 3만원, 빌딩 6만원, 호텔 10만원씩 냅니다.', effect: upkeep(3, 6, 10) },
  { title: '항공여행', text: '콩코드여객기를 타고 타이베이로 갑니다. 여객기 주인이 있으면 이용료를 냅니다.', effect: { type: 'ride', via: tileNamed('콩코드여객기'), tile: tileNamed('타이베이') } },
  { title: '복권 당첨', text: '당첨금 20만원을 받습니다.', effect: gain(20) },
  voucher,
  { title: '무인도', text: '무인도로 곧장 갑니다. 출발지를 지나도 월급은 없습니다.', effect: { type: 'island' } },
  { title: '연금 혜택', text: '이번 달 연금 5만원을 받습니다.', effect: gain(5) },
  { title: '방범비', text: '별장 하나에 1만원, 빌딩 3만원, 호텔 5만원씩 냅니다.', effect: upkeep(1, 3, 5) },
  { title: '우주여행 초대권', text: '우주여행 칸으로 갑니다. 이번에는 콜롬비아호 요금을 내지 않습니다.', effect: { type: 'invite' } },
  { title: '해외 유학', text: '학비 10만원을 냅니다.', effect: lose(10) },
  { title: '관광여행: 부산', text: '부산으로 갑니다. 주인이 있으면 이용료를 냅니다.', effect: go('부산') },
  { title: '사회복지기금 배당', text: '사회복지기금접수처로 가서 모인 돈을 받습니다.', effect: { type: 'goto', tile: FUND } },
  { title: '자동차 경주 우승', text: '가장 먼저 들어왔습니다. 상금 10만원을 받습니다.', effect: gain(10) },
  { title: '반액 대매출', text: '가진 땅 가운데 가장 비싼 곳을 건물과 함께 은행에 반값으로 팝니다.', effect: { type: 'halfSale' } },
  { title: '고속도로', text: '출발지로 곧장 갑니다.', effect: { type: 'goto', tile: 0 } },
  { title: '과속 벌금', text: '너무 빨리 달렸습니다. 5만원을 냅니다.', effect: lose(5) },
  { title: '유람선 여행', text: '퀸 엘리자베스호를 타고 베이징으로 갑니다. 배 주인이 있으면 이용료를 냅니다.', effect: { type: 'ride', via: tileNamed('퀸 엘리자베스호'), tile: tileNamed('베이징') } },
  { title: '장기자랑', text: '솜씨를 뽐내세요. 다른 플레이어들이 보고 상금을 정합니다.', effect: { type: 'talent' } },
  { title: '이사', text: '뒤로 3칸 갑니다.', effect: { type: 'step', by: -3 } },
  { title: '노벨 평화상', text: '세계 평화에 힘쓴 상금으로 30만원을 받습니다.', effect: gain(30) },
  { title: '정기 종합소득세', text: '별장 하나에 3만원, 빌딩 10만원, 호텔 15만원씩 냅니다.', effect: upkeep(3, 10, 15) },
  { title: '세계일주 초대권', text: '한 바퀴를 돌아 제자리로 옵니다. 월급과 모인 사회복지기금을 받습니다.', effect: { type: 'tour' } },
  voucher,
  { title: '관광여행: 서울', text: '서울로 갑니다. 주인이 있으면 이용료를 냅니다.', effect: go('서울') },
]
/** 장기자랑에서 다른 플레이어가 한 사람당 줄 수 있는 상금 */
export const PRIZES = [0, 0.1 * MAN, 1 * MAN] as const
