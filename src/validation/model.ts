export type Valid<T> = {
  readonly valid: T;
};

export type Invalid<E> = {
  readonly invalid: readonly E[];
};

export type ValidationValue<T, E> = Valid<T> | Invalid<E>;

export type ValidationObject<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly errors: readonly E[] };
