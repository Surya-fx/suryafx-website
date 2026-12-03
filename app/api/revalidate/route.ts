import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { CONTENT_TAG } from "@/lib/content";

/**
 * Sanity webhook target. Sanity signs each request with SANITY_REVALIDATE_SECRET;
 * on a valid signature the cached site content is dropped so the next visit is fresh.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });
  }

  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret, true);
    if (!isValidSignature) {
      return Response.json({ message: "Invalid signature" }, { status: 401 });
    }
    // expire: 0 → the next request waits for fresh content instead of seeing the old version.
    revalidateTag(CONTENT_TAG, { expire: 0 });
    return Response.json({ revalidated: true, type: body?._type ?? null, now: Date.now() });
  } catch (error) {
    console.error("[revalidate]", error);
    return Response.json({ message: "Bad request" }, { status: 400 });
  }
}
