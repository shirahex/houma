import { Component, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { map, startWith, switchMap } from 'rxjs';
import { fieldErrorText } from './forms';

/** The first error of a field, once the person has left it or tried to send the form. */
@Component({
  selector: 'app-field-error',
  template: ` <p class="text-danger mb-0" aria-live="polite">{{ message() }}</p> `,
})
export class FieldError {
  readonly control = input.required<AbstractControl>();

  protected readonly message = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) =>
        control.events.pipe(
          startWith(null),
          map(() => (control.touched ? fieldErrorText(control) : '')),
        ),
      ),
    ),
    { initialValue: '' },
  );
}
