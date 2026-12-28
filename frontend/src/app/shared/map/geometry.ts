import { Coordinates } from '../../core/models';

const KM_PER_DEGREE = 111.32;

export function northOf({ lat, lng }: Coordinates, km: number): Coordinates {
  return { lat: lat + km / KM_PER_DEGREE, lng };
}

/** The south-west and north-east corners of the square around a circle. */
export function cornersAround({ lat, lng }: Coordinates, km: number): Coordinates[] {
  const height = km / KM_PER_DEGREE;
  // The degrees of longitude get narrower away from the equator.
  const width = height / Math.cos((lat * Math.PI) / 180);
  return [
    { lat: lat - height, lng: lng - width },
    { lat: lat + height, lng: lng + width },
  ];
}
