import { openLeafletMap } from './leaflet-map';
import { MapDrawing, MapEvents, MapMode } from './map-types';

const GAUTHIER = { lat: 33.58983, lng: -7.63063 };
const RACINE = { lat: 33.58961, lng: -7.6407 };
const PINS = [
  { id: 'a', sign: '1', label: 'Question 1, <b>Near</b>', location: GAUTHIER },
  { id: 'b', sign: '2', label: 'Question 2, Far', location: RACINE },
];

describe('openLeafletMap', () => {
  let element: HTMLElement;
  let events: MapEvents;
  let map: MapDrawing;

  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    element = document.createElement('div');
    document.body.append(element);
    events = {
      pinHovered: vi.fn(),
      pinSelected: vi.fn(),
      pointPicked: vi.fn(),
      backgroundLoaded: vi.fn(),
    };
  });

  afterEach(() => {
    map.remove();
    element.remove();
    vi.unstubAllGlobals();
  });

  function open(mode: MapMode): void {
    map = openLeafletMap(element, { mode, frame: [GAUTHIER, RACINE] }, events);
    map.showPins(PINS);
  }

  const pins = () => [...element.querySelectorAll<HTMLElement>('.map-pin')];

  it('always names OpenStreetMap, as its licence asks', () => {
    open('still');

    const link = element.querySelector('.leaflet-control-attribution a');
    expect(link?.getAttribute('href')).toBe('https://www.openstreetmap.org/copyright');
  });

  it('gives each pin its number and a name for screen readers', () => {
    open('explore');

    expect(pins().map((pin) => pin.textContent)).toEqual(['1', '2']);
    expect(pins()[0].getAttribute('aria-label')).toBe('Question 1, <b>Near</b>');
    expect(pins()[0].tabIndex).toBe(0);
  });

  it('says which pin is under the mouse, and which one is chosen', () => {
    open('explore');

    pins()[1].dispatchEvent(new MouseEvent('mouseenter'));
    expect(events.pinHovered).toHaveBeenLastCalledWith('b');
    pins()[1].dispatchEvent(new MouseEvent('mouseleave'));
    expect(events.pinHovered).toHaveBeenLastCalledWith(null);
    pins()[1].click();
    expect(events.pinSelected).toHaveBeenCalledWith('b');
  });

  it('lets the keyboard choose a pin', () => {
    open('explore');

    for (const key of ['Enter', ' ', 'a']) {
      pins()[0].dispatchEvent(new KeyboardEvent('keydown', { key }));
    }

    expect(events.pinSelected).toHaveBeenCalledTimes(2);
    expect(events.pinSelected).toHaveBeenCalledWith('a');
  });

  it('highlights one pin at a time, above the others', () => {
    open('explore');

    map.highlight('a');
    map.highlight('b');

    expect(pins().map((pin) => pin.classList.contains('highlighted'))).toEqual([false, true]);
    expect(Number(pins()[1].style.zIndex)).toBeGreaterThan(Number(pins()[0].style.zIndex));
  });

  it('gives the point touched, only when the page wants one', () => {
    open('pick');
    element.click();
    expect(events.pointPicked).toHaveBeenCalledTimes(1);
    map.remove();

    open('explore');
    element.click();
    expect(events.pointPicked).toHaveBeenCalledTimes(1);
  });

  it('draws a circle with its real size and its name', () => {
    open('still');
    map.showCircles([{ kind: 'reach', center: GAUTHIER, radiusKm: 3 }]);

    expect(element.querySelector('path.map-circle-reach')).not.toBeNull();
    expect(element.querySelector('.map-circle-name')?.textContent).toBe('3 km');
  });
});
