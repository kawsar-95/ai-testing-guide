import type { VisualDef } from "./defs.ts";

/** The text of the episodic-memory visual. The scores are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "episodic-memory",
  title: { en: "An agent reads its diary", bn: "এজেন্ট তার ডায়েরি পড়ে" },
  promise: {
    en: "Watch a past fix get scored and pulled into a new prompt.",
    bn: "একটা পুরোনো ফিক্স স্কোর পায় আর নতুন প্রম্পটে ঢোকে, তা দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Monday: first fix fails", bn: "সোমবার: প্রথম ফিক্স ব্যর্থ" },
      body: {
        en: "A coding assistant fixes a flaky test in checkout.spec.ts. Its first fix adds a fixed wait. The test still fails in CI.",
        bn: "একটা coding assistant checkout.spec.ts-এর একটা flaky টেস্ট ঠিক করে। প্রথম ফিক্সে সে fixed wait যোগ করে। CI-তে টেস্ট তবুও ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Episode: fixed wait, failed", bn: "এপিসোড: fixed wait, ব্যর্থ" } }],
    },
    {
      title: { en: "Second fix passes", bn: "দ্বিতীয় ফিক্স সফল" },
      body: {
        en: "The second fix waits for a network response. This time the test passes.",
        bn: "দ্বিতীয় ফিক্স network response-এর জন্য অপেক্ষা করে। এবার টেস্ট পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "Episode: network wait, passed", bn: "এপিসোড: network wait, সফল" } }],
    },
    {
      title: { en: "Both saved to log", bn: "দুটোই লগে সেভ" },
      body: {
        en: "The assistant writes both tries to its episode log, with the file and the date. The log now holds 2 episodes.",
        bn: "assistant দুটো চেষ্টাই file আর তারিখসহ episode log-এ লিখে রাখে। লগে এখন 2টা এপিসোড।",
      },
      changed: [{ kind: "change", text: { en: "Log: 2 episodes", bn: "লগ: 2টা এপিসোড" } }],
    },
    {
      title: { en: "Thursday: new flaky test", bn: "বৃহস্পতিবার: নতুন flaky টেস্ট" },
      body: {
        en: "Now cart.spec.ts turns flaky. The log also gets a Wednesday episode from another file (example). The agent cannot read the whole log each time.",
        bn: "এবার cart.spec.ts flaky হয়। লগে বুধবারের আরেকটা file-এর এপিসোডও আছে (নমুনা)। agent প্রতিবার পুরো লগ পড়তে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "Wednesday episode (example)", bn: "বুধবারের এপিসোড (নমুনা)" } }, { kind: "change", text: { en: "Log: 3 episodes", bn: "লগ: 3টা এপিসোড" } }],
    },
    {
      title: { en: "Score each episode", bn: "প্রতিটা এপিসোডে স্কোর" },
      body: {
        en: "Retrieval adds three parts: relevance, recency, importance. Example numbers: recency is 0.95 per day, importance is a whole number from the LLM, divided by 10.",
        bn: "retrieval তিনটা অংশ যোগ করে: relevance, recency, importance। নমুনা সংখ্যা: recency দিনে 0.95, importance LLM-এর দেওয়া পূর্ণ সংখ্যা, 10 দিয়ে ভাগ।",
      },
      changed: [{ kind: "add", text: { en: "Score = relevance + recency + importance", bn: "স্কোর = relevance + recency + importance" } }],
    },
    {
      title: { en: "Best episode enters prompt", bn: "সেরা এপিসোড প্রম্পটে" },
      body: {
        en: "The top score takes the prompt slot (k = 1, example). The network-wait episode wins, so the agent skips the fixed wait and tries the network wait first.",
        bn: "সেরা স্কোর প্রম্পটের জায়গা পায় (k = 1, নমুনা)। network-wait এপিসোড জেতে, তাই agent fixed wait বাদ দিয়ে আগে network wait চেষ্টা করে।",
      },
      changed: [{ kind: "add", text: { en: "Prompt: top episode", bn: "প্রম্পট: সেরা এপিসোড" } }],
    },
    {
      title: { en: "Break it: stale wins", bn: "ভাঙুন: পুরোনোটা হারে" },
      body: {
        en: "Drag the age slider. Recency fades, so after 16 days the weaker Wednesday episode takes the slot. A test should ask which one the team wants.",
        bn: "বয়সের স্লাইডার টানুন। recency কমে যায়, তাই 16 দিন পরে দুর্বল বুধবারের এপিসোড জায়গাটা নেয়। টেস্টে জিজ্ঞেস করুন টিম কোনটা চায়।",
      },
      changed: [{ kind: "change", text: { en: "Older episode loses its slot", bn: "পুরোনো এপিসোড জায়গা হারায়" } }],
    },
  ],
  learn: [
    { text: { en: "What an episode log stores", bn: "episode log কী রাখে" }, step: 2 },
    { text: { en: "The three parts of a retrieval score", bn: "retrieval স্কোরের তিনটা অংশ" }, step: 4 },
    { text: { en: "How the best episode enters the prompt", bn: "সেরা এপিসোড কীভাবে প্রম্পটে ঢোকে" }, step: 5 },
    { text: { en: "Why recency can make an old episode lose", bn: "recency কেন পুরোনো এপিসোডকে হারায়" }, step: 6 },
  ],
  recap: {
    en: "The agent saves episodes, scores each one by relevance, recency and importance, and sends the top ones to the prompt. As an episode gets older, its score falls. The numbers are examples.",
    bn: "agent এপিসোড সেভ করে, relevance, recency আর importance দিয়ে প্রতিটায় স্কোর দেয়, আর সেরাগুলো প্রম্পটে পাঠায়। এপিসোড পুরোনো হলে স্কোর কমে। সংখ্যাগুলো নমুনা।",
  },
};
