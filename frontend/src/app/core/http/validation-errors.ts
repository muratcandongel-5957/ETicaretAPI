import { HttpErrorResponse } from '@angular/common/http';

export function validationErrors<TField extends string>(
  error: unknown,
  fields: readonly TField[],
): Partial<Record<TField, string>> {
  if (!(error instanceof HttpErrorResponse) || error.status !== 400) {
    return {};
  }

  const body: unknown = error.error;
  if (!body || typeof body !== 'object' || !('errors' in body)) {
    return {};
  }

  const errors = body.errors;
  if (!errors || typeof errors !== 'object' || Array.isArray(errors)) {
    return {};
  }

  const result: Partial<Record<TField, string>> = {};
  for (const [key, messages] of Object.entries(errors)) {
    const field = fields.find((item) => key.toLowerCase().endsWith(item.toLowerCase()));
    if (field && Array.isArray(messages) && typeof messages[0] === 'string') {
      result[field] = messages[0];
    }
  }

  return result;
}
