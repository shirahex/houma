import { cornersAround, northOf } from './geometry';

describe('geometry', () => {
  it('goes 1 km to the north', () => {
    expect(northOf({ lat: 33.59, lng: -7.61 }, 1).lat).toBeCloseTo(33.59898, 5);
  });

  it('gives a square: at Casablanca, a kilometre is wider in degrees of longitude', () => {
    const [southWest, northEast] = cornersAround({ lat: 33.59, lng: -7.61 }, 3);

    expect(northEast.lat - southWest.lat).toBeCloseTo(0.0539, 4);
    expect(northEast.lng - southWest.lng).toBeCloseTo(0.0647, 4);
  });
});
