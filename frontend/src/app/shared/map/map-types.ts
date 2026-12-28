import { Coordinates } from '../../core/models';

/** explore: move and select. pick: move and touch a point. still: a picture with a zoom. */
export type MapMode = 'explore' | 'pick' | 'still';

/** A house number on the map. */
export interface MapPin {
  id: string;
  sign: string;
  label: string;
  location: Coordinates;
}

/** distance: a dashed ring, like the marks of the ruler. reach: the area where people can answer. */
export interface MapCircle {
  kind: 'distance' | 'reach';
  center: Coordinates;
  radiusKm: number;
}

export interface MapOptions {
  mode: MapMode;
  /** A map needs a position before it can draw anything. */
  frame: readonly Coordinates[];
}

/** What happens on the map. */
export interface MapEvents {
  pinHovered(id: string | null): void;
  pinSelected(id: string): void;
  pointPicked(point: Coordinates): void;
  backgroundLoaded(success: boolean): void;
}

/** What the app asks from a map, whatever the library. */
export interface MapDrawing {
  showPerson(position: Coordinates | null): void;
  showPins(pins: readonly MapPin[]): void;
  showCircles(circles: readonly MapCircle[]): void;
  highlight(pinId: string | null): void;
  /** Moves and zooms so that all these points are visible. */
  frame(points: readonly Coordinates[]): void;
  resize(): void;
  remove(): void;
}

export type OpenMap = (element: HTMLElement, options: MapOptions, events: MapEvents) => MapDrawing;
