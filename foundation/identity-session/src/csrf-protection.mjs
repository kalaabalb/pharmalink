const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export class CsrfOriginError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "CsrfOriginError";
    this.code = code;
  }
}

function parseCanonicalOrigin(value, code = "CSRF_ORIGIN_INVALID") {
  if (typeof value !== "string" || value.length === 0 || value === "null") {
    throw new CsrfOriginError(code, "A valid serialized HTTP(S) origin is required.");
  }

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new CsrfOriginError(code, "The request origin is malformed.");
  }

  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash ||
    parsed.origin !== value
  ) {
    throw new CsrfOriginError(code, "The request origin must be a canonical HTTP(S) origin.");
  }

  return parsed.origin;
}

/**
 * Create a strict Origin-header guard for cookie-authenticated browser routes.
 * Configure exact origins at server startup; never derive this allowlist from
 * Host, forwarded headers, request input, or an untrusted tenant setting.
 */
export function createCsrfOriginGuard({ allowedOrigins }) {
  if (!Array.isArray(allowedOrigins) || allowedOrigins.length === 0) {
    throw new CsrfOriginError(
      "CSRF_CONFIGURATION_INVALID",
      "At least one explicit trusted origin is required.",
    );
  }

  const trusted = new Set(
    allowedOrigins.map((origin) =>
      parseCanonicalOrigin(origin, "CSRF_CONFIGURATION_INVALID"),
    ),
  );

  if (trusted.size !== allowedOrigins.length) {
    throw new CsrfOriginError(
      "CSRF_CONFIGURATION_INVALID",
      "Trusted origins must not contain duplicates.",
    );
  }

  return Object.freeze({
    assertRequest({ method, origin }) {
      if (typeof method !== "string" || !method.trim()) {
        throw new TypeError("An HTTP method is required.");
      }

      if (SAFE_METHODS.has(method.toUpperCase())) return true;

      if (typeof origin !== "string" || origin.length === 0) {
        throw new CsrfOriginError(
          "CSRF_ORIGIN_REQUIRED",
          "State-changing cookie-authenticated requests must include an Origin header.",
        );
      }

      const requestOrigin = parseCanonicalOrigin(origin);
      if (!trusted.has(requestOrigin)) {
        throw new CsrfOriginError(
          "CSRF_ORIGIN_NOT_ALLOWED",
          "The request origin is not trusted.",
        );
      }

      return true;
    },
  });
}
