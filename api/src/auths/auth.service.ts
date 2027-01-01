import { betterAuth } from "better-auth";
import db from "../database/firebase.connection.js";
import { firestoreAdapter } from "better-auth-firestore";

class AuthService {
    betterAuthConfig = betterAuth({
        baseURL: process.env.BETTER_AUTH_URL!,
        database: firestoreAdapter({ firestore: db }),
        secret: process.env.BETTER_AUTH_SECRET!,
        trustedOrigins: [
            "http://localhost:3000",
            "http://localhost:5173",
            "https://chit-chat-be.vercel.app",
            "https://chit-chat-lovat-ten.vercel.app"
        ],

        advanced: {
            cookies: {
                session_token: {
                    attributes: {
                        httpOnly: true,
                        sameSite: "lax",
                        secure: process.env.NODE_ENV === "production"
                    }
                }
            }
        },

        databaseHooks: {
            user: {
                create: {
                    after: async (user) => {
                        if (user && user.id) {
                            await db
                            .collection("users")
                            .doc(user.id)
                            .update({ id: user.id });
                        }
                    }
                }
            },
            session: {
                delete: {
                    after: async (user) => {
                        if (user && user.id) {
                            await db
                            .collection("sessions")
                            .doc(user.id)
                            .delete();
                        }
                    }
                }
            }
        },

        emailAndPassword: {
            enabled: true,
            maxPasswordLength: 128,
            minPasswordLength: 8
        },

        session: {
            cookieCache: {
                enabled: false
            },
            expiresIn: 60 * 60 * 24 * 7,
            updateAge: 60 * 60 * 24
        },

        user: {
            additionalFields: {
                address: { type: "string", required: true },
                description: { type: "string", required: true },
                gender: { type: "string", required: true },
                image_public_id: { type: "string", required: true },
                image_filename: { type: "string", required: true },
                image_filetype: { type: "string", required: true },
                image_resource_type: { type: "string", required: true },
                name_lower: { type: "string", required: true }
            }
        }
    });
}

const authService = new AuthService();

export default authService;