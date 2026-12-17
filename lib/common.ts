import { chunkById } from "../content/corpus.ts";

function reply(answer: string, id?: string) {
  const source = id && chunkById(id);
  return {
    action: "reply" as const,
    answer,
    sources: source ? [{ id: source.id, title: source.title, url: source.url }] : [],
  };
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim()
    .replace(/^(?:hi+|hey|hello|नमस्ते) /, "");
}

const fees = /^(?:(?:what are|what is|tell me|how much|your|the|visuti|ki|ka|kya|hai|hain|kitni|kitna|batao|please|pls|की|क्या|है|हैं|कितनी|बताओ|बताएं|आपकी) )*(?:fees?|price|pricing|cost|charges|फीस|फ़ीस|शुल्क)(?: (?:kya|hai|hain|kitni|kitna|batao|please|pls|क्या|है|हैं|कितनी|बताओ|बताएं))*$/;
const counselling = /^(?:neet (?:ug )?|ug )?(?:counsell?ing|counsell?ing plans?|plans?|काउंसलिंग|काउन्सलिंग|प्लान|neet ug|ug)$/;
const predictor = /^(?:college |neet )?(?:predictor|प्रेडिक्टर)$/;
const options = /^(?:aiq|all india quota|state(?: quota)?|details unlock|complete(?: counselling)?(?: package)?|nri|premium government|premium private)$/;

export function commonReply(question: string, previous: string) {
  const q = normalize(question);
  const last = normalize(previous);
  if (/^(yes|yes please|haan|हाँ|हां)$/.test(q)) {
    return reply(/^(हाँ|हां)$/.test(q)
      ? "आप क्या जानना चाहेंगे — काउंसलिंग फीस, प्रेडिक्टर की कीमत या संपर्क की जानकारी?"
      : "Which would you like? Try “Counselling fees”, “Predictor prices” or “Contact details”.");
  }
  const hindi = /[\u0900-\u097f]/.test(q);
  const hinglish = /\b(?:kya|hai|chahiye|batao|kitni|karo|dhanyavad)\b/.test(q);
  const say = (english: string, devanagari: string, roman = english) =>
    hindi ? devanagari : hinglish ? roman : english;

  if (/^(?:thanks?(?: you| a lot)?|thank you(?: so much)?|thx|ty|धन्यवाद|शुक्रिया|dhanyavad|shukriya)$/.test(q)) {
    return reply(say("You're welcome! Is there anything else I can help with?",
      "आपका स्वागत है! क्या आप कुछ और पूछना चाहेंगे?", "Aapka swagat hai! Aur kuch poochna hai?"));
  }
  if (/\b(?:call ?back|call me|speak (?:to|with) a counsell?or|talk to a counsell?or|call karo)\b|कॉल ?बैक|कॉल करें/.test(q)) {
    return reply(say("Message a counsellor on WhatsApp, or call 9145879646 Monday to Saturday, 10am–6pm.",
      "WhatsApp पर संदेश भेजें या सोमवार से शनिवार सुबह 10 से शाम 6 बजे तक 9145879646 पर कॉल करें।",
      "WhatsApp par message karein ya 9145879646 par call karein."), "contact");
  }
  if (/\b(?:refunds?|refundable|money back)\b|रिफंड|रिफ़ंड|पैसे वापस/.test(q)) {
    return reply(say("Visuti’s terms say counselling fees are non-refundable, regardless of the admission outcome. For a specific payment, call 9145879646.",
      "Visuti की शर्तों के अनुसार एडमिशन मिले या न मिले, काउंसलिंग फीस वापस नहीं होती। अपने भुगतान के बारे में 9145879646 पर कॉल करें।",
      "Visuti ki terms ke mutabik counselling fees refund nahi hoti, chahe admission mile ya nahi. Payment ke liye 9145879646 par call karein."), "terms-scope");
  }
  const topicRequest = q.replace(/^(?:please )?(?:show me|give me|share|tell me about|can i get|what are|what is|how (?:can|do) i) /, "")
    .replace(/^(?:your|the|visuti(?: career)?) /, "")
    .replace(/ (?:please|kya hai|batao|क्या हैं|बताएं)$/, "");
  if (/^(?:terms?(?: (?:and )?conditions)?|t c|tnc|conditions|शर्तें|नियम और शर्तें)$/.test(topicRequest)) {
    return reply(say("Visuti provides counselling and guidance. Admission and seat allotment are not guaranteed. Counselling fees are non-refundable, even if you don’t get a seat. You’re responsible for registration, choice filling and reporting. See the full terms below.",
      "Visuti काउंसलिंग और मार्गदर्शन देता है। एडमिशन या सीट की गारंटी नहीं है। सीट न मिलने पर भी काउंसलिंग फीस वापस नहीं होती। रजिस्ट्रेशन, चॉइस फिलिंग और रिपोर्टिंग आपकी ज़िम्मेदारी है।",
      "Visuti counselling aur guidance deta hai. Admission ya seat ki guarantee nahi hai. Counselling fees refund nahi hoti. Registration, choice filling aur reporting aapki zimmedari hai."), "terms-scope");
  }
  if (/^(?:contact(?: (?:details?|info|information|number|us|you|visuti(?: career)?))?|call|phone|mobile|number|phone number|whatsapp|email|address|office|location|office hours|संपर्क(?: विवरण| जानकारी)?|पता|फोन|नंबर|ईमेल|फोन नंबर)$/.test(topicRequest)) {
    return reply(say("Call 9145879646 Monday to Saturday, 10am–6pm. Email contact@visuticareer.com.\nOffice: Prem Plaza, Chitrakoot Marg, Vaishali Nagar, Jaipur 302021.",
      "फ़ोन 9145879646 (सोमवार से शनिवार, सुबह 10 से शाम 6 बजे तक)। ईमेल contact@visuticareer.com। पता प्रेम प्लाज़ा, चित्रकूट मार्ग, वैशाली नगर, जयपुर 302021।"), "contact");
  }
  if (/^(?:help|menu|what can you do|how can you help|मदद)$/.test(q)) {
    return reply(say("Ask about plan prices, predictor attempts, refund terms or office hours. Which would you like?",
      "आप प्लान की फीस, प्रेडिक्टर, रिफंड या ऑफिस के समय के बारे में पूछ सकते हैं।"));
  }
  if (/^(?:bye|goodbye|see you|अलविदा)$/.test(q)) return reply(say("Goodbye! All the best with counselling.", "शुभकामनाएँ!"));
  if (/\b(?:basic|elite|neet pg|jee|iit|abroad)\b/.test(q) && /\b(?:fees?|price|cost|charges)\b/.test(q)) {
    return reply("I don’t have a verified price for that option. Please call 9145879646 to confirm.", "contact");
  }
  const topic = q.replace(/^(?:what is |how much is |tell me |show me )?(?:the )?/, "").replace(/ prices$/, " price")
    .replace(/^(?:price|fees?|cost) (?:of|for) /, "")
    .replace(/ (?:ki |की )?(?:fees?|price|cost|फीस|शुल्क)(?: (?:kya|hai|kitni|batao|क्या|है|कितनी))*$/u, "")
    .replace(/^(aiq|all india quota|state quota) predictor$/, "$1");
  const subject = fees.test(q) ? last.replace(/^(aiq|all india quota|state quota) predictor$/, "$1") : topic;
  if (counselling.test(subject) || predictor.test(subject) || options.test(subject)) {
    const ids = counselling.test(subject) ? ["details-unlock", "complete", "premium-gov", "premium-private", "nri"]
      : predictor.test(subject) ? ["aiq-predictor", "state-predictor"]
      : [subject.startsWith("state") ? "state-predictor" : /^(aiq|all india)/.test(subject) ? "aiq-predictor"
        : subject.startsWith("complete") ? "complete" : subject === "premium government" ? "premium-gov"
        : subject === "premium private" ? "premium-private" : subject.replace(" ", "-")];
    const plans = ids.map(id => chunkById("plan-" + id));
    const rows = plans.map(plan => {
      const price = plan?.text.match(/Price (₹[\d,]+ \+ GST)/)?.[1];
      return price && plan ? plan.title + " — " + price : null;
    });
    if (rows.every(Boolean)) {
      const result = reply([say("Published prices", "प्रकाशित फीस", "Visuti ke listed prices"), ...rows].join("\n"), plans[0]?.id);
      if (plans.length > 1 && result.sources[0]) result.sources[0].title = counselling.test(subject) ? "Counselling plans" : "Predictor prices";
      return result;
    }
  }
  if (fees.test(q)) {
    return reply(say("Which fees would you like to check — counselling plans or college predictors?",
      "आप किसकी फीस जानना चाहते हैं — काउंसलिंग प्लान या कॉलेज प्रेडिक्टर?",
      "Aap counselling plans ki fees pooch rahe hain ya college predictor ki?"));
  }
}
