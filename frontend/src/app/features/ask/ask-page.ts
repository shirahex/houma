import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { CurrentPlace } from '../../core/current-place';
import { DISTRICTS } from '../../core/districts';
import { Drafts } from '../../core/drafts';
import { Coordinates, NewQuestion, Place } from '../../core/models';
import { Notices } from '../../core/notices';
import { Preferences } from '../../core/preferences';
import { REACHES_KM } from '../../core/reaches';
import { Session } from '../../core/session';
import { SignInRedirect } from '../../core/sign-in-redirect';
import { errorText } from '../../shared/error-text';
import { FieldError } from '../../shared/field-error';
import { isReady, showServerErrors } from '../../shared/forms';
import { cornersAround } from '../../shared/map/geometry';
import { MapCircle, MapPin } from '../../shared/map/map-types';
import { MapView } from '../../shared/map/map-view';
import { PageHead } from '../../shared/page-head';
import { PlaceChooser } from '../../shared/place-chooser';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';
import { unnamedPlace } from '../../shared/unnamed-place';
import { SimilarQuestions } from './similar-questions';

const DRAFT = 'question';

@Component({
  selector: 'app-ask-page',
  imports: [
    FieldError,
    MapView,
    PageHead,
    PlaceChooser,
    ReactiveFormsModule,
    SimilarQuestions,
    StreetPlate,
  ],
  templateUrl: './ask-page.html',
})
export class AskPage {
  private readonly api = inject(ApiClient);
  private readonly currentPlace = inject(CurrentPlace);
  private readonly drafts = inject(Drafts);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notices = inject(Notices);
  private readonly router = inject(Router);
  private readonly session = inject(Session);
  private readonly signInRedirect = inject(SignInRedirect);

  protected readonly texts = TEXTS;
  protected readonly reachesKm = REACHES_KM;
  protected readonly isVisitor = !this.session.user();
  protected readonly choosingPlace = signal(false);
  protected readonly sending = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    content: ['', [Validators.required, Validators.maxLength(2_000)]],
    place_name: ['', [Validators.required, Validators.maxLength(60)]],
    location: [{ lat: 0, lng: 0 }],
    reach_km: [inject(Preferences).reachKm()],
  });

  protected readonly title = toSignal(this.form.controls.title.valueChanges, { initialValue: '' });
  protected readonly location = toSignal(this.form.controls.location.valueChanges, {
    initialValue: this.currentPlace.place() as Coordinates,
  });
  private readonly reachKm = toSignal(this.form.controls.reach_km.valueChanges, {
    initialValue: this.form.getRawValue().reach_km,
  });
  protected readonly pins = computed<MapPin[]>(() => [
    { id: 'new', sign: '?', label: '', location: this.location() },
  ]);
  protected readonly circles = computed<MapCircle[]>(() => [
    { kind: 'reach', center: this.location(), radiusKm: this.reachKm() },
  ]);
  protected readonly frame = computed(() => cornersAround(this.location(), this.reachKm()));

  constructor() {
    this.setPlace(this.currentPlace.place());

    const draft = this.drafts.read<NewQuestion>(DRAFT);
    if (draft) {
      this.form.patchValue(draft);
    }
    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.drafts.save(DRAFT, this.form.getRawValue()));
  }

  /** The place of the question only. The current place of the person does not change. */
  protected choosePlace(place: Place): void {
    this.setPlace(place);
    this.choosingPlace.set(false);
  }

  protected movePlace(point: Coordinates): void {
    this.setPlace({ name: TEXTS.place.pickedPoint, ...point });
  }

  protected submit(): void {
    if (this.sending() || !isReady(this.form, this.element.nativeElement)) {
      return;
    }
    if (!this.session.user()) {
      this.signInRedirect.go();
      return;
    }

    this.sending.set(true);
    this.error.set('');
    this.api.createQuestion(this.form.getRawValue()).subscribe({
      next: ({ id }) => {
        this.drafts.remove(DRAFT);
        this.notices.show(TEXTS.ask.published);
        void this.router.navigate(['/questions', id]);
      },
      error: (error: ApiError) => {
        this.sending.set(false);
        this.error.set(errorText(error));
        showServerErrors(this.form, error);
      },
    });
  }

  private setPlace({ name, lat, lng }: Place): void {
    // "Ma position" means nothing to the other people: the author writes the name of the place.
    const hasName = !unnamedPlace(name);
    this.form.patchValue({
      place_name: hasName ? name : this.nameWrittenByAuthor(),
      location: { lat, lng },
    });
  }

  /** Empty when the name is the one of a district, because the question has just left it. */
  private nameWrittenByAuthor(): string {
    const { value } = this.form.controls.place_name;
    return DISTRICTS.some(({ name }) => name === value) ? '' : value;
  }
}
