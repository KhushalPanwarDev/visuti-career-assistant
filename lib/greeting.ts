const greeting = /^(?:hi+|hey+|hello+|good (?:morning|afternoon|evening)|namaste|नमस्ते|नमस्कार|हाय|हैलो|हेलो)(?: there)?[\s!.,?।👋]*$/iu;

export function greetingReply(message: string, previousUserMessage = ""): string | undefined {
  if (!greeting.test(message.trim())) return;
  const repeat = greeting.test(previousUserMessage.trim());
  if (/[\u0900-\u097f]/.test(message)) {
    return repeat ? "नमस्ते! आप क्या जानना चाहेंगे?" : "नमस्ते! मैं काउंसलिंग प्लान और फीस के बारे में आपकी कैसे मदद कर सकता हूँ?";
  }
  if (repeat) return "Hi! What would you like to know?";
  return "Hi! I can help you compare plans, check fees, or reach a counsellor. Where would you like to start?";
}
