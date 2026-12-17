import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/app/admin/(protected)/team/photo";

type Params = { params: Promise<{ file: string }> };

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

// Only names the upload code creates are served: a random UUID and an image extension.
export async function GET(_request: Request, { params }: Params) {
  const { file } = await params;
  const match = /^([0-9a-f-]{36})\.(jpg|png|webp)$/i.exec(file);
  if (!match) return new Response("Not found", { status: 404 });

  try {
    const body = await readFile(path.join(UPLOAD_DIR, file));
    return new Response(body, {
      headers: {
        "Content-Type": TYPES[match[2].toLowerCase()],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
