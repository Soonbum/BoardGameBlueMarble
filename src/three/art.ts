/** 땅마다 있는 그림. 가로 160, 세로 90 안에 코드로 직접 그린다. */
type Ctx = CanvasRenderingContext2D
export const ART_WIDTH = 160
export const ART_HEIGHT = 90

/** 짧게 쓰기 위한 붓 */
function brush(c: Ctx) {
  const fill = (color: string, draw: () => void) => {
    c.fillStyle = color
    c.beginPath()
    draw()
    c.fill()
  }
  const poly = (color: string, ...p: number[]) => fill(color, () => {
    c.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  })
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const oval = (color: string, x: number, y: number, rx: number, ry = rx) => fill(color, () => c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2))
  /** 바닥이 평평한 반원 지붕 */
  const dome = (color: string, x: number, y: number, rx: number, ry = rx) => fill(color, () => c.ellipse(x, y, rx, ry, 0, Math.PI, 0))
  /** 위가 둥근 문이나 창 */
  const arch = (color: string, x: number, y: number, w: number, h: number) => fill(color, () => {
    c.moveTo(x, y + h)
    c.lineTo(x, y + w / 2)
    c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0)
    c.lineTo(x + w, y + h)
  })
  const line = (color: string, width: number, ...p: number[]) => {
    c.strokeStyle = color
    c.lineWidth = width
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(p[0], p[1])
    if (p.length === 6) c.quadraticCurveTo(p[2], p[3], p[4], p[5])
    else for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.stroke()
  }
  const sky = (top: string, bottom: string) => {
    const g = c.createLinearGradient(0, 0, 0, ART_HEIGHT)
    g.addColorStop(0, top)
    g.addColorStop(1, bottom)
    c.fillStyle = g
    c.fillRect(0, 0, ART_WIDTH, ART_HEIGHT)
  }
  const windows = (color: string, x: number, y: number, cols: number, rows: number, dx: number, dy: number, w = 2.5, h = 3.5) => {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) rect(color, x + i * dx, y + j * dy, w, h)
  }
  const palm = (x: number, y: number, h: number) => {
    line('#6b4a2e', 3, x, y, x + 3, y - h / 2, x + 1, y - h)
    for (const [dx, dy] of [[-15, 3], [-11, -7], [2, -11], [14, -6], [16, 5]]) line('#2f7d4a', 3.5, x + 1, y - h, x + dx * 0.6, y - h + dy - 4, x + dx, y - h + dy + 3)
  }
  return { c, fill, poly, rect, oval, dome, arch, line, sky, windows, palm }
}
type Brush = ReturnType<typeof brush>

const ART: Record<string, (b: Brush) => void> = {
  // 구름 위로 솟는 세모 날개 여객기
  콩코드여객기: ({ sky, oval, fill, c, poly, line }) => {
    sky('#2f6fc4', '#ffd9b8')
    oval('#fff1c4', 134, 62, 11)
    for (const [x, y, w] of [[24, 78, 34], [84, 84, 44], [146, 80, 26], [30, 16, 16]]) oval('#ffffff', x, y, w, w * 0.22)
    c.save()
    c.translate(78, 44)
    c.rotate(-0.24)
    poly('#c3ced6', 26, 0, -34, -20, -44, -20, -34, 0)
    fill('#fbf6e8', () => {
      c.moveTo(-64, 0)
      c.quadraticCurveTo(-30, -7, 30, -5)
      c.lineTo(50, -2)
      c.lineTo(74, 6)
      c.quadraticCurveTo(40, 6, 20, 5)
      c.lineTo(-40, 5)
      c.quadraticCurveTo(-54, 4, -64, 0)
    })
    poly('#e2553d', -58, -1, -58, -22, -50, -22, -30, -4)
    poly('#dfe6ea', 34, 3, -30, 27, -44, 27, -36, 3)
    for (const x of [-34, -24]) line('#51626e', 4, x, 20, x + 13, 16)
    for (let x = -24; x < 34; x += 7) oval('#2f5468', x, -1.5, 1.5, 1.8)
    poly('#2f5468', 42, -3, 50, -2, 54, 0, 44, 0)
    c.restore()
  },
  // 굴뚝이 둘인 커다란 유람선
  '퀸 엘리자베스호': ({ sky, oval, poly, rect, windows, line }) => {
    sky('#f29a6b', '#ffe9bf')
    oval('#fff6d6', 128, 30, 13)
    rect('#24668c', 0, 62, 160, 28)
    for (const [x, y, w] of [[108, 14, 12], [122, 9, 9], [76, 15, 11], [90, 9, 8]]) oval('#fff3e2', x, y, w, w * 0.45)
    rect('#fbf6e8', 40, 40, 86, 12)
    rect('#fbf6e8', 50, 31, 66, 10)
    rect('#fbf6e8', 46, 24, 14, 10)
    rect('#2f5468', 47, 26, 12, 3)
    for (const x of [70, 94]) {
      poly('#d9483b', x, 31, x + 3, 13, x + 13, 13, x + 13, 31)
      poly('#26323c', x + 2.3, 17, x + 3, 13, x + 13, 13, x + 13, 17)
    }
    windows('#4b86a6', 54, 34, 10, 1, 6.2, 0, 3, 3)
    windows('#4b86a6', 44, 44, 13, 1, 6.3, 0, 3, 3)
    line('#26323c', 1.5, 34, 50, 34, 22)
    poly('#1f3247', 12, 50, 138, 50, 130, 74, 30, 74)
    poly('#b8412f', 27, 69, 131.7, 69, 130, 74, 30, 74)
    windows('#ffe7a8', 38, 56, 14, 1, 6.6, 0, 2.5, 2.5)
    line('#ffffff', 2.5, 18, 76, 80, 72, 142, 76)
    for (const [x, y] of [[8, 84], [66, 85], [124, 83]]) line('#8ec8dc', 2, x, y, x + 8, y - 4, x + 18, y)
  },
  // 지구 위를 나는 우주왕복선
  콜롬비아호: ({ sky, oval, poly, fill, c, rect }) => {
    sky('#0f1d3d', '#23407c')
    for (let i = 0; i < 26; i++) oval('#fff4d0', (i * 61) % 160, (i * 37) % 62, i % 4 ? 0.7 : 1.3)
    oval('#e8dcc0', 136, 20, 9)
    oval('#d0c2a2', 133, 18, 2)
    oval('#2d8fc4', 80, 176, 116, 104)
    for (const [x, y, rx] of [[40, 86, 18], [92, 80, 22], [132, 88, 14]]) oval('#66ad6a', x, y, rx, 5)
    c.save()
    c.translate(74, 42)
    c.rotate(-0.3)
    poly('#f7a934', -44, -6, -66, 0, -44, 6)
    poly('#cfd8de', 8, 2, -22, 26, -42, 26, -36, 2)
    poly('#26323c', -22, 26, -42, 26, -41, 22, -17, 22)
    fill('#fbf8f0', () => {
      c.moveTo(-42, -9)
      c.lineTo(26, -9)
      c.quadraticCurveTo(46, -7, 52, 3)
      c.quadraticCurveTo(46, 9, 30, 9)
      c.lineTo(-42, 9)
    })
    fill('#26323c', () => {
      c.moveTo(52, 3)
      c.quadraticCurveTo(46, 9, 30, 9)
      c.lineTo(-42, 9)
      c.lineTo(-42, 6)
      c.lineTo(30, 5)
    })
    poly('#e6ebee', -42, -9, -48, -30, -36, -30, -20, -9)
    poly('#26323c', 28, -6, 38, -5, 42, -1, 30, -1)
    rect('#d5dde2', -14, -9, 34, 2)
    rect('#51626e', -46, -7, 5, 5)
    rect('#51626e', -46, 1, 5, 5)
    c.restore()
  },
  // 사막의 피라미드와 강가 야자수
  카이로: ({ sky, oval, poly, rect, palm }) => {
    sky('#f4a24e', '#ffe7b0')
    oval('#fff5cf', 128, 22, 11)
    rect('#dcae63', 0, 62, 160, 28)
    for (const [x, y, w] of [[56, 14, 46], [104, 30, 32], [134, 42, 20]]) {
      poly('#e2b56a', x - w, 70, x, y, x + w, 70)
      poly('#b98743', x, y, x + w, 70, x + w * 0.25, 70)
    }
    rect('#3f93a5', 0, 78, 160, 12)
    palm(14, 80, 34)
    palm(146, 80, 26)
  },
  // 돔과 첨탑이 늘어선 해협
  이스탄불: ({ sky, rect, dome, poly, line, windows }) => {
    sky('#5b7fc0', '#ffc79a')
    for (const x of [22, 48, 112, 138]) {
      rect('#efe4d2', x, 22, 5, 44)
      poly('#5a6f86', x - 1, 22, x + 6, 22, x + 2.5, 6)
      rect('#d9cbb4', x - 1.5, 36, 8, 3)
    }
    rect('#e6d8c2', 40, 48, 80, 20)
    dome('#7f95aa', 80, 48, 26, 26)
    dome('#91a6b9', 52, 52, 11, 10)
    dome('#91a6b9', 108, 52, 11, 10)
    line('#e8b93c', 2, 80, 22, 80, 14)
    windows('#7d6a55', 47, 56, 9, 1, 7.6, 0, 3.5, 8)
    rect('#2c6f96', 0, 67, 160, 23)
    poly('#fbf6e6', 22, 80, 66, 80, 60, 86, 28, 86)
    rect('#fbf6e6', 34, 74, 20, 6)
    rect('#d9483b', 42, 68, 5, 6)
  },
  // 언덕 위 신전
  아테네: ({ sky, poly, rect, oval }) => {
    sky('#3d95d6', '#e8f3f2')
    oval('#fff3c4', 26, 20, 9)
    poly('#c9b283', 0, 78, 26, 58, 134, 56, 160, 74, 160, 90, 0, 90)
    rect('#efe6d0', 34, 54, 92, 5)
    for (let x = 38; x < 122; x += 11.4) rect('#fbf6e8', x, 30, 6, 24)
    rect('#efe6d0', 34, 25, 92, 6)
    poly('#fbf6e8', 32, 25, 128, 25, 80, 8)
    poly('#d9c9a4', 46, 22, 114, 22, 80, 11)
    for (const [x, y] of [[12, 74], [28, 80], [132, 78], [150, 82]]) oval('#6d8f4e', x, y, 9, 7)
  },
  // 화산섬과 돌하르방, 유채꽃
  제주도: ({ sky, poly, rect, oval, line }) => {
    sky('#58b0e0', '#e4f4f5')
    poly('#5f9468', 0, 62, 52, 28, 66, 26, 74, 30, 88, 26, 100, 29, 160, 60, 160, 70, 0, 70)
    rect('#2b8fae', 0, 58, 160, 12)
    rect('#f2c832', 0, 68, 160, 22)
    for (let i = 0; i < 26; i++) oval(i % 3 ? '#ffe37a' : '#7fa046', (i * 37) % 160, 71 + ((i * 13) % 18), 2.4)
    rect('#6b6d70', 108, 46, 26, 36)
    oval('#6b6d70', 121, 40, 12, 14)
    oval('#55575a', 121, 28, 14, 6)
    for (const x of [116, 126]) oval('#3c3e41', x, 39, 2.6)
    line('#3c3e41', 2, 121, 42, 121, 47)
    line('#4a4c4f', 4, 111, 62, 125, 60)
    line('#4a4c4f', 4, 131, 70, 117, 68)
  },
  // 분수 광장과 흰 궁전
  마드리드: ({ sky, rect, windows, dome, poly, oval, line }) => {
    sky('#4f9fd6', '#ffe3b5')
    rect('#efe3cb', 20, 34, 120, 40)
    for (const x of [20, 70, 120]) {
      rect('#e3d3b4', x, 26, 20, 48)
      poly('#5d6b78', x - 1, 26, x + 21, 26, x + 16, 17, x + 4, 17)
    }
    dome('#5d6b78', 80, 18, 8, 9)
    windows('#7b6a55', 25, 40, 14, 2, 8.3, 14, 4, 8)
    rect('#d8c49a', 0, 73, 160, 17)
    oval('#bcae93', 80, 82, 34, 6)
    oval('#5fb4cc', 80, 81, 29, 4)
    for (const d of [-22, -12, 12, 22]) line('#d8f2f7', 2, 80, 62, 80 + d * 0.6, 58, 80 + d, 80)
    rect('#bcae93', 78, 64, 4, 16)
  },
  // 빌딩 숲과 케이블 다리
  상파울루: ({ sky, rect, windows, line, poly }) => {
    sky('#45a8c4', '#f8e6a8')
    for (const [x, h, w, color] of [[4, 34, 16, '#d8c9a8'], [22, 48, 13, '#8fb3a6'], [37, 30, 17, '#c98b63'], [104, 44, 15, '#8fb3a6'], [121, 32, 16, '#d8c9a8'], [139, 50, 15, '#c98b63']] as const) {
      rect(color, x, 72 - h, w, h)
      windows('#3f5a62', x + 3, 76 - h, Math.floor((w - 2) / 5), Math.floor((h - 4) / 7), 5, 7, 2.5, 3)
    }
    rect('#4f8f58', 0, 70, 160, 8)
    line('#f4f1e6', 5, 68, 78, 90, 12)
    line('#f4f1e6', 5, 92, 78, 70, 12)
    for (let i = 0; i < 6; i++) {
      line('#f2c23a', 1, 72 + i, 18 + i * 6, 8 + i * 9, 68)
      line('#f2c23a', 1, 88 - i, 18 + i * 6, 152 - i * 9, 68)
    }
    poly('#5b6468', 0, 66, 160, 66, 160, 71, 0, 71)
    rect('#3f7f86', 0, 78, 160, 12)
  },
  // 오벨리스크와 색색의 양철집
  부에노스아이레스: ({ sky, rect, poly, windows }) => {
    sky('#7cc0e8', '#f6f1dc')
    poly('#ffffff', 74, 72, 86, 72, 83, 16, 80, 6, 77, 16)
    poly('#d6dade', 80, 6, 83, 16, 86, 72, 80, 72)
    const houses = [[0, 32, '#2f86c4'], [24, 40, '#f0b72f'], [48, 30, '#d9503f'], [90, 36, '#3f9f72'], [114, 44, '#e87f3a'], [138, 34, '#8a5cab']] as const
    for (const [x, h, color] of houses) {
      const w = x === 48 ? 24 : 23
      rect(color, x, 78 - h, w, h)
      rect('#fbf3e0', x, 78 - h, w, 3)
      windows('#fbf3e0', x + 4, 86 - h, 2, 1, 9, 0, 6, 9)
      rect('#45342c', x + 8, 64, 7, 14)
    }
    rect('#a59a88', 0, 78, 160, 12)
    for (let x = 6; x < 160; x += 20) rect('#ffffff', x, 83, 10, 2)
  },
  // 단풍과 강변의 시계탑 의사당
  오타와: ({ sky, rect, poly, windows, oval }) => {
    sky('#6aa9d6', '#fbe9cf')
    rect('#b79f7a', 36, 44, 88, 26)
    poly('#4d8a74', 34, 44, 126, 44, 118, 34, 42, 34)
    rect('#c4ac86', 72, 18, 16, 52)
    poly('#4d8a74', 71, 18, 89, 18, 80, -2)
    oval('#fffaf0', 80, 26, 5)
    windows('#5e4d38', 41, 50, 4, 1, 7.6, 0, 3.5, 10)
    windows('#5e4d38', 92, 50, 4, 1, 7.6, 0, 3.5, 10)
    poly('#6f8a58', 0, 66, 160, 66, 160, 78, 0, 78)
    for (const [x, y, color] of [[8, 58, '#d9482f'], [24, 64, '#ee8a2c'], [136, 64, '#ee8a2c'], [152, 57, '#d9482f'], [50, 72, '#e2632e'], [110, 72, '#d9482f']] as const) oval(color, x, y, 12, 10)
    rect('#33789a', 0, 78, 160, 12)
  },
  // 강이 감싼 옛 시가와 시계탑, 알프스
  베른: ({ sky, poly, rect, oval, windows }) => {
    sky('#66aede', '#eef5f3')
    poly('#91a9bf', 0, 48, 22, 22, 44, 42, 70, 14, 98, 44, 124, 20, 160, 46, 160, 60, 0, 60)
    for (const [x, y] of [[22, 22], [70, 14], [124, 20]]) poly('#ffffff', x, y, x - 9, y + 11, x, y + 8, x + 9, y + 11)
    for (const x of [4, 26, 48, 96, 118, 140]) {
      rect('#d9cfae', x, 52, 20, 22)
      poly('#b4553a', x - 2, 52, x + 22, 52, x + 10, 41)
      windows('#6f6248', x + 4, 57, 2, 1, 8, 0, 4, 7)
    }
    rect('#cfc29a', 72, 30, 20, 46)
    poly('#a3432f', 69, 30, 95, 30, 82, 8)
    oval('#2f4f7a', 82, 40, 7)
    oval('#e8b93c', 82, 40, 3)
    rect('#6e5a40', 77, 62, 10, 14)
    rect('#3f9a92', 0, 75, 160, 15)
  },
  // 네 마리 말이 선 개선문과 송신탑
  베를린: ({ sky, rect, oval, line, poly }) => {
    sky('#7896b8', '#fbdcb8')
    rect('#aeb8bf', 134, 24, 5, 46)
    oval('#c3ccd2', 136.5, 24, 8)
    line('#d9483b', 2, 136.5, 16, 136.5, 1)
    rect('#d8c092', 24, 32, 92, 11)
    rect('#e6d2a8', 30, 24, 80, 9)
    for (let x = 28; x < 112; x += 15.6) rect('#e6d2a8', x, 43, 7, 31)
    for (const x of [58, 65, 72, 79]) {
      oval('#5f8f7c', x, 18, 4, 3)
      line('#5f8f7c', 1.5, x - 2, 18, x - 2, 24)
      line('#5f8f7c', 1.5, x + 2, 18, x + 2, 24)
      line('#5f8f7c', 2, x + 3, 17, x + 5, 11)
    }
    poly('#5f8f7c', 52, 24, 56, 10, 60, 24)
    rect('#b9ab93', 0, 73, 160, 17)
    for (const x of [6, 150]) oval('#6d9152', x, 62, 14, 13)
  },
  // 색색 집이 늘어선 항구
  코펜하겐: ({ sky, rect, poly, windows, line }) => {
    sky('#86c3e2', '#f4f1e2')
    const houses = [['#e2a23a', 40], ['#c94f42', 46], ['#3f7fa6', 42], ['#f0d58c', 50], ['#d9775c', 44], ['#5f9f8a', 48], ['#efe6d4', 41]] as const
    houses.forEach(([color, h], i) => {
      const x = i * 23
      rect(color, x, 70 - h, 23, h)
      poly('#7a3f33', x, 70 - h, x + 23, 70 - h, x + 11.5, 59 - h)
      windows('#fbf6e8', x + 3.5, 75 - h, 3, 3, 6, 11, 4, 6)
    })
    rect('#9a8f7f', 0, 69, 160, 4)
    rect('#2f7596', 0, 73, 160, 17)
    for (const x of [44, 116]) {
      poly('#6b3b26', x - 22, 74, x + 22, 74, x + 16, 82, x - 16, 82)
      line('#4a2d1b', 2.5, x, 74, x, 24)
      line('#4a2d1b', 1, x, 26, x - 20, 73)
      line('#4a2d1b', 1, x, 26, x + 20, 73)
    }
  },
  // 물가의 벽돌 시청 탑
  스톡홀름: ({ sky, rect, poly, windows, oval, line }) => {
    sky('#5f8fc4', '#ffd9a8')
    for (const [x, h, color] of [[78, 24, '#d9a24a'], [96, 30, '#c9694a'], [114, 26, '#e6cf9c'], [132, 32, '#b9573f'], [150, 25, '#d9a24a']] as const) {
      rect(color, x, 66 - h, 18, h)
      poly('#4f5a60', x, 66 - h, x + 18, 66 - h, x + 9, 58 - h)
      windows('#fbf3e0', x + 3, 71 - h, 3, 2, 5, 9, 2.6, 5)
    }
    rect('#a5523a', 20, 44, 60, 22)
    windows('#5e2c20', 40, 49, 5, 1, 7.6, 0, 3.5, 12)
    rect('#b35c42', 18, 18, 18, 48)
    rect('#5f9f8a', 20, 11, 14, 7)
    poly('#5f9f8a', 22, 11, 32, 11, 27, 3)
    for (const x of [22.5, 27, 31.5]) oval('#e8b93c', x, 3, 1.5)
    windows('#5e2c20', 22, 24, 2, 3, 7, 12, 3, 6)
    rect('#24648a', 0, 66, 160, 24)
    line('#f7c793', 1.5, 20, 74, 60, 74)
    line('#f7c793', 1.5, 90, 80, 138, 80)
  },
  // 철탑과 강변
  파리: ({ sky, rect, poly, line, fill, c, oval }) => {
    sky('#8fb6e0', '#ffd8c4')
    for (const x of [0, 24, 112, 136]) {
      rect('#ece0c8', x, 50, 24, 24)
      poly('#6d7a88', x, 50, x + 24, 50, x + 21, 41, x + 3, 41)
      for (const d of [4, 11, 18]) rect('#6f6a60', x + d, 56, 3, 9)
    }
    fill('#7a5a44', () => {
      c.moveTo(54, 76)
      c.quadraticCurveTo(74, 52, 78.5, 6)
      c.lineTo(81.5, 6)
      c.quadraticCurveTo(86, 52, 106, 76)
      c.lineTo(94, 76)
      c.quadraticCurveTo(80, 54, 66, 76)
    })
    rect('#5e4333', 67, 50, 26, 4)
    rect('#5e4333', 73, 34, 14, 3)
    line('#7a5a44', 1.5, 80, 6, 80, 0)
    for (const [a, b] of [[40, 46], [56, 64]]) line('#d9b48c', 1, 76 - (b - 40) / 3, b, 84, a)
    for (const x of [16, 42, 118, 144]) oval('#5f8f55', x, 74, 11, 7)
    rect('#4f8aa8', 0, 78, 160, 12)
  },
  // 석양의 만과 지프니
  마닐라: ({ sky, oval, rect, line, windows, palm, fill, c }) => {
    sky('#e8567a', '#ffcf7a')
    oval('#fff0b0', 100, 50, 17)
    rect('#8a4f86', 0, 50, 160, 14)
    for (const y of [54, 59]) line('#ffd58a', 1.5, 86, y, 114, y)
    rect('#6d6a70', 0, 64, 160, 26)
    palm(18, 70, 48)
    palm(146, 70, 40)
    fill('#e9ecef', () => c.roundRect(36, 44, 74, 30, 5))
    rect('#2f6fc0', 36, 62, 74, 4)
    rect('#f2c23a', 36, 58, 74, 3)
    rect('#d9402f', 34, 42, 72, 4)
    windows('#3b5668', 42, 48, 5, 1, 10.5, 0, 8, 8)
    fill('#d9402f', () => c.roundRect(106, 56, 20, 18, 4))
    oval('#fff6cf', 123, 63, 2.5)
    for (const x of [52, 112]) oval('#25272b', x, 76, 6.5)
  },
  // 파도와 화산, 꽃목걸이 빛깔 해변
  하와이: ({ sky, poly, rect, line, oval, palm }) => {
    sky('#36b3dd', '#fdf0c4')
    poly('#4f8c6a', 40, 58, 66, 26, 82, 24, 94, 34, 118, 30, 160, 52, 160, 60, 40, 60)
    rect('#1593b0', 0, 56, 160, 20)
    line('#ffffff', 3, 0, 66, 24, 56, 46, 66)
    line('#ffffff', 2, 64, 68, 84, 62, 104, 68)
    poly('#f4deb0', 0, 82, 60, 72, 160, 74, 160, 90, 0, 90)
    poly('#e2553d', 104, 82, 108, 40, 114, 40, 118, 82)
    rect('#ffd05a', 106, 56, 10, 4)
    palm(22, 84, 52)
    palm(142, 84, 44)
    for (const [x, y] of [[58, 82], [70, 85], [84, 80]]) for (let i = 0; i < 5; i++) oval('#f06a9a', x + Math.cos(i * 1.257) * 3, y + Math.sin(i * 1.257) * 2.6, 2.2)
  },
  // 옥상이 배처럼 이어진 세 탑과 큰 나무 정원
  싱가포르: ({ sky, rect, poly, oval, line, windows }) => {
    sky('#2f4f92', '#f7a07a')
    for (const x of [62, 88, 114]) {
      poly('#dfe6ea', x, 70, x + 3, 26, x + 13, 26, x + 16, 70)
      windows('#6f8fa6', x + 4.5, 31, 2, 6, 5, 6, 2.5, 3)
    }
    poly('#f3f5f4', 54, 24, 140, 20, 134, 28, 60, 28)
    for (const [x, h] of [[14, 40], [34, 52], [48, 34]]) {
      line('#8a3f78', 4, x, 72, x, 72 - h)
      for (const d of [-11, -5, 5, 11]) line('#b0559a', 1.5, x, 78 - h, x + d * 0.4, 74 - h, x + d, 66 - h)
      oval('#4f9f6a', x, 66 - h, 12, 3)
    }
    rect('#3f7f58', 0, 68, 160, 6)
    rect('#1f4f7c', 0, 74, 160, 16)
    for (const x of [66, 92, 118]) line('#ffc79a', 1.5, x, 81, x + 10, 81)
  },
  // 산등성이의 긴 성벽
  베이징: ({ sky, poly, rect, line, arch }) => {
    sky('#e98f5a', '#ffe9c0')
    poly('#8aa08a', 0, 50, 30, 28, 66, 46, 104, 18, 140, 40, 160, 30, 160, 90, 0, 90)
    poly('#5f8560', 0, 72, 40, 52, 84, 66, 130, 40, 160, 54, 160, 90, 0, 90)
    line('#c9ab7c', 8, 0, 74, 40, 54)
    line('#c9ab7c', 8, 40, 54, 84, 68)
    line('#c9ab7c', 8, 84, 68, 130, 42)
    line('#c9ab7c', 8, 130, 42, 164, 58)
    for (let i = 0; i < 9; i++) {
      rect('#e0c596', 2 + i * 4.6, 66 - i * 2.2, 2.6, 4)
      rect('#e0c596', 86 + i * 5, 61 - i * 2.8, 2.6, 4)
    }
    for (const [x, y] of [[32, 34], [120, 22]]) {
      rect('#c9ab7c', x, y, 20, 24)
      for (const d of [0, 6, 12, 17]) rect('#e0c596', x + d, y - 4, 3.5, 5)
      arch('#6b5236', x + 7, y + 8, 6, 9)
    }
  },
  // 대나무 마디 같은 고층 탑
  타이베이: ({ sky, poly, rect, line, windows, oval }) => {
    sky('#4b86c6', '#ffe0c2')
    poly('#6c9a72', 0, 60, 34, 40, 66, 54, 104, 38, 160, 58, 160, 74, 0, 74)
    for (let i = 0; i < 6; i++) {
      const y = 60 - i * 8
      poly('#3f8f92', 72, y, 88, y, 91, y - 8, 69, y - 8)
      rect('#8fd0cc', 69, y - 8, 22, 1.5)
    }
    poly('#357a7e', 68, 74, 92, 74, 88, 60, 72, 60)
    rect('#3f8f92', 76, 6, 8, 6)
    line('#dfeceb', 1.6, 80, 6, 80, 0)
    for (const [x, h, color] of [[8, 18, '#e3cfa8'], [26, 26, '#c98a6a'], [44, 16, '#d9dfe2'], [100, 22, '#d9dfe2'], [120, 28, '#e3cfa8'], [140, 18, '#c98a6a']] as const) {
      rect(color, x, 76 - h, 17, h)
      windows('#5b6a74', x + 3, 79 - h, 3, Math.floor(h / 8), 4.6, 7, 2.6, 4)
    }
    rect('#7a7f80', 0, 75, 160, 15)
    for (const x of [30, 74, 118]) oval('#d9402f', x, 82, 4.5, 5.5)
    line('#5b3a2e', 1, 0, 77, 160, 77)
  },
  // 눈 덮인 산과 붉은 전파탑, 벚꽃
  도쿄: ({ sky, poly, rect, line, oval, windows }) => {
    sky('#6fa8de', '#ffdfe0')
    poly('#7189b0', 4, 70, 48, 22, 60, 22, 106, 70)
    poly('#ffffff', 48, 22, 60, 22, 72, 35, 64, 33, 57, 40, 49, 33, 38, 35)
    for (const [x, h] of [[88, 18], [100, 26], [138, 24], [148, 16]]) {
      rect('#d5dde4', x, 74 - h, 12, h)
      windows('#6f8494', x + 2.5, 77 - h, 2, Math.floor(h / 7), 4.5, 6, 2.5, 3)
    }
    line('#e0492f', 3, 114, 74, 124, 28)
    line('#e0492f', 3, 134, 74, 124, 28)
    line('#e0492f', 2.5, 124, 28, 124, 6)
    for (const [y, w] of [[62, 15], [50, 10], [40, 7]]) line('#e0492f', 1.5, 124 - w / 2 - 1, y, 124 + w / 2 + 1, y)
    rect('#ffffff', 118, 44, 12, 5)
    rect('#8aa56a', 0, 73, 160, 17)
    for (const [x, y, r] of [[8, 60, 13], [24, 68, 11], [40, 76, 9], [152, 72, 11]]) {
      rect('#6b4a34', x - 1, y, 2.5, 18)
      oval('#f6b3c6', x, y, r, r * 0.8)
      oval('#fbd0dc', x - 3, y - 3, r * 0.55, r * 0.45)
    }
  },
  // 비탈길을 오르는 노란 전차
  리스본: ({ sky, rect, poly, windows, fill, c, line, oval }) => {
    sky('#58aede', '#e3f2f3')
    const houses = [[0, '#f2b8a0', 60], [34, '#fbf3e0', 52], [68, '#8cc3cf', 58], [102, '#f6d98b', 50], [134, '#e79c86', 62]] as const
    for (const [x, color, h] of houses) {
      rect(color, x, 84 - h, 34, h)
      poly('#c4553a', x - 1, 84 - h, x + 35, 84 - h, x + 30, 77 - h, x + 4, 77 - h)
      windows('#3f6b82', x + 5, 91 - h, 3, 2, 10, 14, 5, 8)
    }
    poly('#9b958c', 0, 84, 160, 72, 160, 90, 0, 90)
    c.save()
    c.translate(76, 60)
    c.rotate(-0.075)
    fill('#f4b81f', () => c.roundRect(-34, -20, 68, 38, 5))
    rect('#fffaf0', -34, -20, 68, 15)
    windows('#2f5468', -30, -17, 5, 1, 12.4, 0, 9.5, 11)
    rect('#8a4a22', -34, 9, 68, 3)
    oval('#fff6cf', 30, 4, 2.6)
    for (const x of [-20, 20]) oval('#3b3b40', x, 19, 5)
    line('#3b3b40', 1.5, 0, -20, 10, -34)
    c.restore()
    line('#4b5258', 1, 0, 32, 160, 20)
  },
  // 시계탑과 빨간 이층 버스
  런던: ({ sky, rect, poly, windows, oval, line, arch }) => {
    sky('#7f9fb8', '#f3dcc0')
    rect('#c9a870', 0, 44, 106, 34)
    for (let x = 2; x < 104; x += 13) {
      poly('#a98a56', x, 44, x + 8, 44, x + 4, 34)
      arch('#7a6240', x + 1, 52, 6, 18)
    }
    rect('#d6b67c', 106, 24, 20, 54)
    rect('#c9a870', 104, 14, 24, 21)
    oval('#fffaf0', 116, 25, 8)
    line('#2c3440', 1.5, 116, 25, 116, 19)
    line('#2c3440', 1.5, 116, 25, 120, 27)
    poly('#46586a', 103, 14, 129, 14, 116, -4)
    windows('#7a6240', 110, 42, 3, 3, 5, 11, 2.5, 7)
    rect('#6d7478', 0, 77, 160, 13)
    rect('#cf2f2b', 26, 46, 52, 34)
    rect('#a82320', 26, 62, 52, 3)
    windows('#d8ecf2', 30, 50, 5, 1, 9.4, 0, 7.5, 9)
    windows('#d8ecf2', 30, 66, 4, 1, 9.4, 0, 7.5, 7)
    for (const x of [37, 67]) oval('#2a2d33', x, 81, 5)
  },
  // 반쯤 무너진 원형 경기장과 우산소나무
  로마: ({ sky, rect, arch, line, oval, fill, c }) => {
    sky('#f0a56b', '#ffe9c4')
    rect('#a9a05e', 0, 74, 160, 16)
    fill('#d9b080', () => {
      c.moveTo(24, 78)
      c.lineTo(24, 26)
      c.quadraticCurveTo(66, 14, 94, 24)
      c.lineTo(98, 36)
      c.lineTo(112, 40)
      c.lineTo(116, 54)
      c.lineTo(134, 58)
      c.lineTo(134, 78)
    })
    for (const [y, end] of [[30, 90], [46, 106], [62, 126]]) for (let x = 29; x < end; x += 12) arch('#84583a', x, y, 7, 11)
    for (const [y, end] of [[43, 111], [59, 133]]) line('#b98a5c', 2, 25, y, end, y)
    for (const [x, h] of [[12, 34], [148, 42]]) {
      line('#6b4a2e', 3, x, 82, x, 82 - h)
      oval('#4d7a3f', x, 80 - h, 15, 6)
      oval('#5c8c4a', x + 2, 76 - h, 10, 5)
    }
  },
  // 항구의 흰 조개 지붕 공연장과 아치 다리
  시드니: ({ sky, rect, fill, c, line, poly }) => {
    sky('#3f9ddb', '#d9f0f7')
    line('#54636e', 4, 0, 58, 38, 8, 82, 58)
    line('#54636e', 2, 0, 50, 160, 50)
    for (let x = 12; x < 74; x += 10) line('#54636e', 1, x, 58 - 50 * (1 - ((x - 41) / 41) ** 2) * 0.5, x, 50)
    rect('#1f7fa8', 0, 62, 160, 28)
    rect('#c9a583', 62, 60, 90, 9)
    for (const [x, w, h] of [[70, 26, 30], [88, 30, 42], [110, 24, 30], [128, 18, 20]]) {
      fill('#ffffff', () => {
        c.moveTo(x, 60)
        c.quadraticCurveTo(x + 2, 60 - h * 0.8, x + w, 60 - h)
        c.quadraticCurveTo(x + w * 0.8, 60 - h * 0.35, x + w * 0.9, 60)
      })
      line('#c5d3da', 1, x + 3, 59, x + w * 0.4, 60 - h * 0.62, x + w - 1, 61 - h)
    }
    poly('#ffffff', 26, 78, 26, 66, 38, 78)
    poly('#d9483b', 18, 79, 42, 79, 38, 84, 22, 84)
    line('#9fd6e6', 1.5, 76, 78, 118, 78)
  },
  // 횃불을 든 여신상과 고층 건물
  뉴욕: ({ sky, rect, windows, poly, oval, line }) => {
    sky('#2f4f86', '#ffb58a')
    const towers = [[52, 30, 16, '#51658c'], [66, 44, 14, '#3d5078'], [98, 38, 16, '#5d739b'], [112, 50, 15, '#33456b'], [128, 34, 16, '#51658c'], [144, 42, 16, '#3d5078']] as const
    for (const [x, h, w, color] of towers) {
      rect(color, x, 74 - h, w, h)
      windows('#ffdf8c', x + 3, 78 - h, Math.floor((w - 3) / 5), Math.floor((h - 4) / 7), 5, 7, 2, 3)
    }
    rect('#1f2d4c', 80, 24, 18, 50)
    rect('#1f2d4c', 84, 14, 10, 11)
    line('#e6ecf4', 1.6, 89, 14, 89, 2)
    windows('#ffdf8c', 83, 28, 3, 6, 5, 7, 2, 3)
    rect('#2a5d80', 0, 74, 160, 16)
    rect('#b9a98a', 17, 62, 22, 16)
    poly('#6fb3a0', 21, 62, 35, 62, 32, 32, 24, 32)
    line('#6fb3a0', 4, 32, 36, 40, 26, 41, 16)
    oval('#ffd05a', 41, 12, 3, 4)
    oval('#6fb3a0', 28, 27, 4.5)
    for (const x of [21, 25, 28, 31, 35]) line('#6fb3a0', 1.3, 28, 24, x, 17)
    line('#f7b98a', 1.5, 58, 80, 92, 80)
    line('#f7b98a', 1.5, 104, 85, 140, 85)
  },
  // 바다 위 현수교와 갈매기
  부산: ({ sky, rect, line, poly, windows, oval }) => {
    sky('#3a86c8', '#ffd9b0')
    poly('#6a8f78', 0, 56, 26, 42, 56, 54, 56, 64, 0, 64)
    for (const [x, h] of [[110, 28], [122, 38], [134, 32], [146, 24]]) {
      rect('#dfe9ee', x, 60 - h, 10, h)
      windows('#6f9bb3', x + 2, 63 - h, 2, Math.floor(h / 7), 4, 6, 2, 3)
    }
    rect('#1f6f9c', 0, 58, 160, 32)
    rect('#f4f6f5', 0, 56, 160, 4)
    for (const x of [44, 104]) {
      rect('#ffffff', x - 3, 20, 3, 56)
      rect('#ffffff', x + 3, 20, 3, 56)
      rect('#ffffff', x - 3, 34, 9, 3)
    }
    line('#ffffff', 2, 45, 22, 75, 74, 105, 22)
    line('#ffffff', 2, 45, 22, 24, 50, 0, 55)
    line('#ffffff', 2, 105, 22, 128, 50, 160, 55)
    for (const x of [56, 66, 76, 86, 96]) line('#ffffff', 1, x, 26 + 22 * (1 - ((x - 75) / 30) ** 2), x, 57)
    for (const [x, y] of [[20, 74], [70, 80], [122, 73]]) line('#9fd6e6', 2, x, y, x + 7, y - 5, x + 16, y)
    for (const [x, y] of [[72, 14], [88, 22]]) {
      line('#ffffff', 2, x - 8, y - 4, x - 3, y - 5, x, y)
      line('#ffffff', 2, x, y, x + 3, y - 5, x + 8, y - 4)
    }
    oval('#fff1c4', 20, 18, 8)
  },
  // 산 위 전망탑과 기와지붕 성문
  서울: ({ sky, poly, rect, oval, arch, fill, c }) => {
    sky('#5b9fd6', '#fbe6cf')
    poly('#5f8f63', 60, 64, 92, 42, 118, 28, 142, 42, 160, 52, 160, 72, 60, 72)
    rect('#f2f4f4', 116, 14, 5, 18)
    rect('#d9e0e2', 111, 13, 15, 6)
    rect('#f2f4f4', 117.5, 0, 2, 14)
    rect('#b9ab93', 8, 58, 92, 24)
    for (let y = 63; y < 82; y += 6) rect('#a3957d', 8, y, 92, 1)
    arch('#4c3c30', 44, 62, 20, 20)
    const roof = (y: number, half: number) => fill('#3f4b57', () => {
      c.moveTo(54 - half, y)
      c.quadraticCurveTo(54 - half + 14, y - 3, 54 - half + 20, y - 12)
      c.lineTo(54 + half - 20, y - 12)
      c.quadraticCurveTo(54 + half - 14, y - 3, 54 + half, y)
      c.quadraticCurveTo(54, y + 5, 54 - half, y)
    })
    rect('#a8402f', 24, 46, 60, 12)
    for (const x of [24, 38, 52, 66, 81]) rect('#2f7d6b', x, 46, 3, 12)
    roof(46, 50)
    rect('#a8402f', 32, 26, 44, 9)
    roof(27, 42)
    rect('#cbbda2', 0, 82, 160, 8)
    for (const [x, y] of [[122, 76], [138, 74], [152, 78]]) {
      rect('#6b4a34', x - 1, y, 2, 9)
      oval('#f2a7b8', x, y - 3, 8, 7)
    }
  },
}

/** 그림이 있는 칸인지 */
export const hasArt = (name: string) => name in ART

/** (x, y)부터 너비 width로 그린다. 높이는 비율에 맞춘다. */
export function drawArt(c: Ctx, name: string, x: number, y: number, width: number) {
  c.save()
  c.translate(x, y)
  c.scale(width / ART_WIDTH, width / ART_WIDTH)
  c.beginPath()
  c.rect(0, 0, ART_WIDTH, ART_HEIGHT)
  c.clip()
  ART[name]?.(brush(c))
  c.restore()
}
