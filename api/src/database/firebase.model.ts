export type TBulkDelete = {
    collection: FirebaseFirestore.CollectionReference;
    filters: Array<[string, FirebaseFirestore.WhereFilterOp, any]>;
}

export type TBulkUpdates = {
    collection: FirebaseFirestore.CollectionReference;
    data: Record<string, any>;
    filters: Array<[string, FirebaseFirestore.WhereFilterOp, any]>;
}

export type TDataSnap = FirebaseFirestore.DocumentSnapshot | FirebaseFirestore.QueryDocumentSnapshot;