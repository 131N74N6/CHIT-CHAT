import { TUserData } from "../auths/auth.model.js";
import firebaseCollections from "../database/firebase.collection.js";
import firebaseHelpers from "../database/firebase.helper.js";
import { ChitChatApiError } from "../errors/error.service.js";
import { TChatBot } from "./chatbot.model.js";

class ChatBotRepository {
    async deleteAllMessages(user_id: string) {
        await firebaseHelpers.bulkDelete({
            collection: firebaseCollections.chatbots,
            filters: [["user_id", "==", user_id.trim()]]
        });
    }

    async deleteChosenMessages(ids: string[]) {
        const messageIds = ids.map((id) => id.trim());

        for (const chunk of firebaseHelpers.chunks(messageIds, 30)) {
            await firebaseHelpers.bulkDelete({
                collection: firebaseCollections.chatbots,
                filters: [["__name__", "in", chunk]]
            });
        }
    }
    
    async sendAnswerToUser(props: TChatBot["showAnswer"]) {
        const chatBotRef = firebaseHelpers.collectionRef(firebaseCollections.chatbots);
        const userSnap = await firebaseCollections.users
        .doc(props.user_id.trim())
        .get();

        if (!userSnap.exists) throw new ChitChatApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new ChitChatApiError(404, "failed to get user");

        await chatBotRef.set({
            id: chatBotRef.id,
            created_at: new Date(),
            role: "ai/bot",
            answer: props.answer,
            user_id: (user as TUserData).id.trim(),
            question_id: props.question_id.trim()
        });
    }
    
    async sendQuestion(props: TChatBot["addQuestion"]) {
        const chatBotRef = firebaseHelpers.collectionRef(firebaseCollections.chatbots);
        const userSnap = await firebaseCollections.users
        .doc(props.user_id.trim())
        .get();

        if (!userSnap.exists) throw new ChitChatApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new ChitChatApiError(404, "failed to get user");

        await chatBotRef.set({
            id: chatBotRef.id,
            created_at: new Date(),
            question: props.question.trim(),
            role: "user/human",
            user_id: (user as TUserData).id.trim()
        });

        return { question: props.question.trim(), question_id: chatBotRef.id }
    }

    async showAllChatBotResults(props: TChatBot["filtered"]) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const chatbot = await firebaseCollections.chatbots
        .where("user_id", "==", props.user_id.trim())
        .limit(limit)
        .offset(skip)
        .get();

        return chatbot.docs.map((doc) => firebaseHelpers.toDoc<TChatBot["data"]>(doc));
    }
}

const chatBotRepository = new ChatBotRepository();

export default chatBotRepository;