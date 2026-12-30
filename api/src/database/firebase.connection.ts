import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

function connect() {
    const variables = ["FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY", "FIREBASE_PROJECT_ID"] as const;
    const missing = variables.filter((variable) => !process.env[variable]?.trim());

    if (missing.length) {
        const message = `[firebase] missing environment: ${missing.join(', ')}`;
        console.error(message);
        throw new Error(message);
    }

    if (!getApps().length) {
        initializeApp({
            credential: cert({
                projectId:   process.env.FIREBASE_PROJECT_ID!,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
                privateKey:  process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n").replace(/^"|"$/g, ''),
            }),
        });
    }

    const firestore = getFirestore();
    firestore.settings({ preferRest: true });
    // console.log("connected to firebase/firestore");
    return firestore;
}

const db = connect();

export default db;