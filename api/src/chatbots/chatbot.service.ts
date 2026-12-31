import { processQuestion } from "../open-router/open-router.service.js";
import { TChatBot } from "./chatbot.model.js";
import chatBotRepository from "./chatbot.repository.js";

class ChatBotService {
    async deleteAllMessages(user_id: string) {
        await chatBotRepository.deleteAllMessages(user_id);
    }

    async deleteChosenMessages(ids: string[]) {
        await chatBotRepository.deleteChosenMessages(ids);
    }

    async sendQuestion(props: TChatBot["addQuestion"]) {
        const botAnswer = await processQuestion(props.question);

        const newQuestion = await chatBotRepository.sendQuestion({ 
            question: props.question, user_id: props.user_id 
        });

        await chatBotRepository.sendAnswerToUser({
            answer: botAnswer.result, user_id: props.user_id, question_id: newQuestion.question_id
        });

        return botAnswer.result;
    }

    async showAllChatBotResults(props: TChatBot["filtered"]) {
        return await chatBotRepository.showAllChatBotResults(props);
    }
}

const chatBotService = new ChatBotService();

export default chatBotService;