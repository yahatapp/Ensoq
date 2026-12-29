import type { Digest, DigestSummary } from "../../shared/types";
import {
  cacheDigest,
  cacheDigestList,
  loadCachedDigest,
  loadCachedDigestList,
} from "./storage";

export interface FetchDigestResult {
  digest: Digest | null;
  fromCache: boolean;
  isEmpty: boolean;
  error?: string;
}

export interface FetchArchiveResult {
  digests: DigestSummary[];
  fromCache: boolean;
  error?: string;
}

export async function fetchLatestDigest(): Promise<FetchDigestResult> {
  try {
    const res = await fetch("/api/digests/latest");
    if (res.status === 404) {
      return { digest: null, fromCache: false, isEmpty: true };
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as { digest: Digest };
    cacheDigest(data.digest, true);
    return { digest: data.digest, fromCache: false, isEmpty: false };
  } catch (err) {
    const cached = loadCachedDigest();
    if (cached) {
      return { digest: cached, fromCache: true, isEmpty: false };
    }
    return {
      digest: null,
      fromCache: false,
      isEmpty: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function fetchDigestByDate(date: string): Promise<FetchDigestResult> {
  try {
    const res = await fetch(`/api/digests/${encodeURIComponent(date)}`);
    if (res.status === 404) {
      return { digest: null, fromCache: false, isEmpty: true };
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as { digest: Digest };
    cacheDigest(data.digest, false);
    return { digest: data.digest, fromCache: false, isEmpty: false };
  } catch (err) {
    const cached = loadCachedDigest(date);
    if (cached) {
      return { digest: cached, fromCache: true, isEmpty: false };
    }
    return {
      digest: null,
      fromCache: false,
      isEmpty: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function fetchArchiveList(): Promise<FetchArchiveResult> {
  try {
    const res = await fetch("/api/digests");
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as { digests: DigestSummary[] };
    cacheDigestList(data.digests);
    return { digests: data.digests, fromCache: false };
  } catch (err) {
    const cached = loadCachedDigestList();
    if (cached) {
      return { digests: cached, fromCache: true };
    }
    return {
      digests: [],
      fromCache: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function seedSampleDigests(): Promise<Digest> {
  const res = await fetch("/api/digests/seed", { method: "POST" });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || `Seed failed (HTTP ${res.status})`);
  }
  const data = (await res.json()) as { digest: Digest };
  cacheDigest(data.digest, true);
  return data.digest;
}

export async function generateLiveDigest(): Promise<{
  digest: Digest;
  generated: boolean;
  warning?: string;
}> {
  const res = await fetch("/api/digests/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fallbackToSeed: false }),
  });
  const body = (await res.json().catch(() => null)) as
    | { digest?: Digest; generated?: boolean; warning?: string; message?: string; detail?: string }
    | null;

  if (!res.ok || !body?.digest) {
    throw new Error(body?.detail || body?.message || `Generation failed (HTTP ${res.status})`);
  }
  cacheDigest(body.digest, true);
  return {
    digest: body.digest,
    generated: Boolean(body.generated),
    warning: body.warning,
  };
}
