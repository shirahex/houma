import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { Coordinates } from '../../core/models';
import { TEXTS } from '../texts';
import { MapCircle, MapDrawing, MapMode, MapPin } from './map-types';
import { OPEN_MAP } from './open-map';

/** A map in a page. It gives the values of the page to the map library, and the events back. */
@Component({
  selector: 'app-map',
  template: `
    <div #map class="map" role="region" [attr.aria-label]="label()"></div>
    @if (backgroundFailed()) {
      <p class="map-problem" role="status">{{ texts.failed }}</p>
    }
  `,
  styleUrl: './map-view.scss',
  // The library adds its own elements, which the scoped styles of Angular would not reach.
  encapsulation: ViewEncapsulation.None,
})
export class MapView {
  private readonly openMap = inject(OPEN_MAP);
  private readonly element = viewChild.required<ElementRef<HTMLElement>>('map');

  readonly label = input.required<string>();
  readonly mode = input.required<MapMode>();
  /** The points that must be visible. */
  readonly frame = input.required<readonly Coordinates[]>();
  readonly person = input<Coordinates | null>(null);
  readonly pins = input<readonly MapPin[]>([]);
  readonly circles = input<readonly MapCircle[]>([]);
  readonly highlighted = input<string | null>(null);

  readonly pinHovered = output<string | null>();
  readonly pinSelected = output<string>();
  readonly pointPicked = output<Coordinates>();

  protected readonly texts = TEXTS.map;
  protected readonly backgroundFailed = signal(false);

  private readonly drawing = signal<MapDrawing | null>(null);
  /** The map moves only when the points really change, not when the list grows. */
  private readonly stableFrame = computed(() => this.frame(), { equal: samePoints });

  constructor() {
    this.openWhenVisible();

    effect(() => this.drawing()?.showPerson(this.person()));
    effect(() => this.drawing()?.showCircles(this.circles()));
    effect(() => {
      const drawing = this.drawing();
      drawing?.showPins(this.pins());
      // New pins need the highlight too, but a new highlight must not draw the pins again.
      drawing?.highlight(untracked(this.highlighted));
    });
    effect(() => this.drawing()?.highlight(this.highlighted()));
    effect(() => this.drawing()?.frame(this.stableFrame()));
  }

  /** On a phone the map is hidden at first. Opening it later saves the download of its images. */
  private openWhenVisible(): void {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width === 0) {
        return;
      }
      const drawing = this.drawing();
      if (drawing) {
        drawing.resize();
      } else {
        this.drawing.set(this.open());
      }
    });
    afterNextRender(() => observer.observe(this.element().nativeElement));
    inject(DestroyRef).onDestroy(() => {
      observer.disconnect();
      this.drawing()?.remove();
    });
  }

  private open(): MapDrawing {
    return this.openMap(
      this.element().nativeElement,
      { mode: this.mode(), frame: this.frame() },
      {
        pinHovered: (id) => this.pinHovered.emit(id),
        pinSelected: (id) => this.pinSelected.emit(id),
        pointPicked: (point) => this.pointPicked.emit(point),
        backgroundLoaded: (success) => this.backgroundFailed.set(!success),
      },
    );
  }
}

function samePoints(before: readonly Coordinates[], after: readonly Coordinates[]): boolean {
  return (
    before.length === after.length &&
    before.every(({ lat, lng }, index) => lat === after[index].lat && lng === after[index].lng)
  );
}
