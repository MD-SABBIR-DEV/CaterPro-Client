import { headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { auth, PASSWORD_RULE } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

const bodySchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z
      .string()
      .regex(
        PASSWORD_RULE,
        "Password must be at least 8 characters with a letter and a number.",
      ),
    phone: z.string().trim().max(20).optional(),
    businessName: z.string().trim().min(2).max(120),
    businessDescription: z.string().trim().max(1000).optional(),
    businessImage: z
      .string()
      .trim()
      .url()
      .refine((v) => v.startsWith("https://"), "Image URL must use https.")
      .optional(),
    businessPhone: z.string().trim().max(20).optional(),
    businessAddress: z.string().trim().max(300).optional(),
  })
  .strict();

function fail(status: number, message: string) {
  return NextResponse.json({ success: false, message }, { status });
}

/**
 * Admin-only: creates a manager account. The new account is created
 * server-side WITHOUT forwarding its Set-Cookie, so the admin's own
 * session stays intact. Role/business fields are written directly in
 * the DB because additionalFields input:false blocks them via the API.
 */
export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return fail(401, "You must be signed in.");
  if ((session.user as { role?: string }).role !== "admin") {
    return fail(403, "Only admins can create manager accounts.");
  }
  // Step 16 audit: a deactivated admin's existing session must not
  // keep working here (Express verifyJWT already blocks inactive
  // users; this Next route now matches).
  if ((session.user as { isActive?: boolean }).isActive === false) {
    return fail(403, "Your account has been deactivated.");
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }
  const body = parsed.data;

  const db = await getDb();
  const existing = await db
    .collection("user")
    .findOne({ email: body.email.toLowerCase() }, { projection: { _id: 1 } });
  if (existing) {
    return fail(409, "An account with this email already exists.");
  }

  let createdUserId: string;
  try {
    const result = await auth.api.signUpEmail({
      body: {
        name: body.name,
        email: body.email,
        password: body.password,
        phone: body.phone,
      },
    });
    createdUserId = result.user.id;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not create manager.";
    const status = /exist/i.test(message) ? 409 : 400;
    return fail(status, message);
  }

  await db.collection("user").updateOne(
    { email: body.email.toLowerCase() },
    {
      $set: {
        role: "manager",
        isActive: true,
        businessName: body.businessName,
        businessDescription: body.businessDescription ?? "",
        businessImage: body.businessImage ?? "",
        businessPhone: body.businessPhone ?? body.phone ?? "",
        businessAddress: body.businessAddress ?? "",
        updatedAt: new Date(),
      },
    },
  );

  // Step 11: every admin action is logged to `activities`
  // (best-effort — a failed log never fails manager creation).
  try {
    await db.collection("activities").insertOne({
      adminId: session.user.id,
      adminEmail: session.user.email,
      adminName: session.user.name,
      action: "manager.created",
      targetType: "user",
      targetId: createdUserId,
      meta: {
        email: body.email.toLowerCase(),
        businessName: body.businessName,
        summary: `Manager account created for ${body.name} (${body.email.toLowerCase()}).`,
      },
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("[activity] failed to log manager.created", error);
  }

  return NextResponse.json(
    {
      success: true,
      data: { id: createdUserId, email: body.email, role: "manager" },
    },
    { status: 201 },
  );
}
