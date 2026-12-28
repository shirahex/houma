import { AbstractControl, FormGroup } from '@angular/forms';
import { ApiError } from '../core/api-error';
import { TEXTS } from './texts';

/** The names Angular gives to its checks, and the codes of the API for the same mistakes. */
const API_CODES: Record<string, string> = {
  required: 'blank',
  email: 'invalid',
  minlength: 'too_short',
  maxlength: 'too_long',
};

export function fieldErrorText(control: AbstractControl): string {
  const [name] = Object.keys(control.errors ?? {});
  if (!name) {
    return '';
  }
  return TEXTS.fieldErrors[API_CODES[name] ?? name] ?? TEXTS.fieldErrors['invalid'];
}

/** Shows the errors found by the server under the fields. */
export function showServerErrors(form: FormGroup, error: ApiError): void {
  for (const [name, codes] of Object.entries(error.fields)) {
    const control = form.get(name);
    control?.setErrors(Object.fromEntries(codes.map((code) => [code, true])));
    control?.markAsTouched();
  }
}

/** True when the form can be sent. If not, shows the errors and goes to the first wrong field. */
export function isReady(form: FormGroup, element: HTMLElement): boolean {
  if (form.valid) {
    return true;
  }
  form.markAllAsTouched();
  element.querySelector<HTMLElement>('input.ng-invalid, textarea.ng-invalid')?.focus();
  return false;
}
