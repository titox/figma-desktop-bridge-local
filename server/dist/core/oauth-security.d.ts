/**
 * OAuth hardening helpers for the Cloud Mode authorization server (src/index.ts).
 *
 * Pure functions with no Workers bindings so they can be unit-tested in Node.
 */
/** Escape a string for safe interpolation into HTML text or attribute values. */
export declare function escapeHtml(value: string): string;
/**
 * Decide whether /authorize may send an authorization code to `redirectUri`.
 *
 * - Registered client: exact match against the redirect_uris it registered
 *   (loopback: any port).
 * - Unknown client (never registered, or registration expired): any safe
 *   destination; non-loopback ones go through the consent page.
 */
export declare function isAllowedRedirectUri(redirectUri: string, registeredRedirectUris: string[] | null): boolean;
/**
 * Loopback and trusted hosted callbacks can skip the consent page. Any other
 * destination came from an open dynamic registration (anyone can register
 * any redirect_uri), so the user must confirm where their access is going.
 */
export declare function isLoopbackOrTrustedRedirect(redirectUri: string): boolean;
/** Read one cookie value from a Cookie header. */
export declare function readCookie(cookieHeader: string | null, name: string): string | null;
/** Verify a PKCE code_verifier against an S256 code_challenge (RFC 7636 §4.6). */
export declare function verifyPkceS256(codeVerifier: string, codeChallenge: string): Promise<boolean>;
/** Lowercase hex SHA-256 of a string. */
export declare function sha256Hex(value: string): Promise<string>;
/**
 * Legacy /sse session ids bound to the bearer token that opened them:
 * 32 hex of randomness + 32 hex of HMAC(secret, nonce + token hash). Any
 * request naming a session must present the same token, without a storage
 * lookup (KV's eventual consistency would make a stored owner unreliable on
 * a session's first messages).
 */
export declare function mintSseSessionId(secret: string, bearerToken: string): Promise<string>;
export declare function sseSessionBelongsTo(secret: string, sessionId: string, bearerToken: string): Promise<boolean>;
//# sourceMappingURL=oauth-security.d.ts.map