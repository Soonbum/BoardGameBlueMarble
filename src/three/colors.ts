import { Color, SRGBColorSpace } from 'three'

/** 플레이어 색을 밝게 한 색. 색상은 그대로 두고 밝기만 올려야 노랑이 살구색으로 바뀌지 않는다. */
export function lighten(color: string): Color {
  const { h, s, l } = new Color(color).getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace)
  return new Color().setHSL(h, s, l + (1 - l) * 0.32, SRGBColorSpace)
}
