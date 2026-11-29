import type { VisualDef } from "./defs.ts";

/** The text of the CI/CD for AI visual. */
export const DEF: VisualDef = {
  id: "ci-cd-for-ai",
  title: { en: "A pipeline with an eval gate", bn: "eval গেটসহ একটা পাইপলাইন" },
  promise: {
    en: "Change a prompt, run the evals, and see the gate pass or block. Then see why a run near the threshold needs a tolerance.",
    bn: "একটা প্রম্পট বদলান, eval চালান, আর দেখুন গেট পাস করায় না আটকায়। তারপর দেখুন থ্রেশহোল্ডের কাছের রানে কেন টলারেন্স লাগে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Commit changes prompt", bn: "কমিটে প্রম্পট বদলায়" },
      body: {
        en: "A developer changes a file under prompts/. In an AI app, a one-word change to a prompt can change thousands of answers, so the pipeline starts.",
        bn: "একজন ডেভেলপার prompts/-এর একটা ফাইল বদলান। AI অ্যাপে প্রম্পটের একটা শব্দ বদলালেই হাজার হাজার উত্তর বদলে যেতে পারে, তাই পাইপলাইন চালু হয়।",
      },
      changed: [{ kind: "add", text: { en: "Changed file: prompts/", bn: "বদলানো ফাইল: prompts/" } }],
    },
    {
      title: { en: "Unit tests run", bn: "ইউনিট টেস্ট চলে" },
      body: {
        en: "CI runs the unit tests first. They mock the model, so they pass even when the real answers get worse. Unit tests alone are not enough.",
        bn: "CI আগে ইউনিট টেস্ট চালায়। সেগুলো মডেলকে mock করে, তাই আসল উত্তর খারাপ হলেও পাস করে। শুধু ইউনিট টেস্ট যথেষ্ট নয়।",
      },
      changed: [{ kind: "add", text: { en: "Unit tests pass (mocked)", bn: "ইউনিট টেস্ট পাস (mock)" } }],
    },
    {
      title: { en: "Evals on a pinned model", bn: "পিন করা মডেলে eval" },
      body: {
        en: "The eval job runs because the change is under prompts/. It sends real inputs to the model. The model ID is pinned, so a model change is a code change. The 30 cases are example numbers.",
        bn: "পরিবর্তনটা prompts/-এর মধ্যে, তাই eval জব চলে। সে আসল ইনপুট মডেলে পাঠায়। মডেল ID পিন করা, তাই মডেল বদলানো একটা কোড পরিবর্তন। 30 কেস উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Pinned model ID", bn: "পিন করা মডেল ID" } }, { kind: "add", text: { en: "30 cases (example)", bn: "30 কেস (উদাহরণ)" } }],
    },
    {
      title: { en: "Graders score cases", bn: "গ্রেডার কেস মাপে" },
      body: {
        en: "A code-based grader checks each output by exact match. It is the fastest and most reliable method. Move the slider to change how many cases pass. These numbers are an example.",
        bn: "কোড-ভিত্তিক গ্রেডার exact match দিয়ে প্রতিটা আউটপুট যাচাই করে। এটা সবচেয়ে দ্রুত আর নির্ভরযোগ্য। স্লাইডার সরিয়ে কতটা কেস পাস করে বদলান। সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Each case: pass or fail", bn: "প্রতিটা কেস: পাস বা ফেল" } }],
    },
    {
      title: { en: "Gate checks threshold", bn: "গেট থ্রেশহোল্ড দেখে" },
      body: {
        en: "Pass rate is passed cases divided by all cases. The gate compares it with the threshold. The page's script uses 0.90, and says the threshold is the team's choice.",
        bn: "পাস রেট হলো পাস করা কেসকে মোট কেস দিয়ে ভাগ। গেট সেটাকে থ্রেশহোল্ডের সঙ্গে মেলায়। পেজের স্ক্রিপ্টে 0.90, আর থ্রেশহোল্ড টিমের বেছে নেওয়া।",
      },
      changed: [{ kind: "add", text: { en: "Pass rate vs threshold 90%", bn: "পাস রেট বনাম থ্রেশহোল্ড 90%" } }],
    },
    {
      title: { en: "Pass or block", bn: "পাস বা আটকানো" },
      body: {
        en: "At or above the threshold, the gate opens and the change deploys. Below it, the pull request is blocked. Try the slider: the verdict flips at 27 of 30.",
        bn: "থ্রেশহোল্ডে বা তার ওপরে গেট খোলে আর পরিবর্তন ডিপ্লয় হয়। নিচে হলে pull request আটকে যায়। স্লাইডার চালান: রায় 27 / 30-এ উল্টে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Gate opens or blocks", bn: "গেট খোলে বা আটকায়" } }],
    },
    {
      title: { en: "Break it: flaky runs", bn: "ভাঙুন: flaky রান" },
      body: {
        en: "Run the same prompt three times. Results vary between runs, so one run near the threshold can fail while another passes. Here the noise is 1 case, an example number.",
        bn: "একই প্রম্পট তিনবার চালান। রান থেকে রানে ফল বদলায়, তাই থ্রেশহোল্ডের কাছে একটা রান ফেল করে আরেকটা পাস করতে পারে। এখানে নয়েজ 1 কেস, উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Three runs, three results", bn: "তিন রান, তিন ফল" } }, { kind: "change", text: { en: "One run can fail", bn: "একটা রান ফেল করতে পারে" } }],
    },
    {
      title: { en: "Set a tolerance", bn: "টলারেন্স ঠিক করুন" },
      body: {
        en: "The team allows a tolerance of 1 case, an example value. Now 26 of 30 passes too, so noise alone no longer blocks a change. A real drop still does.",
        bn: "টিম 1 কেসের টলারেন্স দেয়, এটা উদাহরণ মান। এখন 26 / 30-ও পাস করে, তাই শুধু নয়েজে পরিবর্তন আটকায় না। আসল পতন তবু আটকায়।",
      },
      changed: [{ kind: "add", text: { en: "Tolerance ± 1 case", bn: "টলারেন্স ± 1 কেস" } }, { kind: "change", text: { en: "Gate needs 26 of 30", bn: "গেটে লাগে 26 / 30" } }],
    },
  ],
  learn: [
    { text: { en: "Why a pipeline needs evals, not only unit tests", bn: "পাইপলাইনে কেন শুধু ইউনিট টেস্ট নয়, eval-ও লাগে" }, step: 1 },
    { text: { en: "Why the model ID is pinned", bn: "মডেল ID কেন পিন করা হয়" }, step: 2 },
    { text: { en: "How pass rate and threshold make the gate", bn: "পাস রেট আর থ্রেশহোল্ড কীভাবে গেট বানায়" }, step: 4 },
    { text: { en: "Why one run is not a verdict", bn: "কেন একটা রান চূড়ান্ত রায় নয়" }, step: 6 },
    { text: { en: "What a tolerance does", bn: "টলারেন্স কী করে" }, step: 7 },
  ],
  recap: {
    en: "Evals on a pinned model feed a gate: pass rate against a threshold. Results vary between runs, so near the threshold a tolerance keeps noise from blocking. The 30 cases and the 1 case tolerance are examples.",
    bn: "পিন করা মডেলে eval একটা গেটকে খাওয়ায়: থ্রেশহোল্ডের বিপরীতে পাস রেট। রান থেকে রানে ফল বদলায়, তাই থ্রেশহোল্ডের কাছে টলারেন্স নয়েজকে আটকাতে দেয় না। 30 কেস আর 1 কেসের টলারেন্স উদাহরণ।",
  },
};
