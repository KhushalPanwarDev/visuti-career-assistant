export type Chunk = {
  id: string;
  title: string;
  url: string;
  capturedAt: "2026-12-17";
  text: string;
  aliases: string[];
};

const HOME = "https://visuticareer.com/";
const PLANS = "https://visuticareer.com/our-plans";
const ABOUT = "https://visuticareer.com/about-us";
const CONTACT = "https://visuticareer.com/contact-us";
const TERMS = "https://visuticareer.com/page/terms-conditions";
const CAPTURED = "2026-12-17" as const;

export const corpus: Chunk[] = [
  {
    id: "nri-support",
    title: "NRI documents and reporting support",
    url: PLANS,
    capturedAt: CAPTURED,
    aliases: ["sponsorship", "embassy certificate", "nri documents", "affidavit", "एनआरआई", "दस्तावेज"],
    text: "NRI counselling includes help with embassy certificate legalization and a document checklist covering sponsorship letters, affidavits, passports and visas. The package covers reporting timelines, bank guarantees and fee comparisons in INR and USD. Individual colleges' fees and definitive document requirements are not listed here.",
  },
  {
    id: "app-comparison",
    title: "Visuti app college comparison",
    url: PLANS,
    capturedAt: CAPTURED,
    aliases: ["college view", "app features", "facilities", "student reviews", "ऐप", "तुलना"],
    text: "The Visuti app describes college profiles with student reviews, courses, facilities, fees and placements. The cutoff feature compares historical closing ranks across categories. Historical results do not establish future admission chances.",
  },
  {
    id: "contact",
    title: "Contact Visuti Career",
    url: CONTACT,
    capturedAt: CAPTURED,
    aliases: ["फोन", "नंबर", "पता", "संपर्क", "व्हाट्सएप", "ईमेल", "call", "whatsapp", "email", "office", "jaipur"],
    text: "Call 9145879646. Email contact@visuticareer.com. Office: Visuti Career, Prem Plaza, Chitrakoot Marg, near AU bank, Akruti Apartments, Vaishali Nagar, Jaipur, Rajasthan 302021. Phone hours: Monday to Saturday, 10am to 6pm. The site also offers a callback and a Telegram link. WhatsApp handoff for this assistant uses the same published number, 9145879646.",
  },
  {
    id: "company",
    title: "About Visuti Career",
    url: ABOUT,
    capturedAt: CAPTURED,
    aliases: ["founder", "anshul", "तिवारी", "कंपनी", "about", "iso", "startup india"],
    text: "Visuti Career is operated by Visuti Edu and Tech Private Limited, registered office Prem Plaza, Chitrakoot Marg, Vaishali Nagar, Jaipur 302021, Rajasthan. Founder and CEO is Anshul Tiwari. The about page describes the company as ISO certified and recognized under Startup India. It states 10+ years of experience, 790+ university and institutional tie-ups, 500,000+ students guided, and 12,000+ admission stories. Services named there: NEET rank prediction, college prediction, AI choice filling, counselling tracking, seat matrix analysis, document checklist builder, and admission support for MBBS, BDS, AYUSH, NEET PG, engineering, and study abroad.",
  },
  {
    id: "terms-scope",
    title: "Terms: advisory only, no seat guarantee",
    url: TERMS,
    capturedAt: CAPTURED,
    aliases: ["guarantee", "गारंटी", "सीट", "admission", "agent", "broker", "refund"],
    text: "Terms last updated January 28, 2026. Visuti Career provides career counselling, guidance, and advisory services only, including NEET UG counselling, NEET PG counselling, and IIT / engineering counselling. Services are limited to information, guidance, analysis, updates, and advisory support. The company does not deal in, sell, arrange, reserve, block, influence, or guarantee any admission seat. It makes no warranty of admission or seat allotment. Allotments are governed by authorities such as NTA, MCC, NBE, NMC, JoSAA, state counselling authorities, universities, and institutions. The company is not an agent, broker, or representative of any college or counselling authority and does not receive consideration for seat allotment. Final decisions on registration, choice filling, seat acceptance, and reporting are the subscriber's. All counselling fees are non-refundable, whatever the admission outcome. Disputes are subject to courts at Jaipur, Rajasthan. Delivery modes: mobile app, website, in-office, phone, WhatsApp, email, and online meetings.",
  },
  {
    id: "plan-aiq-predictor",
    title: "All India Quota Predictor",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["aiq", "499", "attempts", "प्राइस", "फीस", "all india"],
    text: "All India Quota Predictor, listed on the homepage bundles. Price ₹499 + GST. The purchase includes 3 prediction attempts. Each time the buyer changes state, category, or marks and generates a new prediction, one attempt is used. After 3 attempts, that purchase cannot generate further predictions. Homepage copy also says 860+ government and private colleges, AIQ and state quota, OBC/SC/ST/EWS category-wise, 2026 cutoffs. Course chips shown with this bundle include All India Quota, BAMS, and BDS.",
  },
  {
    id: "plan-state-predictor",
    title: "State Quota Predictor",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["state quota", "399", "attempts", "राज्य", "फीस"],
    text: "State Quota Predictor, listed on the homepage bundles. Price ₹399 + GST. The purchase includes 3 prediction attempts. Each time the buyer changes state, category, or marks and generates a new prediction, one attempt is used. After 3 attempts, that purchase cannot generate further predictions. Homepage copy also says 860+ government and private colleges, AIQ and state quota, OBC/SC/ST/EWS category-wise, 2026 cutoffs.",
  },
  {
    id: "plan-cutoff-ebook",
    title: "All State Complete Cut off 2025",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["cutoff", "cut-off", "999", "ebook"],
    text: "Homepage bundle: All State Complete Cut off 2025. Price ₹999 + GST. Description on the page: complete cut-off 2025 for government and semi-government colleges with private colleges.",
  },
  {
    id: "plan-details-unlock",
    title: "NEET UG Details Unlock",
    url: PLANS,
    capturedAt: CAPTURED,
    aliases: ["1999", "non premium", "details unlock", "अनलॉक"],
    text: "Non-premium plan. NEET UG Details Unlock. Price ₹1,999 + GST. The page heading says 5 features. The items listed under included are: AI Choice Filling, Application Access, NEET College Predictor, Document Checklist Builder, College View and Comparison, Complete Seat Matrix, Counselling Tracker (the page says LMS and how to make the registration are not included in the tracker), State-wise Guidance, and Live Q&A sessions with a counsellor in unlimited meetings. Not included: WhatsApp Support, Dedicated Counsellor, and Personal Mentorship Sessions with Anshul Tiwari (those are stated as available only in Premium/VIP plans).",
  },
  {
    id: "plan-complete",
    title: "NEET UG complete counselling package 2026",
    url: PLANS,
    capturedAt: CAPTURED,
    aliases: ["9999", "complete package", "पैकेज", "counselling package"],
    text: "Non-premium plan. NEET UG (complete counselling package) 2026. Price ₹9,999 + GST. The page heading says 10 features. The items listed are: AI Choice Filling, Application Access, NEET College Predictor, Document Checklist Builder, College View and Comparison, Choice Filling Tool, Complete Seat Matrix, Counselling Tracker, Allotment Guidance, State-wise Guidance, and Live Q&A sessions with a counsellor in limited meetings.",
  },
  {
    id: "plan-premium-gov",
    title: "Premium Government College Counselling Package",
    url: PLANS,
    capturedAt: CAPTURED,
    aliases: ["42500", "premium", "government", "vip", "मेंटर"],
    text: "Premium plan labelled Government. Price ₹42,500 + GST. Name: Premium Government College Counselling Package. Coverage stated as All India Quota plus State Quota. The page heading says 15 features. Listed items: AI Choice Filling for government colleges, Application Assistance for MCC and state applications, NEET College Predictor for government colleges, Document Checklist Builder, College View and Comparison of 860+ government colleges, Choice Filling Tool, Complete Seat Matrix, Counselling Tracker, Allotment Guidance, State-wise Guidance, Call Support, WhatsApp Support, Dedicated Counsellor, Live Q&A Sessions with Anshul Tiwari, and Personal Mentorship Sessions with Anshul Tiwari.",
  },
  {
    id: "plan-premium-private",
    title: "Premium Private and Government package",
    url: PLANS,
    capturedAt: CAPTURED,
    aliases: ["55000", "private", "premium"],
    text: "Premium plan labelled Private. Price ₹55,000 + GST. Name: Premium Private and Government College Counselling Package. The page heading says 15 features. Listed items: AI Choice Filling, Application Assistance, NEET College Predictor, Document Checklist Builder, College View and Comparison of 860+ colleges, Choice Filling Tool, Complete Seat Matrix, Counselling Tracker, Allotment Guidance, State-wise Guidance, Call Support, WhatsApp Support, Dedicated Counsellor, Live Q&A Sessions with Anshul Tiwari, and Personal Mentorship Sessions with Anshul Tiwari.",
  },
  {
    id: "plan-nri",
    title: "NRI Counselling Package",
    url: PLANS,
    capturedAt: CAPTURED,
    aliases: ["nri", "100000", "1,00,000", "embassy", "oci"],
    text: "NRI plan. Price ₹1,00,000 + GST. NRI Counselling Package items listed on the homepage: NRI application assistance for MCC and state NRI portals, college view and comparison of 500+ colleges with NRI quota, complete NRI seat matrix, counselling round tracking, allotment guidance including NRI fee payment and bank guarantee steps, state-wise NRI guidance, NRI document checklist (embassy certificate, passport, visa, affidavit, sponsorship letter), embassy certificate assistance for countries including UAE, Qatar, Saudi Arabia, USA, UK, and Canada, NRI fee structure guidance in USD and INR, call support, WhatsApp support, and a dedicated NRI counsellor.",
  },
  {
    id: "tools",
    title: "Counselling tools described on the homepage",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["dashboard", "choice filling", "bond", "stipend", "alerts", "tracker"],
    text: "Homepage describes these tools without putting them all inside one price: All-in-One Counselling Dashboard (track rounds, seat allotment updates, state-wise schedules, registration links and dates); AI Choice Filling Assistant (personalized recommendations, rank-based suggestions, cutoff trend analysis); Bond, Stipend and Fee Tracker (state-wise bond, monthly stipend, college fee comparison, service bond penalties); Live Alerts (round results, seat allotment alerts, registration deadline reminders, WhatsApp and app notifications). Separate product lines named on the homepage: NEET UG, NEET PG, and IIT / JEE counselling, plus MBBS abroad.",
  },
  {
    id: "abroad",
    title: "MBBS abroad countries named on the homepage",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["russia", "nepal", "georgia", "kyrgyzstan", "kazakhstan", "tajikistan", "abroad", "विदेश"],
    text: "The homepage names these MBBS abroad destinations: Russia, Nepal, Georgia, Kyrgyzstan, Kazakhstan, and Tajikistan. It describes the offer as expert counselling for affordable and globally recognized MBBS programs abroad. No country-wise fees, university list, or eligibility rules are in this captured text. Do not invent them.",
  },
  {
    id: "news-mcc-stray",
    title: "MCC NEET UG 2026 stray vacancy seat matrix",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["mcc", "stray", "seat matrix", "बंपर"],
    text: "Homepage news item dated Oct 14. Title: MCC NEET UG 2026 Stray Vacancy Round Seat Matrix Released for MBBS, BDS and B.Sc Nursing. The item says the clear vacancy seat matrix lists college-wise, quota-wise, and category-wise vacant seats for General, OBC, EWS, SC, ST, and PwD, and tells candidates to check the official MCC website. This assistant captured the homepage on 2026-12-17. Treat the notice as a dated news item, not a live seat position. Verify on the official MCC site before acting.",
  },
  {
    id: "news-rajasthan-r3",
    title: "Rajasthan NEET UG 2026 Round 3 updates",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["rajasthan", "राजस्थान", "round 3", "sms"],
    text: "Homepage news, captured 2026-12-17. Oct 11: Rajasthan NEET UG 2026 Round 3 provisional seat allotment result for MBBS and BDS was released by the NEET UG Medical and Dental Admission/Counselling Board at SMS Medical College, Jaipur. Candidates were directed to https://ug.neetrajasthan.com. Oct 9: indicative Round 3 seat allotment was released. Oct 5 item: updated Round 3 seat matrix after resignation, dated in the article as 04 October 2026, stated 3,101 MBBS and 467 BDS seats. MBBS breakdown in that item: 231 government, 57 RUHS CMS and RAJMES management, 317 NRI, 2,061 private general, 435 private management. BDS: 19 government, 377 private general, 71 private management. These figures are the contents of that dated notice, not a current vacancy claim. Verify on the official Rajasthan site.",
  },
  {
    id: "news-other-states",
    title: "Other counselling notices on the homepage",
    url: HOME,
    capturedAt: CAPTURED,
    aliases: ["haryana", "ayush", "uttar pradesh", "chhattisgarh", "karnataka", "punjab"],
    text: "Further homepage notices, captured 2026-12-17, all to be verified on the official authority site. Oct 6: Haryana AYUSH UG 2026 Round 2 schedule from Shri Krishna AYUSH University, Kurukshetra, for BAMS and BHMS; registration and preference filling 7-10 October 2026 up to 5:00 PM. Oct 6: UP AYUSH UG 2026 Round 1 for BAMS, BUMS, and BHMS; registration from 6 October 2026 2:00 PM to 12 October 2026 1:00 PM. Sep 30: Chhattisgarh NEET UG 2026 Round 3 registration and choice filling; the item says 424 clear vacancy MBBS and BDS seats and that already-registered candidates must fill choices again. Sep 30: Karnataka AYUSH 2026 Round 1 seat matrix for BAMS, BHMS, and BUMS from KEA. Sep 29: Punjab Round 3 MBBS seat matrix. Sep 30: MCC NEET UG 2026 Round 3 provisional seat allotment result for MBBS, BDS, and B.Sc Nursing. These are dated notices, not live status.",
  },
];

export function chunkById(id: string): Chunk | undefined {
  return corpus.find((chunk) => chunk.id === id);
}
