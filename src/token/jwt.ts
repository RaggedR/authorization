// jwt.ts — the ONLY crypto in the toy (PLAN.md): sign and verify an EdDSA JWT, and
// decode its claims. It does the one thing a service cannot do for itself — prove a
// token was signed by the mint's key — and nothing more. Expiry, audience and scope
// are NOT checked here; PLAN.md fixes the service's check order as
//
//     verify signature → check exp → check jti not revoked → check aud → check scope
//
// so this file owns only the first step and hands back the decoded claims. The rest is
// the service gate's job (services/gates.ts). Keeping policy out of the crypto keeps
// each honest: a valid signature means "the mint said this", never "this is allowed".

import { type ScopeSet } from "./scope.ts";
import type { KeyPair } from "./keypair.ts";

const ALG = { name: "Ed25519" } as const;

/** The claim set, per PLAN.md §Token format. `scope` is stored canonically (sorted),
 *  so the signed payload is byte-identical across runs with the same inputs. */
export interface Claims {
  readonly iss: string; // "mint"
  readonly sub: string; // the acting client, e.g. "agent:lyra"
  readonly aud: string; // the one service this token is for, e.g. "mail"
  readonly scope: string; // space-delimited canonical scope claim
  readonly iat: number; // issued-at, epoch seconds
  readonly exp: number; // expiry, epoch seconds
  readonly jti: string; // unique id, for revocation
  readonly cap?: number; // OPTIONAL numeric caveat: a ≤N rider a service re-verifies at
  // use time (macaroon-style). The base toy's OUT OF SCOPE note calls this out as the way
  // to bind an amount to a token; vcat (the tribunal subproject) uses it to cap an order's
  // dollar amount. Absent on every base-toy token, so those tokens are byte-identical.
  readonly act?: ActorChain; // delegation chain (token-exchange only)
}

/** The actor chain: "scribe acting under lyra". Innermost `sub` is the current actor;
 *  each nested `act` is who it is acting on behalf of, outward to the original user. */
export interface ActorChain {
  readonly sub: string;
  readonly act?: ActorChain;
}

// ── base64url (no padding) ────────────────────────────────────────────
function b64urlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(s: string): Uint8Array<ArrayBuffer> {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  // Allocate over an explicit ArrayBuffer so the type is BufferSource-compatible
  // (a bare `new Uint8Array(n)` infers ArrayBufferLike, which Web Crypto rejects).
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

const enc = new TextEncoder();
const dec = new TextDecoder();

// Canonical claim serialisation: a FIXED key order, so two runs that mint the same
// logical token sign the same bytes. (JSON.stringify preserves insertion order, so
// building the object in order is enough; `act` is only present when delegated.)
function canonicalPayload(c: Claims): string {
  const ordered: Record<string, unknown> = {
    iss: c.iss,
    sub: c.sub,
    aud: c.aud,
    scope: c.scope,
    iat: c.iat,
    exp: c.exp,
    jti: c.jti,
  };
  // Optional fields are appended only when present, in a FIXED order, so a token that
  // uses none of them is byte-identical to a base-toy token (the determinism contract).
  if (typeof c.cap === "number") ordered.cap = c.cap;
  if (c.act) ordered.act = c.act;
  return JSON.stringify(ordered);
}

// ── sign ──────────────────────────────────────────────────────────────
/** Sign claims into a compact JWS (`header.payload.signature`). EdDSA is deterministic,
 *  so identical claims under the demo key produce an identical string every run. */
export async function signToken(pair: KeyPair, claims: Claims): Promise<string> {
  const header = { alg: "EdDSA", typ: "JWT", kid: pair.kid };
  const h = b64urlEncode(enc.encode(JSON.stringify(header)));
  const p = b64urlEncode(enc.encode(canonicalPayload(claims)));
  const signingInput = `${h}.${p}`;
  const sig = await crypto.subtle.sign(ALG, pair.privateKey, enc.encode(signingInput));
  return `${signingInput}.${b64urlEncode(new Uint8Array(sig))}`;
}

// ── verify ────────────────────────────────────────────────────────────
export type VerifyResult =
  | { readonly ok: true; readonly claims: Claims }
  | { readonly ok: false; readonly reason: string };

/** Verify ONLY the signature, and decode the claims. A tampered token (any byte of
 *  header or payload altered) fails here, because the signature covers both. Expiry,
 *  audience and scope are intentionally NOT examined — that is the service's gate. */
export async function verifyToken(publicKey: CryptoKey, token: string): Promise<VerifyResult> {
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "malformed token (want three parts)" };
  const [h, p, s] = parts;
  let valid: boolean;
  try {
    valid = await crypto.subtle.verify(ALG, publicKey, b64urlDecode(s), enc.encode(`${h}.${p}`));
  } catch {
    return { ok: false, reason: "signature could not be checked" };
  }
  if (!valid) return { ok: false, reason: "bad signature (not minted by this key)" };
  let claims: Claims;
  try {
    claims = JSON.parse(dec.decode(b64urlDecode(p))) as Claims;
  } catch {
    return { ok: false, reason: "payload is not valid JSON" };
  }
  return { ok: true, claims };
}

/** The JWS header — a service reads `kid` to pick which published key to verify with,
 *  BEFORE it trusts anything. Decoding the header is not trusting it; the signature
 *  (checked next) is what makes the chosen key's verdict meaningful. */
export interface Header {
  readonly alg: string;
  readonly typ?: string;
  readonly kid?: string;
}

export function decodeHeader(token: string): Header | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(dec.decode(b64urlDecode(parts[0]))) as Header;
  } catch {
    return null;
  }
}

/** Decode claims WITHOUT verifying — for logging a token a service already rejected,
 *  or for an agent to read its own grant. Never trust these for an authz decision. */
export function decodeUnsafe(token: string): Claims | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(dec.decode(b64urlDecode(parts[1]))) as Claims;
  } catch {
    return null;
  }
}

// ── small claim helpers (used by the service gate) ────────────────────
/** True iff `nowSeconds` is at or past the token's `exp`. */
export function isExpired(claims: Claims, nowSeconds: number): boolean {
  return nowSeconds >= claims.exp;
}

/** Flatten the actor chain to a readable "scribe acting under lyra" string. */
export function actorChainString(claims: Claims): string {
  const names: string[] = [claims.sub];
  let a = claims.act;
  while (a) {
    names.push(a.sub);
    a = a.act;
  }
  return names.join(" acting under ");
}

/** Build the `scope` claim from a canonical ScopeSet (re-export of the join). */
export { toClaim as scopeClaim } from "./scope.ts";
export type { ScopeSet };
