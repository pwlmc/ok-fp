export type Err<E> = {
	readonly err: E;
};

export type Ok<T> = {
	readonly ok: T;
};

export type ResultValue<T, E> = Err<E> | Ok<T>;

export type ResultObject<T, E> =
	| { ok: true; value: T }
	| { ok: false; error: E };
