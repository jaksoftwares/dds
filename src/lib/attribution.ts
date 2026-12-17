import { z } from "zod";

// Where a lead came from: the page and any UTM values. Shared by the browser
// (attached to forms) and the server (validated, then stored on the lead).

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
const STORAGE_KEY = "dp_attribution";

export const attributionSchema = z.object({
  source_path: z.string().max(200).optional(),
  utm_source: z.string().trim().max(100).optional(),
  utm_medium: z.string().trim().max(100).optional(),
  utm_campaign: z.string().trim().max(100).optional(),
});

export type Attribution = z.infer<typeof attributionSchema>;

/** Keeps only same-site paths, so a crafted value cannot store something else. */
export function safeSourcePath(value: string | undefined): string | null {
  if (!value || value.length > 200) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

/**
 * Browser only. Reads UTM values from the current URL when present, and keeps
 * the latest ones for the session, so a visitor who moves between pages still
 * gets credited to the campaign they arrived from.
 */
export function currentAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const fromUrl: Attribution = {};
  for (const key of UTM_KEYS) {
    const v = params.get(key);
    if (v) fromUrl[key] = v.slice(0, 100);
  }
  if (Object.keys(fromUrl).length > 0) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fromUrl));
    } catch {
      // Storage can be blocked; the values from this page view still apply.
    }
  }
  let stored: Attribution = {};
  try {
    stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "{}") as Attribution;
  } catch {
    stored = {};
  }
  const utm = Object.keys(fromUrl).length > 0 ? fromUrl : stored;
  return { source_path: window.location.pathname, ...utm };
}
