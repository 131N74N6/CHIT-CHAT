import db from "./firebase.connection.js";

class FirebaseCollections {
    accounts = db.collection("accounts");
    chatbots = db.collection("chatbots");
    groups = db.collection("groups");
    group_chats = db.collection("group_chats");
    group_members = db.collection("group_members");
    sessions = db.collection("sessions");
    users = db.collection("users");
    user_chats = db.collection("user_chats");
}

const firebaseCollections = new FirebaseCollections();

export default firebaseCollections;