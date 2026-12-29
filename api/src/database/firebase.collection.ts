import db from "./firebase.connection";

class FirebaseCollections {
    accounts = db.collection("accounts");
    chatbots = db.collection("chatbots");
    group_chats = db.collection("group_chats");
    group_members = db.collection("group_members");
    group_profiles = db.collection("group_profiles");
    sessions = db.collection("sessions");
    users = db.collection("users");
    user_chats = db.collection("user_chats");
}

const firebaseCollections = new FirebaseCollections();

export default firebaseCollections;