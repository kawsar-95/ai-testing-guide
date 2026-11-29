import type { VisualDef } from "./defs.ts";

/** The text of the agent-orchestration visual. The seconds are example numbers, not measured. */
export const DEF: VisualDef = {
  id: "agent-orchestration",
  title: { en: "Five workflow patterns, one task", bn: "পাঁচটা ওয়ার্কফ্লো প্যাটার্ন, একটাই কাজ" },
  promise: {
    en: "Follow the question “Is build 4.2 ready to ship?” through each pattern and watch the calls and the time change.",
    bn: "“Is build 4.2 ready to ship?” প্রশ্নটাকে প্রতিটা প্যাটার্নের ভেতর দিয়ে অনুসরণ করুন আর কল ও সময় বদলাতে দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Start with one call", bn: "একটা কল দিয়ে শুরু" },
      body: {
        en: "Anthropic advises the simplest solution that works. For many apps, one good model call with retrieval and examples is enough. Here one call takes 2 s (example numbers).",
        bn: "Anthropic সবচেয়ে সহজ কাজের সমাধানের পরামর্শ দেয়। অনেক অ্যাপের জন্য সার্চ আর উদাহরণসহ একটা ভালো মডেল কলই যথেষ্ট। এখানে একটা কল 2 s নেয় (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "One model call: 2 s", bn: "একটা মডেল কল: 2 s" } }],
    },
    {
      title: { en: "Prompt chaining", bn: "প্রম্পট চেইনিং" },
      body: {
        en: "Each call works on the output of the call before. Three calls in a row take 3 × 2 s = 6 s. A code “gate” can check each step.",
        bn: "প্রতিটা কল আগের কলের আউটপুট নিয়ে কাজ করে। পরপর তিনটা কল নেয় 3 × 2 s = 6 s। একটা কোড “gate” প্রতিটা ধাপ পরীক্ষা করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Chain: 3 calls, 6 s", bn: "চেইন: 3টা কল, 6 s" } }, { kind: "change", text: { en: "The hub is not needed", bn: "হাব লাগে না" } }],
    },
    {
      title: { en: "Routing", bn: "রাউটিং" },
      body: {
        en: "Classify the input first, then send it to a special prompt or model. Only one branch runs, so here it is 2 calls and 4 s.",
        bn: "আগে ইনপুটকে শ্রেণিতে ভাগ করুন, তারপর একটা বিশেষ প্রম্পট বা মডেলে পাঠান। শুধু একটা শাখা চলে, তাই এখানে 2টা কল আর 4 s।",
      },
      changed: [{ kind: "add", text: { en: "Router picks one branch", bn: "রাউটার একটা শাখা বাছে" } }, { kind: "change", text: { en: "2 calls, 4 s", bn: "2টা কল, 4 s" } }],
    },
    {
      title: { en: "Parallelization", bn: "প্যারালালাইজেশন" },
      body: {
        en: "Run parts at the same time. Use the switch: one by one takes 6 s, at the same time takes 2 s. Same 3 calls, less waiting. Merging in code counts as 0 s here.",
        bn: "অংশগুলো একসঙ্গে চালান। সুইচ দিয়ে দেখুন: একটার পর একটা চললে 6 s, একসঙ্গে চললে 2 s। একই 3টা কল, অপেক্ষা কম। কোডে জোড়া এখানে 0 s ধরা হয়েছে।",
      },
      changed: [{ kind: "add", text: { en: "Switch: one by one or together", bn: "সুইচ: একটা একটা বা একসঙ্গে" } }, { kind: "change", text: { en: "At the same time: 2 s", bn: "একসঙ্গে: 2 s" } }],
    },
    {
      title: { en: "Orchestrator-workers", bn: "অর্কেস্ট্রেটর-ওয়ার্কার" },
      body: {
        en: "A lead model plans while it runs, sends parts to workers, then combines their results: 5 calls. Workers together: 6 s. One by one: 10 s. Multi-agent systems used about 15 times the tokens of a chat.",
        bn: "একটা লিড মডেল চলার সময় পরিকল্পনা করে, অংশগুলো ওয়ার্কারদের পাঠায়, তারপর ফলাফল জোড়ে: 5টা কল। ওয়ার্কাররা একসঙ্গে: 6 s। একটা একটা: 10 s। অনেক এজেন্টের সিস্টেম একটা চ্যাটের প্রায় 15 গুণ টোকেন নিয়েছে।",
      },
      changed: [{ kind: "add", text: { en: "Lead plans, then combines", bn: "লিড পরিকল্পনা করে, তারপর জোড়ে" } }, { kind: "add", text: { en: "Tokens: about 15×", bn: "টোকেন: প্রায় 15×" } }],
    },
    {
      title: { en: "Evaluator-optimizer", bn: "ইভ্যালুয়েটর-অপ্টিমাইজার" },
      body: {
        en: "One call writes. Another call checks it and gives feedback, in a loop. Here the draft passes on round 2: 4 calls and 8 s. It fits clear criteria and feedback that helps.",
        bn: "একটা কল লেখে। আরেকটা কল যাচাই করে মতামত দেয়, একটা লুপে। এখানে ড্রাফট ২য় রাউন্ডে পাস করে: 4টা কল আর 8 s। পরিষ্কার মানদণ্ড আর কাজের মতামত থাকলে এটা মানায়।",
      },
      changed: [{ kind: "add", text: { en: "Writer and checker loop", bn: "লেখক আর যাচাইকারীর লুপ" } }, { kind: "change", text: { en: "Passes on round 2: 8 s", bn: "২য় রাউন্ডে পাস: 8 s" } }],
    },
    {
      title: { en: "Set a budget", bn: "বাজেট ঠিক করুন" },
      body: {
        en: "If the checker never accepts, the loop never ends. Loops show up first in counts of calls per task. Set a budget and alert when a run goes over it. Example budget: 8 calls.",
        bn: "যাচাইকারী কখনও মেনে না নিলে লুপ কখনও শেষ হয় না। প্রতিটা কাজের কল গুনলে লুপ সবার আগে ধরা পড়ে। একটা বাজেট ঠিক করুন, রান সেটা ছাড়ালে অ্যালার্ট দিন। নমুনা বাজেট: 8টা কল।",
      },
      changed: [{ kind: "add", text: { en: "Budget: 8 calls", bn: "বাজেট: 8টা কল" } }, { kind: "change", text: { en: "Run stops, alert raised", bn: "রান থামে, অ্যালার্ট আসে" } }],
    },
  ],
  learn: [
    { text: { en: "The five workflow patterns", bn: "পাঁচটা ওয়ার্কফ্লো প্যাটার্ন" }, step: 5 },
    { text: { en: "Why a router runs only one branch", bn: "রাউটার কেন একটাই শাখা চালায়" }, step: 2 },
    { text: { en: "Why parallel runs wait less", bn: "parallel রান কেন কম অপেক্ষা করে" }, step: 3 },
    { text: { en: "Why a loop needs a budget", bn: "লুপের কেন বাজেট দরকার" }, step: 6 },
  ],
  recap: {
    en: "The same task costs different calls and time in each pattern. Parallel workers wait less, and a loop needs a budget. The seconds are example numbers, not measured.",
    bn: "একই কাজে প্রতিটা প্যাটার্নে কল আর সময় আলাদা লাগে। parallel ওয়ার্কার কম অপেক্ষা করে, আর লুপের বাজেট দরকার। সেকেন্ডগুলো নমুনা সংখ্যা, মাপা নয়।",
  },
};
