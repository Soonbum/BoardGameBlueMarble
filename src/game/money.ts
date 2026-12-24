/** 만원 단위 금액을 화면에 쓰는 말로 바꾼다. */
export const won = (amount: number) => (amount === 0 ? '0원' : `${amount.toLocaleString('ko-KR')}만원`)
