/**
 * Promote a registered user to admin.
 *
 * Usage (from caterpro-client, after registering that email in the app):
 *   node --env-file=.env.local scripts/makeAdmin.js you@example.com
 */
import { MongoClient } from "mongodb";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error(
    "Usage: node --env-file=.env.local scripts/makeAdmin.js <email>",
  );
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error(
    "MONGODB_URI is not set. Run with --env-file=.env.local and fill .env.local first.",
  );
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);

try {
  await client.connect();
  const db = client.db();
  const result = await db
    .collection("user")
    .updateOne(
      { email },
      { $set: { role: "admin", isActive: true, updatedAt: new Date() } },
    );

  if (result.matchedCount === 0) {
    console.error(
      `No user found with email ${email}. Register that account in the app first, then re-run.`,
    );
    process.exit(1);
  }
  console.log(`Done: ${email} is now an admin. Log out and back in to refresh the session.`);
} finally {
  await client.close();
}
