import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

// Uploads live outside public/, so a new photo is served at once. Next serves
// public/ files only as they were at startup. See src/app/team-photos/.
export const UPLOAD_DIR = path.join(process.cwd(), "uploads", "team");
export const PHOTO_URL_PREFIX = "/team-photos/";

type Kind = { ext: "jpg" | "png" | "webp"; magic: (b: Buffer) => boolean };

const KINDS: Kind[] = [
  { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "png", magic: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) },
  {
    ext: "webp",
    magic: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP",
  },
];

/**
 * Validates an uploaded photo by its bytes, not only its declared type, and
 * stores it under a random name. Returns the URL path, or an error message.
 */
export async function savePhoto(
  file: File
): Promise<{ ok: true; path: string } | { ok: false; message: string }> {
  if (file.size > MAX_PHOTO_BYTES) {
    return { ok: false, message: "The photo is larger than 2 MB. Please choose a smaller file." };
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = KINDS.find((k) => k.magic(buf));
  if (!kind) {
    return { ok: false, message: "Upload a JPG, PNG or WebP photo." };
  }
  const name = `${randomUUID()}.${kind.ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return { ok: true, path: `${PHOTO_URL_PREFIX}${name}` };
}

/** Removes a photo this app stored. Anything else is left alone. */
export async function removePhoto(urlPath: string | null): Promise<void> {
  if (!urlPath || !urlPath.startsWith(PHOTO_URL_PREFIX)) return;
  const name = urlPath.slice(PHOTO_URL_PREFIX.length);
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(name)) return;
  try {
    await unlink(path.join(UPLOAD_DIR, name));
  } catch {
    // Already gone; nothing to do.
  }
}
