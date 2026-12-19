import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { ObjectId } from "mongodb";

import { db, mongoClient } from "@/lib/db";

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),

  plugins: [
    jwt({
      jwt: {
        // The role goes into the signed token so the Express API
        // can authorize sellers without trusting the request body.
        definePayload: ({ user }) => ({ role: user.role }),
      },
    }),
  ],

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
        // "buyer" by default, "seller" only after an Admin approves a seller
        // application.
        input: false,
      },
      // Account status is managed by admins through the Express API.
      // A missing value is treated as "active".
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Every public sign-up (email or Google) starts as an active
          // "buyer". "seller" is granted afterwards by /api/account/role and
          // "admin" can only be assigned by an authorized administrator.
          return { data: { ...user, role: "buyer", status: "active" } };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          // Blocked accounts cannot start new sessions. Existing sessions are
          // also rejected by the API (verifyToken) and the dashboard guards.
          const user = await db.collection("user").findOne(
            { _id: new ObjectId(session.userId) },
            { projection: { status: 1 } }
          );

          if (user?.status === "blocked") {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked. Please contact support.",
            });
          }
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
