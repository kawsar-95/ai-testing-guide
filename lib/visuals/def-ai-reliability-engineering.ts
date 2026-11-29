import type { VisualDef } from "./defs.ts";

/** The text of the "Retries that multiply" visual. */
export const DEF: VisualDef = {
  id: "ai-reliability-engineering",
  title: { en: "Retries that multiply", bn: "যে রিট্রাই গুণ হয়ে বাড়ে" },
  promise: {
    en: "One user message becomes 9 API calls when two retry layers stack. Remove one layer, then add a timeout and a fallback.",
    bn: "দুটো রিট্রাই স্তর একসাথে থাকলে একটা ইউজার মেসেজ 9টা API কল হয়ে যায়। একটা স্তর সরান, তারপর টাইমআউট ও ফলব্যাক দিন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One request, API busy", bn: "একটা অনুরোধ, API ব্যস্ত" },
      body: {
        en: "A user sends one message. The API is overloaded and answers 529. With no retry, that is one API call and one failure.",
        bn: "একজন ব্যবহারকারী একটা মেসেজ পাঠান। API ওভারলোডেড, সে 529 দেয়। রিট্রাই না থাকলে এটা একটা API কল ও একটা ব্যর্থতা।",
      },
      changed: [{ kind: "add", text: { en: "API overloaded: 529", bn: "API ওভারলোডেড: 529" } }],
    },
    {
      title: { en: "SDK retries 2 times", bn: "SDK 2 বার রিট্রাই করে" },
      body: {
        en: "By default the SDK retries 2 times and waits longer each time. One message now makes up to 3 attempts at the API.",
        bn: "ডিফল্টে SDK 2 বার রিট্রাই করে এবং প্রতিবার বেশি অপেক্ষা করে। এখন একটা মেসেজ API-তে সর্বোচ্চ 3টা attempt করে।",
      },
      changed: [
        { kind: "add", text: { en: "SDK: 2 retries, backoff", bn: "SDK: 2 রিট্রাই, backoff" } },
        { kind: "change", text: { en: "API calls: 1 to 3", bn: "API কল: 1 থেকে 3" } },
      ],
    },
    {
      title: { en: "App loop wraps SDK", bn: "অ্যাপ লুপ SDK ঘিরে" },
      body: {
        en: "The team adds its own retry loop around the SDK. It tries each call up to 3 times. Each try runs all 3 SDK attempts again. Slider values are example numbers.",
        bn: "দল SDK-এর চারপাশে নিজেদের রিট্রাই লুপ বসায়। সে প্রতিটা কল সর্বোচ্চ 3 বার চেষ্টা করে। প্রতিটা চেষ্টায় SDK-এর 3টা attempt আবার চলে। স্লাইডারের মান উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "App retry loop around SDK", bn: "SDK ঘিরে অ্যাপের রিট্রাই লুপ" } }],
    },
    {
      title: { en: "3 × 3 = 9 calls", bn: "3 × 3 = 9 কল" },
      body: {
        en: "Layers multiply, they do not add. 3 app tries × 3 SDK attempts = 9 calls to an API that is already overloaded. Drag the slider: example values 1 to 5.",
        bn: "স্তরগুলো গুণ হয়, যোগ হয় না। 3 অ্যাপ চেষ্টা × 3 SDK attempt = 9 কল, এমন API-তে যা আগেই ওভারলোডেড। স্লাইডার টানুন: উদাহরণ মান 1 থেকে 5।",
      },
      changed: [{ kind: "change", text: { en: "API calls: 3 to 9", bn: "API কল: 3 থেকে 9" } }],
    },
    {
      title: { en: "Keep one layer", bn: "একটা স্তর রাখুন" },
      body: {
        en: "Remove the outer loop. Only the SDK retries, with its exponential backoff. One message is back to at most 3 calls.",
        bn: "বাইরের লুপ সরান। শুধু SDK রিট্রাই করে, তার exponential backoff সহ। একটা মেসেজ আবার সর্বোচ্চ 3 কলে ফিরে এল।",
      },
      changed: [
        { kind: "change", text: { en: "App loop removed", bn: "অ্যাপ লুপ সরানো হলো" } },
        { kind: "change", text: { en: "API calls: 9 to 3", bn: "API কল: 9 থেকে 3" } },
      ],
    },
    {
      title: { en: "Timeout at 30 s", bn: "30 s-এ টাইমআউট" },
      body: {
        en: "Set a timeout of 30 seconds, not the 10-minute SDK default. Users leave long before 10 minutes. The two bars are drawn to scale.",
        bn: "SDK-এর 10 মিনিটের ডিফল্টের বদলে 30 সেকেন্ডের টাইমআউট দিন। ব্যবহারকারীরা 10 মিনিটের অনেক আগেই চলে যান। দুটো বার মাপমতো আঁকা।",
      },
      changed: [{ kind: "add", text: { en: "Timeout 30 s, not 10 min", bn: "টাইমআউট 30 s, 10 min নয়" } }],
    },
    {
      title: { en: "Fallback, not blank", bn: "ফলব্যাক, ফাঁকা নয়" },
      body: {
        en: "When the retries fail, the bot shows a short message and a link to a human agent. This is a degraded response, not a blank screen.",
        bn: "রিট্রাই ফেল করলে বট একটা ছোট মেসেজ ও একজন মানুষ এজেন্টের লিংক দেখায়। এটা degraded response, ফাঁকা স্ক্রিন নয়।",
      },
      changed: [{ kind: "add", text: { en: "Fallback message and human link", bn: "ফলব্যাক মেসেজ ও মানুষের লিংক" } }],
    },
    {
      title: { en: "Ramp traffic slowly", bn: "ট্রাফিক ধীরে বাড়ান" },
      body: {
        en: "Before a campaign, grow traffic slowly. A sharp rise in usage can hit ramp limits. The bar heights are example numbers.",
        bn: "ক্যাম্পেইনের আগে ট্রাফিক ধীরে বাড়ান। ব্যবহার হঠাৎ বাড়লে ramp limit-এ পড়তে পারে। বারের উচ্চতা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Slow ramp, not a sharp one", bn: "ধীর বাড়া, হঠাৎ নয়" } }],
    },
  ],
  learn: [
    { text: { en: "Why stacked retries multiply the calls", bn: "স্তর করা রিট্রাই কেন কল গুণ করে" }, step: 3 },
    { text: { en: "Why one retry layer is enough", bn: "কেন একটা রিট্রাই স্তরই যথেষ্ট" }, step: 4 },
    { text: { en: "Why to set a 30 s timeout", bn: "কেন 30 s টাইমআউট দিতে হয়" }, step: 5 },
    { text: { en: "What a fallback shows the user", bn: "ফলব্যাক ব্যবহারকারীকে কী দেখায়" }, step: 6 },
  ],
  recap: {
    en: "Two retry layers made 3 × 3 = 9 calls to an overloaded API. One layer makes 3. Add a 30 s timeout, a fallback, and a slow traffic ramp. Slider and bar values are examples.",
    bn: "দুটো রিট্রাই স্তর ওভারলোডেড API-তে 3 × 3 = 9 কল করল। একটা স্তরে 3। 30 s টাইমআউট, একটা ফলব্যাক ও ধীর ট্রাফিক বাড়া যোগ করুন। স্লাইডার ও বারের মান উদাহরণ।",
  },
};
