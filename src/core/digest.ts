import type { DigestPayload } from './types';

const FNV1A_32_OFFSET_BASIS = 0x811c9dc5;
const FNV1A_32_PRIME = 0x01000193;
const DIGEST_PREFIX = 'BG-';

/**
 * Pure TypeScript UTF-8 encoding of a JS string into a byte array.
 * Avoids any dependency on browser/Web APIs such as TextEncoder or crypto.subtle.
 */
function stringToUtf8Bytes(input: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i += 1) {
    const codePoint = input.codePointAt(i);
    if (codePoint === undefined) {
      continue;
    }
    if (codePoint > 0xffff) {
      i += 1; // Advance past surrogate pair low unit
    }

    if (codePoint <= 0x7f) {
      bytes.push(codePoint);
    } else if (codePoint <= 0x7ff) {
      bytes.push(0xc0 | (codePoint >> 6));
      bytes.push(0x80 | (codePoint & 0x3f));
    } else if (codePoint <= 0xffff) {
      bytes.push(0xe0 | (codePoint >> 12));
      bytes.push(0x80 | ((codePoint >> 6) & 0x3f));
      bytes.push(0x80 | (codePoint & 0x3f));
    } else {
      bytes.push(0xf0 | (codePoint >> 18));
      bytes.push(0x80 | ((codePoint >> 12) & 0x3f));
      bytes.push(0x80 | ((codePoint >> 6) & 0x3f));
      bytes.push(0x80 | (codePoint & 0x3f));
    }
  }
  return bytes;
}

/**
 * Deterministic canonical JSON serialization with lexicographically sorted object keys.
 */
export function canonicalSerialize(value: unknown): string {
  if (value === null) {
    return 'null';
  }

  if (typeof value === 'boolean' || typeof value === 'string') {
    return JSON.stringify(value);
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return 'null';
    }
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }

  if (Array.isArray(value)) {
    const serializedItems = value.map((item) =>
      item === undefined ? 'null' : canonicalSerialize(item),
    );
    return `[${serializedItems.join(',')}]`;
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sortedKeys = Object.keys(record).sort();
    const pairs: string[] = [];
    for (const key of sortedKeys) {
      const propValue = record[key];
      if (propValue === undefined) {
        continue;
      }
      pairs.push(`${JSON.stringify(key)}:${canonicalSerialize(propValue)}`);
    }
    return `{${pairs.join(',')}}`;
  }

  return 'null';
}

/**
 * Pure synchronous FNV-1a 32-bit hash returning 8 uppercase hexadecimal characters.
 */
export function fnv1a32Hex(input: string): string {
  const bytes = stringToUtf8Bytes(input);
  let hash = FNV1A_32_OFFSET_BASIS;

  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i];
    if (byte === undefined) {
      continue;
    }
    hash ^= byte;
    hash = Math.imul(hash, FNV1A_32_PRIME);
  }

  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

/**
 * Generates a deterministic tamper-evident 8-hex verification digest (e.g., "BG-8F3A2C19")
 * over canonicalized Step 1 + Step 2 + mode + timestampISO payload.
 */
export function generateVerificationDigest(payload: DigestPayload): string {
  const normalizedPayload = {
    mode: payload.mode,
    step1: payload.step1,
    step2: payload.step2,
    timestampISO: payload.timestampISO,
  };
  const canonicalText = canonicalSerialize(normalizedPayload);
  return `${DIGEST_PREFIX}${fnv1a32Hex(canonicalText)}`;
}
