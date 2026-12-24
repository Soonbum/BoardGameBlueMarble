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
  // 설산과 흰 탑
  카트만두: ({ sky, poly, rect, dome, line, oval }) => {
    sky('#6fb1dd', '#d8ecf4')
    poly('#7d93ad', 0, 66, 34, 18, 60, 48, 92, 8, 128, 50, 146, 30, 160, 48, 160, 90, 0, 90)
    poly('#ffffff', 92, 8, 78, 26, 88, 24, 94, 30, 102, 23, 108, 26)
    poly('#ffffff', 34, 18, 24, 32, 33, 30, 38, 34, 46, 31)
    rect('#6d9a56', 0, 72, 160, 18)
    dome('#fdfaf0', 80, 74, 34, 26)
    rect('#e8b93c', 71, 38, 18, 11)
    oval('#24406b', 76, 43, 2.2, 1.5)
    oval('#24406b', 84, 43, 2.2, 1.5)
    poly('#d99b26', 72, 38, 88, 38, 80, 16)
    line('#d9483b', 1.5, 80, 18, 40, 50, 14, 74)
    line('#3f8f58', 1.5, 80, 18, 120, 50, 146, 74)
  },
  // 호수 위 돌탑과 붉은 다리
  하노이: ({ sky, rect, oval, arch, poly, line }) => {
    sky('#f7c98b', '#fbe9c8')
    oval('#5f8f5c', 30, 56, 46, 18)
    oval('#4f8052', 136, 56, 40, 20)
    rect('#4f9aa0', 0, 60, 160, 30)
    oval('#6f8f4e', 104, 66, 28, 6)
    rect('#d8c7a0', 88, 42, 32, 23)
    rect('#cbb88c', 93, 26, 22, 16)
    poly('#8d6a48', 84, 43, 124, 43, 118, 37, 90, 37)
    poly('#8d6a48', 90, 27, 118, 27, 104, 15)
    for (const x of [92, 101, 110]) arch('#6b5236', x, 48, 6, 16)
    arch('#6b5236', 101, 31, 6, 10)
    line('#cf3b2e', 4, 0, 68, 34, 50, 72, 70)
    line('#cf3b2e', 2, 0, 60, 34, 42, 72, 62)
    for (const x of [12, 26, 40, 54]) line('#cf3b2e', 2, x, 55, x, 74)
  },
  // 금빛 불꽃을 얹은 기념탑
  자카르타: ({ sky, rect, poly, oval, palm }) => {
    sky('#4aa7c9', '#ffe2a8')
    for (const [x, h] of [[6, 26], [22, 36], [118, 32], [136, 42]]) rect('#7fb0bd', x, 74 - h, 13, h)
    rect('#5b9a55', 0, 73, 160, 17)
    poly('#fbf6e6', 75, 60, 85, 60, 82, 20, 78, 20)
    poly('#e9dfc4', 56, 58, 104, 58, 94, 68, 66, 68)
    rect('#fbf6e6', 70, 68, 20, 8)
    oval('#e9a51d', 80, 15, 5, 6)
    poly('#f7c948', 76, 13, 80, 2, 84, 13)
    palm(30, 80, 28)
    palm(130, 80, 24)
  },
  // 바닷가 야자수와 차밭
  콜롬보: ({ sky, rect, oval, poly, line, palm }) => {
    sky('#ff9e6d', '#ffe0a6')
    oval('#fff1c4', 104, 44, 15)
    rect('#2f8fa3', 0, 50, 160, 40)
    line('#8ed0d4', 1.5, 86, 58, 124, 58)
    line('#8ed0d4', 1.5, 94, 65, 134, 65)
    poly('#f0d7a0', 0, 72, 70, 78, 160, 90, 0, 90)
    poly('#7a4527', 100, 70, 142, 70, 134, 77, 108, 77)
    line('#7a4527', 2, 120, 70, 120, 36)
    poly('#fbf3e0', 122, 38, 122, 66, 142, 66)
    palm(28, 80, 46)
    palm(52, 82, 32)
  },
  // 투명한 바닷속 터널을 달리는 열차
  '해저 열차': ({ sky, fill, c, rect, oval, poly, line }) => {
    sky('#2aa3bd', '#0d3f63')
    for (const x of [20, 62, 110]) poly('rgb(255 255 255 / 0.12)', x, 0, x + 16, 0, x + 2, 90, x - 26, 90)
    rect('#0b2f4b', 0, 78, 160, 12)
    rect('rgb(210 245 255 / 0.32)', 0, 40, 160, 38)
    for (let x = 14; x < 160; x += 34) line('#bfeaf2', 2, x, 40, x, 78)
    fill('#f7f3e6', () => c.roundRect(-10, 50, 132, 22, [0, 18, 6, 0]))
    rect('#e2553d', -10, 64, 128, 4)
    for (const x of [6, 26, 46, 66, 86]) rect('#1d4a66', x, 54, 13, 7)
    for (const [x, y, s, color] of [[124, 22, 1, '#ffd05a'], [50, 18, 0.8, '#ff9d6e'], [84, 28, 0.6, '#ffd05a']] as const) {
      oval(color, x, y, 9 * s, 5 * s)
      poly(color, x + 7 * s, y, x + 15 * s, y - 5 * s, x + 15 * s, y + 5 * s)
    }
  },
  // 푸른 돔과 큰 문
  타슈켄트: ({ sky, rect, dome, arch, line }) => {
    sky('#f3b46b', '#fdeac2')
    rect('#d9b67e', 0, 74, 160, 16)
    for (const x of [18, 130]) {
      rect('#d7a869', x, 26, 12, 48)
      rect('#2b9aa8', x, 34, 12, 4)
      dome('#2b9aa8', x + 6, 26, 8, 10)
    }
    dome('#27a0ae', 80, 34, 24, 26)
    for (const x of [66, 80, 94]) line('#7fd3d6', 1.5, 80, 9, x, 22, x, 33)
    rect('#d7a869', 44, 34, 72, 40)
    rect('#e8c58c', 58, 28, 44, 46)
    arch('#1d6f8f', 66, 36, 28, 38)
    arch('#5a3a26', 72, 48, 16, 26)
    for (const x of [47, 105]) arch('#a87a45', x, 48, 8, 26)
  },
  // 언덕 요새와 알록달록한 발코니 집
  트빌리시: ({ sky, poly, rect, windows }) => {
    sky('#8fc1dc', '#f7e6c9')
    poly('#7c9a5b', 0, 54, 50, 26, 112, 36, 160, 58, 160, 90, 0, 90)
    poly('#b98f62', 26, 40, 26, 24, 32, 24, 32, 29, 46, 29, 46, 18, 56, 18, 56, 28, 78, 28, 78, 36, 50, 34)
    rect('#e6cda0', 104, 28, 16, 22)
    rect('#e6cda0', 108, 18, 8, 12)
    poly('#a8573d', 106, 18, 118, 18, 112, 5)
    const colors = ['#d9785a', '#eec36b', '#6fa3a0', '#e6e0cf', '#c96f78']
    colors.forEach((color, i) => {
      const x = i * 32
      const y = 52 + (i % 2) * 5
      rect(color, x, y, 32, 40)
      poly('#8a4a35', x - 1, y, x + 33, y, x + 28, y - 7, x + 4, y - 7)
      windows('#4b3a35', x + 5, y + 5, 3, 1, 9, 0, 5, 8)
      rect('#5e4030', x + 2, y + 17, 28, 3)
      windows('#5e4030', x + 4, y + 20, 6, 1, 4.6, 0, 1.2, 6)
    })
  },
  // 해 질 녘 초원의 기린과 우산 모양 나무
  나이로비: ({ sky, oval, rect, line, poly }) => {
    sky('#f2703f', '#ffd27a')
    oval('#fff0b5', 60, 52, 20)
    rect('#a5702f', 0, 66, 160, 24)
    line('#4a2d1b', 4, 122, 74, 120, 50, 114, 34)
    line('#4a2d1b', 3, 120, 52, 134, 34)
    oval('#3f5a2b', 120, 28, 36, 8)
    oval('#4f6d34', 132, 22, 20, 6)
    poly('#d58a2e', 28, 56, 34, 50, 42, 18, 48, 18, 48, 50, 62, 56, 60, 64, 30, 64)
    for (const x of [30, 36, 52, 57]) line('#d58a2e', 3, x, 62, x, 78)
    poly('#d58a2e', 41, 15, 50, 13, 58, 19, 57, 22, 44, 23)
    for (const [x, y] of [[42, 32], [45, 40], [40, 47], [36, 56], [45, 57], [54, 58]]) oval('#7c421b', x, y, 2.4)
  },
  // 붉은 벽과 네모난 첨탑
  마라케시: ({ sky, rect, poly, arch, oval, palm }) => {
    sky('#4aa3c7', '#fbd9a5')
    poly('#dfe8ee', 0, 58, 30, 36, 56, 52, 86, 34, 120, 54, 160, 40, 160, 70, 0, 70)
    rect('#cf6f45', 0, 60, 160, 30)
    for (let x = 0; x < 160; x += 12) rect('#cf6f45', x, 55, 7, 6)
    rect('#dc8553', 66, 18, 24, 72)
    rect('#2f8f82', 66, 24, 24, 5)
    rect('#dc8553', 72, 8, 12, 11)
    oval('#e8b93c', 78, 6, 3)
    for (const y of [34, 50]) for (const x of [70, 80]) arch('#8a3f26', x, y, 6, 10)
    arch('#7a3722', 108, 66, 18, 24)
    arch('#2f8f82', 111, 71, 12, 19)
    palm(32, 88, 42)
    palm(144, 88, 34)
  },
  // 꼭대기가 평평한 산과 구름
  케이프타운: ({ sky, poly, rect, oval, windows, line }) => {
    sky('#4c9bd0', '#cfe9f3')
    poly('#6d7f74', 6, 60, 34, 24, 114, 24, 128, 50, 142, 40, 160, 60, 160, 66, 0, 66)
    for (const x of [46, 62, 78, 94]) line('#56665d', 2, x, 28, x - 4, 54)
    for (const [x, w] of [[44, 18], [72, 22], [102, 16]]) oval('#ffffff', x, 23, w, 5)
    for (const [x, h, color] of [[18, 12, '#f4e3c0'], [32, 18, '#e8a58a'], [46, 10, '#fbf6e6'], [60, 16, '#9fc5cf'], [74, 11, '#f0c86b'], [88, 17, '#fbf6e6']] as const) {
      rect(color, x, 70 - h, 13, h)
      windows('#5b7280', x + 3, 73 - h, 2, 1, 5, 0)
    }
    rect('#1f7f9c', 0, 69, 160, 21)
    line('#8ed0dc', 1.5, 12, 77, 46, 77)
    line('#8ed0dc', 1.5, 66, 84, 104, 84)
    rect('#ffffff', 126, 48, 7, 22)
    rect('#d9483b', 126, 54, 7, 5)
    rect('#d9483b', 125, 45, 9, 4)
  },
  // 광장의 색색 집과 기둥
  바르샤바: ({ sky, rect, poly, windows, oval, arch }) => {
    sky('#8dbbd6', '#f3ead8')
    const houses = [['#e0a04a', 44], ['#c9634c', 50], ['#86a874', 42], ['#ead9b0', 52], ['#6f97ad', 46], ['#d98a6c', 49]] as const
    houses.forEach(([color, h], i) => {
      const x = i * 27 - 1
      rect(color, x, 80 - h, 27, h)
      poly('#7d3f2f', x - 1, 80 - h, x + 28, 80 - h, x + 13.5, 68 - h)
      windows('#fdf8ea', x + 4, 85 - h, 3, 3, 7.5, 10, 4.5, 6)
      arch('#5c4032', x + 10, 69, 7, 11)
    })
    rect('#c9bfa9', 0, 79, 160, 11)
    rect('#efe6d2', 76, 26, 6, 54)
    rect('#d8ccb2', 70, 72, 18, 10)
    oval('#46705f', 79, 14, 3)
    poly('#46705f', 74, 27, 84, 27, 80, 16)
  },
  // 강 위 사슬 다리와 의사당 돔
  부다페스트: ({ sky, rect, dome, poly, line, arch }) => {
    sky('#3c5a92', '#f3b58c')
    rect('#e9d8b8', 82, 40, 74, 22)
    dome('#a33f33', 119, 32, 12, 14)
    rect('#e9d8b8', 109, 31, 20, 12)
    line('#e9d8b8', 2, 119, 20, 119, 9)
    for (let x = 84; x < 156; x += 9) if (x < 106 || x > 128) poly('#a33f33', x, 40, x + 6, 40, x + 3, 28)
    for (let x = 86; x < 154; x += 8) arch('#7d6650', x, 47, 4, 11)
    rect('#2f5f86', 0, 62, 160, 28)
    rect('#3f3a3d', 0, 64, 160, 4)
    for (const x of [28, 104]) {
      rect('#cbb692', x, 34, 16, 44)
      arch('#3c5a80', x + 4, 44, 8, 20)
      rect('#b39c76', x - 2, 32, 20, 4)
    }
    line('#efe2c4', 2, 36, 36, 74, 78, 112, 36)
    line('#efe2c4', 2, 36, 36, 14, 60, 0, 62)
    line('#efe2c4', 2, 112, 36, 136, 60, 160, 62)
    for (const x of [52, 64, 76, 88]) line('#efe2c4', 1, x, 54, x, 64)
  },
  // 돌다리와 뾰족한 다리탑
  프라하: ({ sky, rect, poly, arch, oval }) => {
    sky('#7fa8cc', '#fbe0b4')
    poly('#73915e', 60, 52, 110, 34, 160, 42, 160, 66, 60, 66)
    rect('#e6d3ab', 88, 32, 60, 10)
    for (const x of [108, 120]) poly('#4b5a63', x, 32, x + 8, 32, x + 4, 8)
    poly('#4b5a63', 130, 32, 142, 32, 136, 20)
    for (const x of [66, 84, 102, 122, 140]) {
      rect('#ecd9b5', x, 46, 17, 16)
      poly('#c4553a', x - 1, 46, x + 18, 46, x + 8, 38)
    }
    rect('#4f86a0', 0, 62, 160, 28)
    rect('#b59a71', 0, 58, 160, 9)
    for (let x = 6; x < 160; x += 38) {
      rect('#b59a71', x - 6, 62, 12, 24)
      arch('#3f7490', x + 6, 66, 26, 24)
    }
    rect('#8d7858', 18, 24, 24, 38)
    arch('#54452f', 25, 44, 10, 18)
    poly('#38444b', 16, 25, 44, 25, 30, 2)
    oval('#e8b93c', 30, 32, 3)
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
  // 하늘로 솟은 성당 첨탑
  바르셀로나: ({ sky, rect, fill, c, oval, arch, line }) => {
    sky('#3f9fd0', '#fde3b0')
    rect('#2f8fb0', 0, 66, 160, 8)
    rect('#e8cf9a', 0, 73, 160, 17)
    for (const [x, top, w] of [[52, 26, 13], [68, 12, 14], [86, 12, 14], [103, 26, 13]]) {
      fill('#c99a62', () => {
        c.moveTo(x - w / 2 + 3, 76)
        c.quadraticCurveTo(x - w / 2, top + 24, x + 3, top)
        c.quadraticCurveTo(x + w / 2 + 6, top + 24, x + w / 2 + 3, 76)
      })
      for (let y = top + 14; y < 56; y += 8) oval('#7f5a34', x + 3, y, 1.6, 2.6)
      oval('#e2553d', x + 3, top - 1, 3)
      oval('#ffd05a', x + 3, top - 1, 1.4)
    }
    rect('#b98852', 46, 56, 68, 22)
    for (const x of [52, 73, 94]) arch('#5e3f26', x, 60, 14, 18)
    for (const [x, y] of [[18, 72], [142, 72]]) {
      line('#5f4630', 3, x, y + 8, x, y - 10)
      oval('#4c8a4e', x, y - 16, 13, 11)
    }
  },
  // 바위산 위의 성
  에든버러: ({ sky, poly, rect, windows, oval, arch }) => {
    sky('#7f95a8', '#dfe2dc')
    oval('#eef0ee', 30, 18, 24, 6)
    oval('#eef0ee', 130, 14, 28, 6)
    poly('#5a5f55', 14, 82, 34, 52, 46, 44, 118, 44, 134, 56, 150, 82)
    poly('#474c44', 60, 82, 72, 54, 88, 66, 104, 50, 120, 82)
    rect('#a3957f', 40, 30, 82, 16)
    for (let x = 40; x < 120; x += 9) rect('#a3957f', x, 26, 5, 5)
    rect('#b5a68d', 54, 16, 20, 30)
    for (const x of [54, 61, 68]) rect('#b5a68d', x, 12, 5, 5)
    rect('#8f826d', 92, 20, 24, 26)
    poly('#4d5560', 90, 20, 118, 20, 104, 9)
    windows('#4a4338', 58, 22, 2, 2, 8, 9, 3, 5)
    arch('#4a4338', 100, 32, 8, 14)
    rect('#2f5fa3', 63, 1, 12, 7)
    rect('#4a4338', 62, 1, 1.4, 12)
    rect('#5f8a4d', 0, 78, 160, 12)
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
  // 눈밭의 관측 돔과 오로라
  '오로라 관측소': ({ sky, c, poly, rect, dome, oval }) => {
    sky('#0b1838', '#28486b')
    for (const [x, y] of [[12, 12], [40, 6], [66, 20], [98, 8], [124, 18], [148, 8], [28, 30], [142, 34]]) oval('#ffffff', x, y, 0.9)
    for (const [y, color] of [[16, '#5df0a8'], [26, '#3fd0c4'], [10, '#a784f0']] as const) {
      const g = c.createLinearGradient(0, y - 6, 0, y + 34)
      g.addColorStop(0, `${color}00`)
      g.addColorStop(0.3, `${color}b0`)
      g.addColorStop(1, `${color}00`)
      c.fillStyle = g
      c.beginPath()
      c.moveTo(0, y + 6)
      c.bezierCurveTo(46, y - 22, 88, y + 26, 160, y - 8)
      c.lineTo(160, y + 26)
      c.bezierCurveTo(98, y + 54, 50, y + 10, 0, y + 38)
      c.fill()
    }
    poly('#dcebf5', 0, 72, 40, 62, 100, 70, 160, 60, 160, 90, 0, 90)
    rect('#e9eef2', 62, 58, 36, 16)
    dome('#c2d1dc', 80, 58, 19, 18)
    poly('#17324a', 80, 40, 90, 43, 86, 58, 78, 58)
    rect('#ffd05a', 68, 63, 6, 6)
    rect('#17324a', 86, 62, 7, 12)
    for (const x of [18, 32, 128, 144]) {
      poly('#1d4d4a', x - 8, 76, x + 8, 76, x, 50)
      poly('#e9f3f7', x - 4, 62, x + 4, 62, x, 50)
    }
  },
  // 운하 옆 계단 지붕 집과 풍차
  암스테르담: ({ sky, rect, poly, windows, line, arch }) => {
    sky('#86bcd9', '#f2efe0')
    const houses = [[4, '#8a4334'], [26, '#3f4a55'], [48, '#c77a4a'], [70, '#6b3a35'], [92, '#d9b98a']] as const
    houses.forEach(([x, color], i) => {
      const y = 30 + (i % 2) * 5
      rect(color, x, y, 21, 70 - y)
      rect(color, x + 4, y - 6, 13, 7)
      rect(color, x + 8, y - 11, 5, 6)
      windows('#fbf6e6', x + 3, y + 5, 3, 2, 5.6, 11, 4, 7)
      arch('#2f2a2a', x + 8, 58, 5, 12)
    })
    rect('#a69a85', 0, 69, 160, 4)
    rect('#4d8797', 0, 73, 160, 17)
    line('#a5cdd2', 1.5, 14, 80, 52, 80)
    line('#a5cdd2', 1.5, 74, 85, 108, 85)
    poly('#7a5238', 126, 70, 148, 70, 143, 36, 131, 36)
    poly('#4c3a30', 129, 37, 145, 37, 137, 27)
    for (const a of [0.5, 2.07, 3.64, 5.21]) {
      line('#fbf6e6', 3.5, 137, 36, 137 + Math.cos(a) * 24, 36 + Math.sin(a) * 24)
      line('#6b4a34', 1, 137, 36, 137 + Math.cos(a) * 25, 36 + Math.sin(a) * 25)
    }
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
  // 계단 피라미드와 선인장
  멕시코시티: ({ sky, oval, rect, poly, line }) => {
    sky('#f08a4b', '#ffe3a1')
    oval('#fff3c4', 124, 24, 11)
    poly('#a36a5a', 0, 62, 34, 36, 60, 56, 160, 60, 160, 76, 0, 76)
    poly('#ffffff', 34, 36, 26, 42, 34, 41, 42, 42)
    rect('#c98f4a', 0, 74, 160, 16)
    for (let i = 0; i < 5; i++) {
      rect(i % 2 ? '#b98b58' : '#cfa26b', 44 + i * 8, 67 - i * 10, 80 - i * 16, 10)
    }
    rect('#8f6539', 77, 18, 14, 10)
    poly('#e6c08a', 78, 27, 90, 27, 95, 77, 73, 77)
    for (let y = 32; y < 76; y += 6) line('#a87a45', 1, 78, y, 90, y)
    for (const [x, h] of [[18, 34], [142, 28]]) {
      line('#3f7d4a', 8, x, 82, x, 82 - h)
      line('#3f7d4a', 5, x, 66, x - 11, 66, x - 11, 54)
      line('#3f7d4a', 5, x, 70, x + 11, 68, x + 11, 58)
    }
  },
  // 산과 바다 사이 유리 건물과 돛단배
  밴쿠버: ({ sky, poly, rect, windows }) => {
    sky('#5fb0de', '#e2f2f5')
    poly('#5d7f94', 0, 50, 24, 22, 46, 40, 76, 14, 108, 42, 132, 20, 160, 44, 160, 66, 0, 66)
    for (const [x, y] of [[24, 22], [76, 14], [132, 20]]) poly('#ffffff', x, y, x - 10, y + 11, x - 2, y + 9, x + 4, y + 12, x + 10, y + 10)
    for (const [x, h] of [[44, 26], [56, 34], [69, 22], [80, 38], [93, 28], [106, 20]]) {
      rect('#8cc9d3', x, 66 - h, 11, h)
      windows('#e9f8fa', x + 2, 69 - h, 2, Math.floor(h / 7), 4.5, 6, 2.6, 3)
    }
    rect('#247a96', 0, 65, 160, 25)
    for (const x of [8, 20, 32, 124, 138, 152]) {
      poly('#1f5a45', x - 9, 70, x + 9, 70, x, 48)
      poly('#2a7056', x - 7, 60, x + 7, 60, x, 42)
    }
    for (const [x, y] of [[62, 82], [98, 78]]) {
      poly('#ffffff', x, y - 3, x, y - 21, x + 12, y - 3)
      poly('#f28a5b', x - 2, y - 3, x - 2, y - 17, x - 10, y - 3)
      poly('#7a3a2a', x - 12, y - 1, x + 14, y - 1, x + 9, y + 4, x - 8, y + 4)
    }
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
