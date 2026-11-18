import { AuthClient } from "@dfinity/auth-client";
import type { Identity } from "@dfinity/agent";
import { II_PROVIDER, REGISTRY_DERIVATION_ORIGIN } from "./constants";

function ensureCanonicalHost(): void {
  if (typeof window === "undefined") return;
  const { hostname, protocol, pathname, search, hash } = window.location;
  if (!hostname.endsWith(".ic0.app")) return;
  const next = `${protocol}//${hostname.replace(/\.ic0\.app$/, ".icp0.io")}${pathname}${search}${hash}`;
  window.location.replace(next);
}

function derivationOriginOpt(): { derivationOrigin?: string } {
  if (typeof window === "undefined") return { derivationOrigin: REGISTRY_DERIVATION_ORIGIN };
  const page = window.location.origin;
  if (page === REGISTRY_DERIVATION_ORIGIN) return {};
  if (page === REGISTRY_DERIVATION_ORIGIN.replace(".icp0.io", ".ic0.app")) return {};
  return { derivationOrigin: REGISTRY_DERIVATION_ORIGIN };
}

let client: AuthClient | null = null;

export async function getAuthClient(): Promise<AuthClient> {
  if (!client) {
    client = await AuthClient.create({
      idleOptions: { disableIdle: true },
    });
  }
  return client;
}

export async function restoreIdentity(): Promise<Identity | null> {
  const c = await getAuthClient();
  if (await c.isAuthenticated()) return c.getIdentity();
  return null;
}

export async function loginIi(): Promise<Identity> {
  ensureCanonicalHost();
  const c = await getAuthClient();
  await new Promise<void>((resolve, reject) => {
    c.login({
      identityProvider: II_PROVIDER,
      ...derivationOriginOpt(),
      maxTimeToLive: BigInt(7 * 24 * 60 * 60 * 1_000_000_000),
      onSuccess: () => resolve(),
      onError: (err) => reject(err ?? new Error("II login failed")),
    });
  });
  return c.getIdentity();
}

export async function logoutIi(): Promise<void> {
  const c = await getAuthClient();
  await c.logout();
}

export function principalText(identity: Identity | null): string | null {
  if (!identity || identity.getPrincipal().isAnonymous()) return null;
  return identity.getPrincipal().toText();
}
