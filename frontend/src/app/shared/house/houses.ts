export interface HousePicture {
  /** The size of the picture, in its own pixels. */
  width: number;
  height: number;
  /** Makes the doors of the five pictures about the same size when they stand side by side. */
  scale: number;
  /** The corner of a lit window, where the sign hangs. */
  sign: { left: string; top: string };
}

/** The five houses of the street, from the closest and lowest to the farthest and highest. */
export const HOUSES = {
  medina: { width: 564, height: 554, scale: 0.64, sign: { left: '89%', top: '53%' } },
  shop: { width: 564, height: 380, scale: 1, sign: { left: '35%', top: '14%' } },
  corner: { width: 600, height: 614, scale: 1, sign: { left: '56%', top: '27%' } },
  flats: { width: 272, height: 742, scale: 1.1, sign: { left: '78%', top: '20%' } },
  tower: { width: 560, height: 909, scale: 0.95, sign: { left: '53%', top: '38%' } },
} satisfies Record<string, HousePicture>;

export type HouseKind = keyof typeof HOUSES;
export const HOUSE_KINDS = Object.keys(HOUSES) as HouseKind[];
