import type { VisualDef } from "./defs.ts";

/** The text of the Calling LLM APIs visual. The token counts and times are example numbers. */
export const DEF: VisualDef = {
  id: "calling-llm-apis",
  title: { en: "One request, one response", bn: "একটা রিকুয়েস্ট, একটা রেসপন্স" },
  promise: {
    en: "Send a request, read the response, then switch streaming on and see the first text arrive sooner.",
    bn: "একটা রিকুয়েস্ট পাঠান, রেসপন্স পড়ুন, তারপর স্ট্রিমিং চালু করে দেখুন প্রথম টেক্সট আগে আসে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Build the request body", bn: "রিকুয়েস্ট বডি বানান" },
      body: {
        en: "The app builds the JSON body with 3 fields: model, max_tokens and messages. max_tokens is the largest number of tokens the model may write.",
        bn: "অ্যাপ ৩টা ফিল্ড দিয়ে JSON বডি বানায়: model, max_tokens আর messages। max_tokens হলো মডেল সর্বোচ্চ কতগুলো টোকেন লিখতে পারবে।",
      },
      changed: [{ kind: "add", text: { en: "Body: model, max_tokens, messages", bn: "বডি: model, max_tokens, messages" } }],
    },
    {
      title: { en: "Send with the key", bn: "key সহ পাঠান" },
      body: {
        en: "The app sends POST /v1/messages with 3 headers: the API key, the API version and the content type. Next, the model starts to write.",
        bn: "অ্যাপ ৩টা হেডার সহ POST /v1/messages পাঠায়: API key, API ভার্সন আর কনটেন্ট টাইপ। এরপর মডেল লিখতে শুরু করে।",
      },
      changed: [{ kind: "add", text: { en: "Request with the key header", bn: "key হেডার সহ রিকুয়েস্ট" } }, { kind: "add", text: { en: "Time bar starts", bn: "সময়ের বার শুরু" } }],
    },
    {
      title: { en: "The response arrives", bn: "রেসপন্স আসে" },
      body: {
        en: "The response is JSON. content holds the text. usage counts the tokens: 25 in and 200 out (example numbers). Without streaming, the user sees text only at the end.",
        bn: "রেসপন্স হলো JSON। content-এ টেক্সট থাকে। usage টোকেন গোনে: 25 ইন আর 200 আউট (উদাহরণের সংখ্যা)। স্ট্রিমিং ছাড়া ব্যবহারকারী টেক্সট দেখেন শেষে।",
      },
      changed: [{ kind: "add", text: { en: "content and usage fields", bn: "content আর usage ফিল্ড" } }, { kind: "add", text: { en: "Text shows at 4400 ms", bn: "টেক্সট দেখা যায় 4400 ms-এ" } }],
    },
    {
      title: { en: "Read stop_reason", bn: "stop_reason পড়ুন" },
      body: {
        en: "stop_reason says why the model stopped. end_turn is a natural end, so the answer is complete. Check it before you show the text.",
        bn: "stop_reason বলে মডেল কেন থামল। end_turn মানে স্বাভাবিক শেষ, তাই উত্তর সম্পূর্ণ। টেক্সট দেখানোর আগে এটা চেক করুন।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: end_turn", bn: "থামার কারণ: end_turn" } }],
    },
    {
      title: { en: "Switch to streaming", bn: "স্ট্রিমিং চালু করুন" },
      body: {
        en: "With \"stream\": true the API sends the answer in small parts. Use the switch to compare. The first text shows at 420 ms, the total stays 4400 ms (example numbers).",
        bn: "\"stream\": true দিলে API উত্তরটা ছোট অংশে পাঠায়। সুইচ দিয়ে তুলনা করুন। প্রথম টেক্সট 420 ms-এ আসে, মোট সময় 4400 ms-ই থাকে (উদাহরণের সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Switch: whole or stream", bn: "সুইচ: পুরো বা স্ট্রিম" } }, { kind: "change", text: { en: "Stream: first text at 420 ms", bn: "স্ট্রিম: প্রথম টেক্সট 420 ms-এ" } }],
    },
    {
      title: { en: "Tokens arrive as events", bn: "টোকেন ইভেন্ট হয়ে আসে" },
      body: {
        en: "Each server-sent event brings a few tokens, so the user reads while the model writes. At 50 tokens/s (example), the total time is still 4400 ms.",
        bn: "প্রতিটা server-sent event কয়েকটা টোকেন আনে, তাই মডেল লেখার সময়ই ব্যবহারকারী পড়েন। 50 টোকেন/s হলে (উদাহরণ) মোট সময় এখনো 4400 ms।",
      },
      changed: [{ kind: "add", text: { en: "Token ticks fill the bar", bn: "টোকেন টিক বার ভরায়" } }],
    },
    {
      title: { en: "Break it: low max_tokens", bn: "ভাঙুন: কম max_tokens" },
      body: {
        en: "Now max_tokens is 60, too low for a 200-token answer (example numbers). The model stops after 60 tokens, at 1600 ms.",
        bn: "এবার max_tokens হলো 60, ২০০ টোকেনের উত্তরের জন্য খুব কম (উদাহরণের সংখ্যা)। মডেল 60 টোকেনের পর, 1600 ms-এ থামে।",
      },
      changed: [{ kind: "change", text: { en: "max_tokens: 60", bn: "max_tokens সীমা: 60" } }, { kind: "change", text: { en: "Output: 60 tokens", bn: "আউটপুট: 60 টোকেন" } }],
    },
    {
      title: { en: "The answer is cut off", bn: "উত্তর কেটে গেছে" },
      body: {
        en: "stop_reason is max_tokens, so the answer is cut off. Code that shows the text without this check shows a broken answer.",
        bn: "stop_reason হলো max_tokens, তাই উত্তর কেটে গেছে। এই চেক ছাড়া টেক্সট দেখালে একটা ভাঙা উত্তর দেখানো হয়।",
      },
      changed: [{ kind: "change", text: { en: "stop_reason: max_tokens", bn: "থামার কারণ: max_tokens" } }, { kind: "add", text: { en: "Answer cut off", bn: "উত্তর কাটা" } }],
    },
  ],
  learn: [
    { text: { en: "What goes in a request", bn: "রিকুয়েস্টে কী কী থাকে" }, step: 1 },
    { text: { en: "What a response holds", bn: "রেসপন্সে কী থাকে" }, step: 2 },
    { text: { en: "Why to check stop_reason", bn: "stop_reason কেন চেক করবেন" }, step: 7 },
    { text: { en: "What streaming changes", bn: "স্ট্রিমিং কী বদলায়" }, step: 5 },
  ],
  recap: {
    en: "Streaming shows the first text early, but the total time is the same. Always check stop_reason: max_tokens means the answer is cut off. Token counts and times are example numbers.",
    bn: "স্ট্রিমিং প্রথম টেক্সট আগে দেখায়, কিন্তু মোট সময় একই থাকে। সবসময় stop_reason চেক করুন: max_tokens মানে উত্তর কেটে গেছে। টোকেন সংখ্যা আর সময় উদাহরণের সংখ্যা।",
  },
};
