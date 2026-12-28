interface HouseWindow {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Lit when the house has a question. */
  lamp?: boolean;
}

export interface HouseDrawing {
  width: number;
  height: number;
  windows: HouseWindow[];
  /** The bottom centre of the window where somebody asks. */
  neighbour: { x: number; y: number };
}

function row(y: number, xs: number[], width: number, height: number, lamps: number[] = []) {
  return xs.map((x, index) => ({ x, y, width, height, lamp: lamps.includes(index) }));
}

/** The five houses of the street, from the closest and lowest to the farthest and highest. */
export const HOUSES = {
  medina: {
    width: 250,
    height: 176,
    windows: row(84, [168, 206], 24, 34, [0]),
    neighbour: { x: 180, y: 118 },
  },
  shop: {
    width: 270,
    height: 222,
    windows: row(46, [34, 121, 208], 32, 48, [1]),
    neighbour: { x: 137, y: 94 },
  },
  corner: {
    width: 300,
    height: 262,
    windows: [
      ...row(58, [58, 118, 178, 238], 40, 34, [1]),
      ...row(124, [58, 118, 178, 238], 40, 34, [3]),
    ],
    neighbour: { x: 138, y: 92 },
  },
  flats: {
    width: 260,
    height: 392,
    windows: [
      ...row(52, [30, 112, 194], 38, 44, [2]),
      ...row(122, [30, 112, 194], 38, 44, [0]),
      ...row(192, [30, 112, 194], 38, 44, [1]),
      ...row(262, [30, 112, 194], 38, 44, [2]),
    ],
    neighbour: { x: 49, y: 166 },
  },
  tower: {
    width: 310,
    height: 486,
    windows: [
      ...row(118, [122, 147, 172], 16, 58, [1]),
      ...row(206, [24, 72, 120, 168, 216, 264], 22, 40, [1, 4]),
      ...row(274, [24, 72, 120, 168, 216, 264], 22, 40, [2]),
      ...row(342, [24, 72, 120, 168, 216, 264], 22, 40, [0, 3]),
    ],
    neighbour: { x: 83, y: 246 },
  },
} satisfies Record<string, HouseDrawing>;

export type HouseKind = keyof typeof HOUSES;
export const HOUSE_KINDS = Object.keys(HOUSES) as HouseKind[];
