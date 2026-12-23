import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const SCRYPT_N = 32_768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SALT_BYTES = 16;
const KEY_BYTES = 64;
const MAXMEM = 64 * 1024 * 1024;
const TOKEN_PREFIX = "pl_sess_";
const TOKEN_PATTERN = /^pl_sess_[A-Za-z0-9_-]{43}$/;
const PASSWORD_MAX_BYTES = 1024;

/**
 * Hash a password using Node.js scrypt with a fresh cryptographically random
 * salt. The encoded format is versioned by algorithm and includes parameters.
 */
export async function hashPassword(password) {
  if (typeof password !== "string") {
    throw new TypeError("Password must be a string.");
  }

  const bytes = Buffer.from(password, "utf8");
  if (bytes.length < 12 || bytes.length > PASSWORD_MAX_BYTES) {
    throw new RangeError("Password must be between 12 and 1024 UTF-8 bytes.");
  }

  const salt = randomBytes(SALT_BYTES);
  const derived = await scrypt(password, salt, KEY_BYTES, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: MAXMEM,
  });

  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString("base64url"),
    Buffer.from(derived).toString("base64url"),
  ].join("$");
}

/**
 * Verify only hashes emitted by this module's current parameter profile.
 * Malformed or unsupported encodings fail closed without running scrypt.
 */
export async function verifyPassword(password, encodedHash) {
  if (
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES ||
    typeof encodedHash !== "string"
  ) {
    return false;
  }

  const parts = encodedHash.split("$");
  if (parts.length !== 6) return false;

  const [algorithm, nText, rText, pText, saltText, digestText] = parts;
  if (
    algorithm !== "scrypt" ||
    nText !== String(SCRYPT_N) ||
    rText !== String(SCRYPT_R) ||
    pText !== String(SCRYPT_P) ||
    !/^[A-Za-z0-9_-]{22}$/.test(saltText) ||
    !/^[A-Za-z0-9_-]{86}$/.test(digestText)
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(saltText, "base64url");
    const expected = Buffer.from(digestText, "base64url");
    if (salt.length !== SALT_BYTES || expected.length !== KEY_BYTES) {
      return false;
    }

    const actual = Buffer.from(
      await scrypt(password, salt, KEY_BYTES, {
        N: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P,
        maxmem: MAXMEM,
      }),
    );

    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/**
 * Create a bearer credential. Persist only tokenHash; return token to the
 * caller exactly once so it can be placed in a Secure, HttpOnly cookie.
 */
export function createSessionCredential() {
  const token = TOKEN_PREFIX + randomBytes(32).toString("base64url");
  return Object.freeze({
    token,
    tokenHash: hashSessionToken(token),
  });
}

/** Hash a well-formed session token for indexed server-side lookup. */
export function hashSessionToken(token) {
  if (typeof token !== "string" || !TOKEN_PATTERN.test(token)) {
    throw new TypeError("Invalid session token.");
  }

  return createHash("sha256").update(token, "utf8").digest();
}

/** Validate token syntax without querying persistence. */
export function isSessionToken(token) {
  return typeof token === "string" && TOKEN_PATTERN.test(token);
}
