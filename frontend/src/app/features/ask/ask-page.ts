import { Component, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { CurrentPlace } from '../../core/current-place';
import { Drafts } from '../../core/drafts';
import { NewQuestion, Place } from '../../core/models';
import { Notices } from '../../core/notices';
import { DEFAULT_REACH_KM, REACHES_KM } from '../../core/reaches';
import { Session } from '../../core/session';
import { SignInRedirect } from '../../core/sign-in-redirect';
import { errorText } from '../../shared/error-text';
import { FieldError } from '../../shared/field-error';
import { isReady, showServerErrors } from '../../shared/forms';
import { PlaceChooser } from '../../shared/place-chooser';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';

const DRAFT = 'question';

@Component({
  selector: 'app-ask-page',
  imports: [FieldError, PlaceChooser, ReactiveFormsModule, StreetPlate],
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
    reach_km: [DEFAULT_REACH_KM as number],
  });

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
    const place_name = name === TEXTS.place.myPosition ? '' : name;
    this.form.patchValue({ place_name, location: { lat, lng } });
  }
}
