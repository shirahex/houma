import { Coordinates } from '../core/models';
import { MapCircle, MapEvents, MapPin, OpenMap } from '../shared/map/map-types';

/** A map without pictures. It remembers what the page asked to show. */
export class FakeMap {
  person: Coordinates | null = null;
  pins: readonly MapPin[] = [];
  circles: readonly MapCircle[] = [];
  highlighted: string | null = null;
  frames: (readonly Coordinates[])[] = [];
  removed = false;

  constructor(readonly events: MapEvents) {}

  static last: FakeMap;
  static readonly open: OpenMap = (element, options, events) => {
    const map = new FakeMap(events);
    FakeMap.last = map;
    return {
      showPerson: (person) => (map.person = person),
      showPins: (pins) => (map.pins = pins),
      showCircles: (circles) => (map.circles = circles),
      highlight: (id) => (map.highlighted = id),
      frame: (points) => map.frames.push(points),
      resize: () => undefined,
      remove: () => (map.removed = true),
    };
  };
}

/** The tests have no real layout, so every observed element says at once that it is visible. */
class VisibleAtOnce implements ResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}

  observe(target: Element): void {
    const contentRect = { width: 600, height: 400 } as DOMRectReadOnly;
    this.callback([{ target, contentRect } as ResizeObserverEntry], this);
  }

  unobserve = () => undefined;
  disconnect = () => undefined;
}

globalThis.ResizeObserver = VisibleAtOnce;

class SeenAtOnce {
  constructor(private readonly callback: IntersectionObserverCallback) {}

  observe(target: Element): void {
    const entry = { target, isIntersecting: true } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }

  disconnect = () => undefined;
}

globalThis.IntersectionObserver = SeenAtOnce as unknown as typeof IntersectionObserver;

globalThis.matchMedia = (media) =>
  ({ media, matches: false, addEventListener: () => undefined }) as unknown as MediaQueryList;
