import type { Bn } from "../bn.ts";
import type { ULTRALEARNING_UI } from "../ultralearning/ui.ts";

/** The Bangla twin of ULTRALEARNING_UI. */
export const ULTRALEARNING_UI_BN: Bn<typeof ULTRALEARNING_UI> = {
  navLabel: "আল্ট্রালার্নিং",
  siteTitle: "আল্ট্রালার্নিং রোডম্যাপ",
  description:
    "এই সাইটের ৮০/২০ আল্ট্রালার্নিং পরিকল্পনা: ২৩টি টপিক ৪টি টায়ারে ভাগ করা, সাথে মাস্টারি কুইজ, স্পেসড-রিপিটিশন রিভিউ এবং দুর্বল জায়গার অ্যানালিটিক্স। সব ডেটা শুধু এই ব্রাউজারে থাকে।",
  eyebrow: "আল্ট্রালার্নিং",
  heading: "৮০/২০ পরিকল্পনা",
  lede: "২৩টি টপিক, বাস্তব প্রভাব অনুযায়ী ৪টি টায়ারে ভাগ করা। কেন গুরুত্বপূর্ণ তা পড়ুন, অনুশীলন করুন, তারপর কুইজ দিন — শুধু পেজ দেখলেই মাস্টারি হয় না।",
  docLinkLabel: "পূর্ণ লিখিত রোডম্যাপ পড়ুন (docs/ultralearning-roadmap.md)",
  essentialLabel: "অপরিহার্য",
  optionalLabel: "ঐচ্ছিক — প্রয়োজনে শিখুন",
  effortLabel: (hours: number) => `~${hours} ঘণ্টা মনোযোগী অধ্যয়ন`,
  prereqLabel: "পূর্বশর্ত",
  prereqNone: "কিছু নেই",
  whyHeading: "কেন গুরুত্বপূর্ণ",
  understandHeading: "বুঝতে হবে",
  doHeading: "করতে পারতে হবে",
  exerciseHeading: "অনুশীলন",
  masteryHeading: "মাস্টারির মানদণ্ড",
  overlapHeading: "যার সাথে ওভারল্যাপ করে",

  summaryHeading: "আপনার লার্নিং অ্যানালিটিক্স",
  tierCompletionLabel: (tier: number, pct: number) => `টায়ার ${tier}: ${pct}% মাস্টার হয়েছে`,
  masteredLabel: "মাস্টার হয়েছে",
  studyingLabel: "চলছে",
  notStartedLabel: "শুরু হয়নি",

  dueHeading: "রিভিউর জন্য বাকি",
  dueEmpty: "কিছুই বাকি নেই। নতুন টপিক পড়তে থাকুন, অথবা পরে আবার আসুন।",
  dueCount: (n: number) => `এখনই ${n}টি টপিক বাকি`,
  reviewNow: "এখনই রিভিউ করুন",

  weakHeading: "যেসব জায়গায় মনোযোগ দরকার",
  weakEmpty: "এই মুহূর্তে কোনো দুর্বল জায়গা নেই। চমৎকার কাজ।",
  weakReasonLowScore: "কম কুইজ স্কোর",
  weakReasonOverdue: "রিভিউ পেরিয়ে গেছে",
  weakReasonStuck: "পড়া হয়েছে কিন্তু মাস্টার হয়নি",

  quizStart: "কুইজ দিন",
  quizRetake: "আবার কুইজ দিন",
  quizReview: "কুইজ রিভিউ করুন",
  quizSubmit: "উত্তর জমা দিন",
  quizClose: "বন্ধ করুন",
  quizScore: (score: number) => `স্কোর: ${score}%`,
  quizPassed: "পাস — টপিক মাস্টার হয়েছে",
  quizFailed: "এখনো হয়নি — উপাদান আবার দেখে আবার চেষ্টা করুন",
  quizNextReview: (date: string) => `পরবর্তী রিভিউ: ${date}`,
  quizAttempts: (n: number) => `এ পর্যন্ত ${n}টি চেষ্টা`,
};
