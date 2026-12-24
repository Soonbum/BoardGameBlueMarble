import { DONATION, FLIGHT_FEE, ISLAND_TURNS, LOAN_UNIT, MAX_LOAN, RADIO_PRICE, SALARY, startCash } from '../game/engine'
import { won } from '../game/money'
import { Modal } from './Modal'

export function RulesDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="규칙" onClose={onClose}>
      <h3>1회전</h3>
      <ul>
        <li>2명이면 {won(startCash(2))}, 3명이나 4명이면 {won(startCash(3))}으로 시작합니다. 빈 땅은 내 말이 그 칸에 섰을 때만 살 수 있습니다.</li>
        <li>건물은 지을 수 없고, 남의 땅에 서도 이용료가 없습니다. 특수 땅은 시작 화면에서 고르면 1회전에도 이용료를 받습니다.</li>
        <li>&lsquo;1회전 종료 선언&rsquo;을 누르면 각자 출발지에 들어와 멈춥니다. 모두 들어오면 1회전이 끝나고, 차례로 땅마다 건물을 하나씩 살 수 있습니다.</li>
      </ul>
      <h3>2회전</h3>
      <ul>
        <li>남의 땅에 서면 이용료를 냅니다. 땅만 있으면 땅 이용료만, 건물이 있으면 건물 이용료만 냅니다. 빈 땅에 서면 2회전에도 살 수 있습니다.</li>
        <li>내 차례에는 건물을 몇 번이든 사고팔 수 있습니다. 팔 때는 반값입니다.</li>
        <li>한 명만 남으면 끝납니다. &lsquo;정산하고 끝내기&rsquo;를 누르면 현금, 땅값, 건물값을 더하고 빚을 빼서 순위를 가립니다.</li>
      </ul>
      <h3>돈과 대출</h3>
      <ul>
        <li>출발지에 닿거나 지나면 월급 {won(SALARY)}을 받습니다.</li>
        <li>{won(MAX_LOAN)}까지 빌릴 수 있습니다. 빚이 있으면 한 바퀴마다 월급에서 {won(LOAN_UNIT)}을 자동으로 갚습니다.</li>
        <li>이용료를 낼 때 대출하고 땅과 건물을 다 팔아도 모자라면 파산합니다. 열쇠나 사회복지기금은 모자라면 가진 돈만 냅니다.</li>
      </ul>
      <h3>주사위와 특수 칸</h3>
      <ul>
        <li>더블이면 한 번 더 굴리고, 세 번 이어지면 무인도로 갑니다.</li>
        <li>무인도: {ISLAND_TURNS}번 쉽니다. 더블이 나오면 한 번 더 굴려 그만큼 움직입니다. 특수 무전기를 쓰면 바로 나옵니다.</li>
        <li>콩코드여객기와 퀸 엘리자베스호: 열쇠를 뽑아 타게 되면 주인에게 이용료를 냅니다.</li>
        <li>특수 무전기는 은행 화면에서 다른 플레이어에게 {won(RADIO_PRICE)}에 팔 수 있습니다.</li>
        <li>사회복지기금: {won(DONATION)}을 냅니다. 사회복지기금접수처에 선 사람이 모인 돈을 모두 받습니다.</li>
        <li>우주여행: 다음 차례에 주사위 대신 원하는 칸으로 갑니다. 콜롬비아호에 다른 주인이 있으면 {won(FLIGHT_FEE)}을 냅니다. 떠나지 않고 주사위를 굴려도 됩니다.</li>
      </ul>
      <h3>시점</h3>
      <ul>
        <li>마우스: 왼쪽 끌기로 회전, 휠로 줌, 오른쪽 끌기로 이동</li>
        <li>터치: 한 손가락으로 회전, 두 손가락으로 줌과 이동</li>
        <li>칸을 누르면 땅값과 이용료를 볼 수 있습니다.</li>
      </ul>
    </Modal>
  )
}
