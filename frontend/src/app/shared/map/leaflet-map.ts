import * as L from 'leaflet';
import { Coordinates } from '../../core/models';
import { TEXTS } from '../texts';
import { northOf } from './geometry';
import {
  MapCircle,
  MapDrawing,
  MapEvents,
  MapMode,
  MapOptions,
  MapPin,
  OpenMap,
} from './map-types';

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const PIN_SIZE: L.PointTuple = [44, 44];

/** The map drawn by Leaflet, with the free images of OpenStreetMap. */
export const openLeafletMap: OpenMap = (element, options, events) =>
  new LeafletMap(element, options, events);

class LeafletMap implements MapDrawing {
  private readonly map: L.Map;
  private readonly mode: MapMode;
  private readonly person = L.layerGroup();
  private readonly circles = L.layerGroup();
  private readonly pins = L.layerGroup();
  private readonly markers = new Map<string, L.Marker>();

  constructor(
    element: HTMLElement,
    { mode, frame }: MapOptions,
    private readonly events: MapEvents,
  ) {
    this.mode = mode;
    const animated = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.map = L.map(element, {
      dragging: mode !== 'still',
      keyboard: mode !== 'still',
      // On a page that scrolls, the wheel must move the page and not the map.
      scrollWheelZoom: mode === 'explore',
      zoomControl: false,
      zoomAnimation: animated,
      fadeAnimation: animated,
      minZoom: 5,
    });
    this.frame(frame);

    L.tileLayer(TILES, { maxZoom: 19, attribution: TEXTS.map.credit })
      .on('tileload', () => events.backgroundLoaded(true))
      .on('tileerror', () => events.backgroundLoaded(false))
      .addTo(this.map);
    this.map.attributionControl.setPrefix(false);
    L.control
      .zoom({
        position: 'topright',
        zoomInTitle: TEXTS.map.zoomIn,
        zoomOutTitle: TEXTS.map.zoomOut,
      })
      .addTo(this.map);
    for (const layer of [this.circles, this.pins, this.person]) {
      layer.addTo(this.map);
    }

    if (mode === 'pick') {
      this.map.on('click', ({ latlng }) => {
        const { lat, lng } = latlng.wrap();
        events.pointPicked({ lat, lng });
      });
    }
  }

  showPerson(position: Coordinates | null): void {
    this.person.clearLayers();
    if (position) {
      this.sign(position, 'map-person').addTo(this.person);
    }
  }

  showCircles(circles: readonly MapCircle[]): void {
    this.circles.clearLayers();
    for (const { kind, center, radiusKm } of circles) {
      L.circle(center, {
        radius: radiusKm * 1_000,
        className: `map-circle-${kind}`,
        interactive: false,
      }).addTo(this.circles);
      this.sign(northOf(center, radiusKm), 'map-circle-name', `<span>${radiusKm} km</span>`).addTo(
        this.circles,
      );
    }
  }

  showPins(pins: readonly MapPin[]): void {
    this.pins.clearLayers();
    this.markers.clear();
    pins.forEach((pin, index) => {
      const marker = L.marker(pin.location, {
        icon: L.divIcon({
          className: 'map-pin',
          html: `<span class="house-number">${pin.sign}</span>`,
          iconSize: PIN_SIZE,
        }),
        interactive: this.mode === 'explore',
        keyboard: this.mode === 'explore',
        // When two pins overlap, the first of the list stays on top.
        zIndexOffset: -10 * index,
      }).addTo(this.pins);
      this.markers.set(pin.id, marker);
      this.connect(marker, pin);
    });
  }

  highlight(pinId: string | null): void {
    let index = 0;
    for (const [id, marker] of this.markers) {
      const highlighted = id === pinId;
      marker.getElement()?.classList.toggle('highlighted', highlighted);
      marker.setZIndexOffset(highlighted ? 10_000 : -10 * index);
      index += 1;
    }
  }

  frame(points: readonly Coordinates[]): void {
    this.map.fitBounds(L.latLngBounds([...points]), {
      padding: [36, 36],
      maxZoom: 16,
      animate: false,
    });
  }

  resize(): void {
    this.map.invalidateSize({ animate: false });
  }

  remove(): void {
    this.map.remove();
  }

  /** A drawing that is not a button: the clicks go through it. */
  private sign(position: Coordinates, className: string, html = ''): L.Marker {
    return L.marker(position, {
      icon: L.divIcon({ className, html }),
      interactive: false,
      keyboard: false,
    });
  }

  private connect(marker: L.Marker, pin: MapPin): void {
    const element = marker.getElement();
    if (this.mode !== 'explore' || !element) {
      return;
    }
    element.setAttribute('aria-label', pin.label);
    marker.on('click', () => this.events.pinSelected(pin.id));
    // Leaflet calls the pin a button, but does not react to the keys of a button.
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.events.pinSelected(pin.id);
      }
    });
    for (const start of ['mouseenter', 'focus']) {
      element.addEventListener(start, () => this.events.pinHovered(pin.id));
    }
    for (const end of ['mouseleave', 'blur']) {
      element.addEventListener(end, () => this.events.pinHovered(null));
    }
  }
}
