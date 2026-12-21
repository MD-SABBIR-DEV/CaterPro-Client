/**
 * Creates the demo accounts (3 managers + 2 customers) through
 * BetterAuth, then sets role/business fields directly in MongoDB
 * (additionalFields input:false blocks them via the API).
 *
 * Run AFTER filling .env.local, BEFORE the server seed:
 *   npm run seed:users
 * Idempotent: existing accounts keep their password and only get
 * role/fields refreshed.
 */
import { auth } from "../src/lib/auth";
import { getDb, getMongoClient } from "../src/lib/mongodb";

export const DEMO_PASSWORD = "CaterPro123";

interface DemoUser {
  name: string;
  email: string;
  phone: string;
  address: string;
  role: "manager" | "customer";
  business?: {
    businessName: string;
    businessDescription: string;
    businessPhone: string;
    businessAddress: string;
  };
}

const DEMO_USERS: DemoUser[] = [
  {
    name: "Arif Rahman",
    email: "manager1@caterpro.com",
    phone: "01711000001",
    address: "Dhanmondi, Dhaka",
    role: "manager",
    business: {
      businessName: "Royal Bengal Catering",
      businessDescription:
        "Premium wedding and corporate catering with traditional Bengali menus, live counters and full event staffing across Dhaka.",
      businessPhone: "01711000001",
      businessAddress: "House 12, Road 5, Dhanmondi, Dhaka",
    },
  },
  {
    name: "Farhana Islam",
    email: "manager2@caterpro.com",
    phone: "01711000002",
    address: "Uttara, Dhaka",
    role: "manager",
    business: {
      businessName: "Saffron Table Events",
      businessDescription:
        "Boutique catering for birthdays and family gatherings — continental, Chinese and fusion menus with elegant presentation.",
      businessPhone: "01711000002",
      businessAddress: "Sector 7, Uttara, Dhaka",
    },
  },
  {
    name: "Tanvir Ahmed",
    email: "manager3@caterpro.com",
    phone: "01711000003",
    address: "Mirpur, Dhaka",
    role: "manager",
    business: {
      businessName: "Dhaka Feast Co.",
      businessDescription:
        "Large-scale outdoor and corporate catering: BBQ stations, kacchi specialists and buffet service for up to 2,000 guests.",
      businessPhone: "01711000003",
      businessAddress: "Mirpur 10, Dhaka",
    },
  },
  {
    name: "Nusrat Jahan",
    email: "customer1@caterpro.com",
    phone: "01711000004",
    address: "Banani, Dhaka",
    role: "customer",
  },
  {
    name: "Rahim Uddin",
    email: "customer2@caterpro.com",
    phone: "01711000005",
    address: "Mohammadpur, Dhaka",
    role: "customer",
  },
];

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error(
      "MONGODB_URI is not set. Copy .env.example to .env.local and fill it first.",
    );
    process.exit(1);
  }

  const db = await getDb();

  for (const demo of DEMO_USERS) {
    const existing = await db
      .collection("user")
      .findOne({ email: demo.email }, { projection: { _id: 1 } });

    if (!existing) {
      await auth.api.signUpEmail({
        body: {
          name: demo.name,
          email: demo.email,
          password: DEMO_PASSWORD,
          phone: demo.phone,
          address: demo.address,
        },
      });
      console.log(`created ${demo.email}`);
    } else {
      console.log(`exists  ${demo.email} (refreshing role/fields)`);
    }

    await db.collection("user").updateOne(
      { email: demo.email },
      {
        $set: {
          role: demo.role,
          isActive: true,
          phone: demo.phone,
          address: demo.address,
          ...(demo.business
            ? { ...demo.business, businessImage: "" }
            : {}),
          updatedAt: new Date(),
        },
      },
    );
  }

  console.log(
    `\nDone. Demo password for all accounts: ${DEMO_PASSWORD}\nNext: run the server seed (cd ../caterpro-server && npm run seed).`,
  );
  const client = await getMongoClient();
  await client.close();
  // BetterAuth's adapter holds its own client; exit explicitly.
  process.exit(0);
}

main().catch((error) => {
  console.error("seedUsers failed:", error);
  process.exit(1);
});
