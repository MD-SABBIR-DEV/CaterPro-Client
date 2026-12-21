import { NextResponse, type NextRequest } from "next/server";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

// Step 16 audit: per-user upload cap so one signed-in account
// cannot burn the shared ImgBB quota. In-memory fixed window
// (per server instance — a backstop, not a distributed limit).
const uploadHits = new Map<string, { count: number; resetAt: number }>();
function uploadRateLimited(userId: string): boolean {
  const now = Date.now();
  let entry = uploadHits.get(userId);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + 60_000 };
    uploadHits.set(userId, entry);
    if (uploadHits.size > 5000) {
      for (const [k, v] of uploadHits) {
        if (v.resetAt <= now) uploadHits.delete(k);
      }
    }
  }
  entry.count += 1;
  return entry.count > 20;
}

function fail(status: number, message: string) {
  return NextResponse.json({ success: false, message }, { status });
}

/**
 * Image upload via ImgBB. IMGBB_KEY stays server-side.
 * Requires a signed-in session: cookies are forwarded to BetterAuth's
 * get-session endpoint. Until the auth step lands, this correctly 401s.
 */
export async function POST(request: NextRequest) {
  const sessionRes = await fetch(
    new URL("/api/auth/get-session", request.nextUrl.origin),
    {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      cache: "no-store",
    },
  ).catch(() => null);

  const session = sessionRes?.ok
    ? ((await sessionRes.json().catch(() => null)) as {
        user?: { id?: string; isActive?: boolean };
      } | null)
    : null;

  if (!session?.user?.id) {
    return fail(401, "You must be signed in to upload an image.");
  }
  // Step 16 audit: deactivated accounts lose upload too, matching
  // Express verifyJWT's isActive block.
  if (session.user.isActive === false) {
    return fail(403, "Your account has been deactivated.");
  }
  if (uploadRateLimited(session.user.id)) {
    return fail(429, "Too many uploads, please wait a minute and try again.");
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");

  if (!(file instanceof File)) {
    return fail(400, "No image file provided.");
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return fail(400, "Only JPG, PNG or WebP images are allowed.");
  }
  if (file.size > MAX_BYTES) {
    return fail(400, "Image must be 2MB or smaller.");
  }

  const key = process.env.IMGBB_KEY;
  if (!key) {
    return fail(500, "Image upload is not configured (IMGBB_KEY missing).");
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const body = new URLSearchParams({ key, image: base64 });

  const upstream = await fetch("https://api.imgbb.com/1/upload", {
    method: "POST",
    body,
  }).catch(() => null);

  if (!upstream?.ok) {
    return fail(502, "Image upload failed. Please try again.");
  }

  const payload = (await upstream.json().catch(() => null)) as {
    data?: { url?: string; delete_url?: string };
  } | null;

  if (!payload?.data?.url) {
    return fail(502, "Image upload failed. Please try again.");
  }

  return NextResponse.json({
    success: true,
    data: { url: payload.data.url, deleteUrl: payload.data.delete_url },
  });
}
