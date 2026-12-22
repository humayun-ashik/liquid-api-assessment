/** Return true when a JSON value is a non-null object and not an array. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Validate an unknown JSON value as an array and explain the expected shape. */
export function requireArray(value: unknown, context: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`${context}: expected an array`);
  }
  return value;
}

/** Validate an unknown JSON value as a JSON object. */
export function requireRecord(
  value: unknown,
  context: string,
): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${context}: expected an object`);
  }
  return value;
}

/** Validate a non-empty string field. */
export function requireString(value: unknown, context: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${context}: expected a non-empty string`);
  }
  return value;
}

/** Validate a non-negative integer field. */
export function requireNonNegativeInteger(
  value: unknown,
  context: string,
): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error(`${context}: expected a non-negative safe integer`);
  }
  return value;
}

/** Validate a hexadecimal string, optionally requiring an exact byte length. */
export function requireHexString(
  value: unknown,
  context: string,
  byteLength?: number,
): string {
  if (typeof value !== 'string') {
    throw new Error(`${context}: expected a hexadecimal string`);
  }

  const isHex =
    byteLength === undefined
      ? /^(?:[0-9a-f]{2})*$/i.test(value)
      : new RegExp(`^[0-9a-f]{${byteLength * 2}}$`, 'i').test(value);

  if (!isHex) {
    const expected =
      byteLength === undefined ? 'hexadecimal' : `${byteLength}-byte hexadecimal`;
    throw new Error(`${context}: expected a ${expected} string`);
  }
  return value;
}
