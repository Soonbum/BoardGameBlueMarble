/** 게임 안의 돈은 모두 1천원을 1로 센다. 소수가 생기지 않아 계산이 어긋나지 않는다. */
export const MAN = 10

/** 금액을 화면에 쓰는 말로 바꾼다. 예: 125 → 12만 5천원 */
export function won(amount: number): string {
  const man = Math.floor(amount / MAN)
  const rest = amount % MAN
  if (amount === 0) return '0원'
  if (rest === 0) return `${man.toLocaleString('ko-KR')}만원`
  return man === 0 ? `${rest}천원` : `${man.toLocaleString('ko-KR')}만 ${rest}천원`
}
