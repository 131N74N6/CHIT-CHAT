import db from "./firebase.connection.js";
import { TBulkDelete, TBulkUpdates, TDataSnap, TDbCollection } from "./firebase.model.js";

class FirebaseHelpers {
    async bulkDelete(props: TBulkDelete) {
        let query: FirebaseFirestore.Query = props.collection;
        for (const [field, op, value] of props.filters) query = query.where(field, op, value);

        const snaps = await query.get();
        if (snaps.empty) return;

        const docs = snaps.docs;

        for (let i = 0; i < docs.length; i += 500) {
            const batch = db.batch();
            docs.slice(i, i + 500).forEach((doc) => batch.delete(doc.ref));
            await batch.commit();
        }
    }

    async bulkUpdate(props: TBulkUpdates) {
        let query: FirebaseFirestore.Query = props.collection;
        for (const [field, op, value] of props.filters) query = query.where(field, op, value);

        const snaps = await query.get();
        if (snaps.empty) return;

        const docs = snaps.docs;

        const payload = this.compact(props.data);
        if (Object.keys(payload).length === 0) return;

        for (let i = 0; i < docs.length; i += 500) {
            const batch = db.batch();
            docs.slice(i, i + 500).forEach((doc) => batch.update(doc.ref, payload));
            await batch.commit();
        }
    }

    compact<S extends Record<string, any>>(props: S) {
        const result: Partial<S> = {};
        for (const [k, z] of Object.entries(props)) {
            if (z !== undefined) (result as any)[k] = z;
        }
        return result;
    }

    chunks<S>(data: S[], total = 30) {
        const result = [];
        for (let i = 0; i < data.length; i += total) result.push(data.slice(i, i + total));
        return result;
    }

    collectionRef(collection: TDbCollection) {
        const collectionRef = collection.doc();
        return collectionRef;
    }

    toDoc<S>(snap: TDataSnap) {
        return { ...(snap.data() ?? {}), id: snap.id } as S;
    }
}

const firebaseHelpers = new FirebaseHelpers();

export default firebaseHelpers;