import type { Hit } from "./retrieve.ts";
import { selectHits } from "./retrieve.ts";
import { commonReply } from "./common.ts";

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type Decision =
  | { action: "reply"; answer: string; sources: { id: string; title: string; url: string }[] }
  | { action: "greet"; answer: string }
  | { action: "refuse_prediction"; answer: string }
  | { action: "refuse_ungrounded"; answer: string }
  | { action: "answer"; hits: Hit[] };

const PREDICTION_PATTERNS: RegExp[] = [
  /\b(my|mera)\b[\s\S]{0,48}\b(rank|marks|score)\b/i,
  /\b(rank|marks|score|रैंक|मार्क्स|अंक)\b[\s\S]{0,48}\d{2,7}/i,
  /\b\d{3,7}\s*(?:neet\s*)?(?:rank|marks|score|अंक|मार्क्स|रैंक)/i,
  /\b(?:scored|got)\s*\d{2,7}\b/i,
  /\b(?:air|cutoff for my rank)\s*[:=-]?\s*\d{2,7}/i,
  /which\s+(government\s+|private\s+)?(mbbs\s+)?college/i,
  /\b(?:can|will) i get\b.{0,48}\b(?:college|seat|mbbs|admission)\b/i,
  /\bpredict my\b/i,
  /(?:कॉलेज|सीट|college|seat|mbbs).{0,40}(?:मिलेग[ाी]|मिल सक|mileg[ai]|mil sak)/i,
  /(?:रैंक|मार्क्स|अंक).{0,32}[0-9०-९]{2,7}/,
  /list\s+government\s+colleges/i,
];

function isHindi(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

function predictionAnswer(question: string): string {
  if (isHindi(question)) {
    return "मैं रैंक या मार्क्स से कॉलेज, कटऑफ या सीट प्रेडिक्ट नहीं कर सकता। Visuti की प्रकाशित शर्तों में काउंसलिंग केवल सलाह है और एडमिशन की गारंटी नहीं है। काउंसलर से 9145879646 पर बात करें।";
  }
  return "I cannot predict a college, cutoff, or seat from a rank or marks. Visuti's published terms say counselling is advisory and does not guarantee admission. A counsellor can look at your case on 9145879646 or WhatsApp.";
}

function ungroundedAnswer(): string {
  return "I’m not sure about that one. Could you rephrase your question? I can help with counselling plans, fees, or how to reach Visuti. You can also call a counsellor at 9145879646.";
}

export function isPersonalizedPrediction(question: string): boolean {
  return PREDICTION_PATTERNS.some((pattern) => pattern.test(question));
}

export function decide(question: string, history?: ChatTurn[]): Decision {
  if (isPersonalizedPrediction(question)) {
    return { action: "refuse_prediction", answer: predictionAnswer(question) };
  }

  if (/^(?:hi+|hey+|hello+|good (?:morning|afternoon|evening)|namaste|नमस्ते|नमस्कार|हाय|हैलो|हेलो)(?: there)?[\s!.,?।👋]*$/iu.test(question.trim())) {
    return {
      action: "greet",
      answer: isHindi(question)
        ? "नमस्ते! Visuti Career में आपका स्वागत है। क्या आप काउंसलिंग प्लान, फीस या काउंसलर से बात करने के बारे में जानना चाहेंगे?"
        : "Hi! Welcome to Visuti Career. Would you like to explore counselling plans, check fees, or speak with a counsellor?",
    };
  }

  const previous = history?.slice(0, -1).reverse().find(turn => turn.role === "user")?.content ?? "";
  const reply = commonReply(question, previous);
  if (reply) return reply;

  const followUp = /^(?:(?:how many )?attempts?|what about (?:that|it)|what does (?:that|it) include|and the price|कितने प्रयास)[\s?!]*$/i;
  const retrievalText = followUp.test(question) || /\bthat purchase\b/i.test(question)
    ? previous + "\n" + question : question;

  const hits = selectHits(retrievalText);
  if (hits.length === 0) {
    return { action: "refuse_ungrounded", answer: isHindi(question)
      ? "मुझे इसका पक्का जवाब नहीं पता। क्या आप अपना सवाल दूसरे शब्दों में पूछ सकते हैं? मैं काउंसलिंग प्लान, फीस और संपर्क की जानकारी दे सकता हूँ। काउंसलर से बात करने के लिए 9145879646 पर कॉल करें।"
      : ungroundedAnswer() };
  }
  return { action: "answer", hits };
}
