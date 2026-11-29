import type { VisualDef } from "./defs.ts";

/** The text of the model-evaluation visual. */
export const DEF: VisualDef = {
  id: "ai-model-evaluation",
  title: { en: "One pass is not a score", bn: "একটা পাস মানে স্কোর নয়" },
  promise: {
    en: "Run the same task several times and watch pass@k rise while pass^k falls as k grows.",
    bn: "একই টাস্ক কয়েকবার চালান আর দেখুন k বাড়লে pass@k বাড়ে কিন্তু pass^k কমে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Define success criteria", bn: "সাফল্যের মানদণ্ড ঠিক করুন" },
      body: {
        en: "Start with a clear criterion. In the support-bot example, the ticket must be resolved, with a target of 95%. Without a target, no score can say pass or fail.",
        bn: "শুরু করুন পরিষ্কার মানদণ্ড দিয়ে। সাপোর্ট বটের উদাহরণে টিকিট সমাধান হতেই হবে, লক্ষ্য 95%। লক্ষ্য না থাকলে কোনো স্কোর পাস বা ফেল বলতে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "Criterion: ticket resolved", bn: "মানদণ্ড: টিকিট সমাধান" } }, { kind: "add", text: { en: "Target 95%", bn: "লক্ষ্য 95%" } }],
    },
    {
      title: { en: "Build the dataset", bn: "ডেটাসেট বানান" },
      body: {
        en: "Collect tasks that mirror real use, plus edge cases. The page's example runs 150 tasks. Many automatically graded tasks beat a few graded by hand.",
        bn: "আসল ব্যবহারের মতো টাস্ক জোগাড় করুন, সঙ্গে এজ কেস। পেজের উদাহরণে 150টা টাস্ক চলে। হাতে গ্রেড করা কয়েকটার চেয়ে স্বয়ংক্রিয় গ্রেড করা অনেক টাস্ক ভালো।",
      },
      changed: [{ kind: "add", text: { en: "150 tasks and edge cases", bn: "150 টাস্ক ও এজ কেস" } }],
    },
    {
      title: { en: "Choose a grader", bn: "একটা গ্রেডার বেছে নিন" },
      body: {
        en: "Each answer needs a grader. Code is the fastest and most reliable: it checks the refund record. A human or an LLM judge can score tone, but costs more or needs checking.",
        bn: "প্রতিটা উত্তরের একটা গ্রেডার লাগে। কোড সবচেয়ে দ্রুত ও নির্ভরযোগ্য: সে রিফান্ডের রেকর্ড দেখে। মানুষ বা LLM বিচারক ভঙ্গি মাপতে পারে, কিন্তু খরচ বেশি বা যাচাই লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Code grader checks the record", bn: "কোড গ্রেডার রেকর্ড দেখে" } }],
    },
    {
      title: { en: "Run one trial", bn: "একটা ট্রায়াল চালান" },
      body: {
        en: "Run the task once. The grader says pass. With a 75% success rate per trial (the page's example), one pass looks like a 75% score. It hides how much the output varies.",
        bn: "টাস্কটা একবার চালান। গ্রেডার বলে পাস। প্রতি ট্রায়ালে 75% সাফল্যের হারে (পেজের উদাহরণ) একটা পাস 75% স্কোরের মতো দেখায়। আউটপুট কতটা বদলায়, তা লুকিয়ে থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Trial 1: pass", bn: "ট্রায়াল 1: পাস" } }, { kind: "add", text: { en: "Both bars: 75.0%", bn: "দুটো বারই: 75.0%" } }],
    },
    {
      title: { en: "Run k trials", bn: "k-টা ট্রায়াল চালান" },
      body: {
        en: "Output varies, so run several trials. Drag the slider to change k. pass@k asks for at least 1 pass and rises. pass^k asks for all passes and falls. The trial row is example numbers.",
        bn: "আউটপুট বদলায়, তাই কয়েকটা ট্রায়াল চালান। k বদলাতে স্লাইডার টানুন। pass@k অন্তত 1টা পাস চায় আর বাড়ে। pass^k সবগুলো পাস চায় আর কমে। ট্রায়ালের সারি নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "k trials in a row", bn: "এক সারিতে k-টা ট্রায়াল" } }, { kind: "change", text: { en: "Bars move apart", bn: "বার দুটো আলাদা হয়" } }],
    },
    {
      title: { en: "Read both bars", bn: "দুটো বার পড়ুন" },
      body: {
        en: "Same system, two stories. At k = 3, pass@k is 98.4% and passes the 95% target. pass^k is about 42% and misses it. For flows that users see, report pass^k.",
        bn: "একই সিস্টেম, দুটো গল্প। k = 3 হলে pass@k 98.4%, লক্ষ্য 95% পার হয়। pass^k প্রায় 42%, লক্ষ্য ছোঁয় না। ইউজার যে ফ্লো দেখেন, তার জন্য pass^k জানান।",
      },
      changed: [{ kind: "add", text: { en: "Target line at 95%", bn: "95%-এ লক্ষ্যের রেখা" } }, { kind: "change", text: { en: "pass@k above, pass^k below", bn: "pass@k উপরে, pass^k নিচে" } }],
    },
    {
      title: { en: "Break it: judge unchecked", bn: "ভাঙুন: বিচারক যাচাই হয়নি" },
      body: {
        en: "Now the grader is an LLM judge nobody checked. Judges can favour answers by position, length, or their own writing. Compare the judge with 50 human ratings before you trust any bar.",
        bn: "এবার গ্রেডার একটা LLM বিচারক, যাকে কেউ যাচাই করেনি। বিচারক অবস্থান, দৈর্ঘ্য বা নিজের লেখা উত্তরের পক্ষ নিতে পারে। কোনো বারে ভরসা করার আগে বিচারককে মানুষের 50টা রেটিংয়ের সঙ্গে মেলান।",
      },
      changed: [{ kind: "change", text: { en: "Grader: unchecked LLM judge", bn: "গ্রেডার: যাচাই-না-হওয়া LLM বিচারক" } }, { kind: "add", text: { en: "Check against 50 human ratings", bn: "মানুষের 50 রেটিংয়ে মেলান" } }],
    },
  ],
  learn: [
    { text: { en: "Why a good eval needs a target", bn: "ভালো eval-এর কেন লক্ষ্য লাগে" }, step: 0 },
    { text: { en: "What a grader does", bn: "গ্রেডার কী করে" }, step: 2 },
    { text: { en: "Why one trial hides flaky output", bn: "কেন একটা ট্রায়াল অস্থির আউটপুট লুকায়" }, step: 4 },
    { text: { en: "How pass@k and pass^k differ", bn: "pass@k আর pass^k কীভাবে আলাদা" }, step: 5 },
    { text: { en: "Why an LLM judge must be checked", bn: "LLM বিচারককে কেন যাচাই করতে হয়" }, step: 6 },
  ],
  recap: {
    en: "Output varies, so run several trials. pass@k (at least one passes) rises with k; pass^k (all pass) falls. The 75% per-trial rate is the page's example. The trial row is an example.",
    bn: "আউটপুট বদলায়, তাই কয়েকটা ট্রায়াল চালান। k বাড়লে pass@k (অন্তত একটা পাস) বাড়ে; pass^k (সব পাস) কমে। প্রতি ট্রায়ালে 75% পেজের উদাহরণ। ট্রায়ালের সারি নমুনা।",
  },
};
