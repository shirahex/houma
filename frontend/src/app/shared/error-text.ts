import { ApiError } from '../core/api-error';
import { TEXTS } from './texts';

export function errorText(error: ApiError): string {
  return TEXTS.errors[error.code] ?? TEXTS.errors['unexpected'];
}
