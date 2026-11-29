import type { VisualDef } from "./defs.ts";

/** The text of the vector-database quality visual. Only the 95% and 70% are the page's; the rest are example numbers. */
export const DEF: VisualDef = {
  id: "vector-db-quality-performance",
  title: { en: "Recall drops as the corpus grows", bn: "কর্পাস বাড়লে রিকল কমে" },
  promise: {
    en: "Grow the corpus with a fixed search width and watch recall fall. Then widen ef_search and see the time rise.",
    bn: "নির্দিষ্ট সার্চ প্রস্থ রেখে কর্পাস বাড়ান আর রিকল কমতে দেখুন। তারপর ef_search বাড়ান আর সময় বাড়তে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Small corpus, high recall", bn: "ছোট কর্পাস, বেশি রিকল" },
      body: {
        en: "Ten thousand documents and a fixed ef_search of 64. The index finds 95% of the relevant ones. The page gives this number as an example.",
        bn: "দশ হাজার ডকুমেন্ট আর ef_search নির্দিষ্ট 64। ইনডেক্স প্রাসঙ্গিকগুলোর ৯৫% খুঁজে পায়। পেজ সংখ্যাটা উদাহরণ হিসেবে দেয়।",
      },
      changed: [{ kind: "add", text: { en: "10k documents, recall 95%", bn: "10k ডকুমেন্ট, রিকল 95%" } }],
    },
    {
      title: { en: "The corpus grows", bn: "কর্পাস বাড়ে" },
      body: {
        en: "Now 100k documents, with near-duplicates and more languages. The search width stays at 64, so the index spreads thinner. Recall is 87% (example numbers).",
        bn: "এখন 100k ডকুমেন্ট, সঙ্গে near-duplicate আর আরও ভাষা। সার্চ প্রস্থ 64-ই থাকে, তাই ইনডেক্স পাতলা হয়ে ছড়ায়। রিকল 87% (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "100k documents, recall 87%", bn: "100k ডকুমেন্ট, রিকল 87%" } }],
    },
    {
      title: { en: "A million documents", bn: "দশ লাখ ডকুমেন্ট" },
      body: {
        en: "One million documents, same ef_search of 64. Recall falls to 70%, the page's example. No code changed. Only the corpus grew.",
        bn: "দশ লাখ ডকুমেন্ট, ef_search সেই 64। রিকল নেমে 70% হয়, পেজের উদাহরণ। কোড বদলায়নি। শুধু কর্পাস বেড়েছে।",
      },
      changed: [{ kind: "add", text: { en: "1M documents, recall 70%", bn: "1M ডকুমেন্ট, রিকল 70%" } }, { kind: "change", text: { en: "Recall fell, code did not change", bn: "রিকল কমল, কোড বদলায়নি" } }],
    },
    {
      title: { en: "Widen ef_search", bn: "ef_search বাড়ান" },
      body: {
        en: "A wider search normally improves recall. The dashed bars show ef_search 256. Use the slider to set ef_search yourself and watch the bars move.",
        bn: "বড় সার্চ প্রস্থ সাধারণত রিকল বাড়ায়। ড্যাশ বারগুলো ef_search 256 দেখায়। স্লাইডার (slider) দিয়ে নিজে ef_search ঠিক করুন আর বার নড়তে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Dashed bars: ef_search 256", bn: "ড্যাশ বার: ef_search 256" } }, { kind: "add", text: { en: "Slider for ef_search", bn: "ef_search-এর স্লাইডার" } }],
    },
    {
      title: { en: "Wider costs time", bn: "প্রস্থ বাড়লে সময় লাগে" },
      body: {
        en: "A wider search slows queries. Example numbers: at 1M documents, ef_search 256 takes 98 ms and 64 takes 26 ms. Test recall and time together.",
        bn: "বড় সার্চ প্রস্থ কোয়েরি ধীর করে। উদাহরণ সংখ্যা: 1M ডকুমেন্টে ef_search 256 নেয় 98 ms, আর 64 নেয় 26 ms। রিকল আর সময় একসাথে টেস্ট করুন।",
      },
      changed: [{ kind: "add", text: { en: "Query time bars (example)", bn: "কোয়েরি সময়ের বার (উদাহরণ)" } }],
    },
    {
      title: { en: "Write, query at once", bn: "লিখে সঙ্গে সঙ্গে query" },
      body: {
        en: "The write succeeded, but the index has not caught up. Example numbers: lag 800 ms. A query 100 ms later misses the new document. The test catches the index lag.",
        bn: "write সফল হয়েছে, কিন্তু ইনডেক্স এখনো ধরতে পারেনি। উদাহরণ সংখ্যা: লেগ 800 ms। 100 ms পরের query নতুন ডকুমেন্ট পায় না। টেস্ট ইনডেক্স লেগ ধরে।",
      },
      changed: [{ kind: "add", text: { en: "Write, then query at 100 ms", bn: "write, তারপর 100 ms-এ query" } }, { kind: "add", text: { en: "Result: not found", bn: "ফল: পাওয়া যায়নি" } }],
    },
    {
      title: { en: "Waiting hides the lag", bn: "অপেক্ষা লেগ লুকায়" },
      body: {
        en: "A test that waits queries after the index has caught up, here at 1000 ms. It finds the document and catches nothing. The lag is still there for real users.",
        bn: "যে টেস্ট অপেক্ষা করে সে ইনডেক্স ধরার পর query করে, এখানে 1000 ms-এ। সে ডকুমেন্ট পায় আর কিছুই ধরে না। আসল ব্যবহারকারীর জন্য লেগ থেকেই যায়।",
      },
      changed: [{ kind: "change", text: { en: "Query at 1000 ms: found", bn: "1000 ms-এ query: পাওয়া গেল" } }],
    },
  ],
  learn: [
    { text: { en: "Why recall can fall as the corpus grows", bn: "কর্পাস বাড়লে রিকল কেন কমতে পারে" }, step: 2 },
    { text: { en: "What a wider ef_search buys", bn: "বড় ef_search কী দেয়" }, step: 3 },
    { text: { en: "What a wider search costs", bn: "বড় সার্চের দাম কী" }, step: 4 },
    { text: { en: "Why a test must query right after a write", bn: "write-এর ঠিক পরে কেন query করতে হয়" }, step: 5 },
  ],
  recap: {
    en: "With a fixed search width, recall falls as the corpus grows. A wider ef_search buys recall and costs time. Query right after a write, or the index lag stays hidden. Only 95% and 70% come from the page.",
    bn: "নির্দিষ্ট সার্চ প্রস্থে কর্পাস বাড়লে রিকল কমে। বড় ef_search রিকল কেনে আর সময় খরচ করে। write-এর ঠিক পরে query করুন, নইলে ইনডেক্স লেগ লুকিয়ে থাকে। শুধু 95% আর 70% পেজ থেকে।",
  },
};
