import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { db, mongoClient } from "@/lib/db";

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        // Clients can never send a role. It is only assigned on the server:
        // "buyer" by default, "seller" through the role-selection route.
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Every public sign-up (email or Google) starts as "buyer".
          // "seller" is granted afterwards by /api/account/role and
          // "admin" can only be assigned by an authorized administrator.
          return { data: { ...user, role: "buyer" } };
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
