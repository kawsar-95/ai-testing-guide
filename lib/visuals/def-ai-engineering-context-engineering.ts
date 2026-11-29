import type { VisualDef } from "./defs.ts";

/** The text of the context-engineering visual. The sizes and prices are example numbers. */
export const DEF: VisualDef = {
  id: "ai-engineering-context-engineering",
  title: { en: "Packing the context window", bn: "কনটেক্সট উইন্ডো গোছানো" },
  promise: {
    en: "Rebuild a bloated prompt into a stable prefix plus a small tail, and watch tokens, cached share and cost.",
    bn: "ফোলা প্রম্পটকে স্থির প্রিফিক্স আর ছোট লেজে সাজান, আর টোকেন, ক্যাশ অংশ ও খরচ দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Stuff everything in", bn: "সব ঠেসে দেওয়া" },
      body: {
        en: "The first version sends the whole API spec (300 pages), all 40 old test plans, and the story. Example numbers: 500 tokens a page, 1,000 a plan. Use the slider to change the pages.",
        bn: "প্রথম ভার্সন পুরো API স্পেক (300 পৃষ্ঠা), পুরোনো 40টা টেস্ট প্ল্যান আর স্টোরি পাঠায়। উদাহরণ সংখ্যা: পৃষ্ঠায় 500 টোকেন, প্ল্যানে 1,000। স্লাইডারে পৃষ্ঠা বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Spec, plans, story in one prompt", bn: "স্পেক, প্ল্যান, স্টোরি এক প্রম্পটে" } }],
    },
    {
      title: { en: "The window overflows", bn: "উইন্ডো উপচে পড়ে" },
      body: {
        en: "The context window holds all text for one response, and the response counts too. In this example the prompt alone is over a 128,000-token window. As tokens grow, accuracy and recall fall: context rot.",
        bn: "কনটেক্সট উইন্ডো একটা রেসপন্সের সব টেক্সট ধরে, রেসপন্সও গোনা হয়। এই উদাহরণে শুধু প্রম্পটই 128,000 টোকেনের উইন্ডো ছাড়িয়ে যায়। টোকেন বাড়লে নির্ভুলতা কমে: context rot।",
      },
      changed: [{ kind: "add", text: { en: "Gauge over the window", bn: "গেজ উইন্ডো ছাড়িয়েছে" } }, { kind: "add", text: { en: "Context rot: accuracy falls", bn: "context rot: নির্ভুলতা কমে" } }],
    },
    {
      title: { en: "Stable parts first", bn: "স্থির অংশ আগে" },
      body: {
        en: "Prompt caching reuses the start of a prompt. The order is tools, system, messages. So the team's test case format and 3 good examples go first. They never change, so the cache can reuse them.",
        bn: "প্রম্পট ক্যাশিং প্রম্পটের শুরুর অংশ আবার ব্যবহার করে। ক্রম: tools, system, messages। তাই টিমের টেস্ট কেস ফরম্যাট আর 3টা ভালো উদাহরণ আগে যায়। এগুলো বদলায় না, তাই ক্যাশ আবার ব্যবহার করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "System prompt + 3 examples first", bn: "সিস্টেম প্রম্পট + 3 উদাহরণ আগে" } }, { kind: "add", text: { en: "Cache reuses the prefix", bn: "ক্যাশ প্রিফিক্স আবার ব্যবহার করে" } }],
    },
    {
      title: { en: "Story goes last", bn: "স্টোরি শেষে" },
      body: {
        en: "The user story and its acceptance criteria change with each request, so they go at the end. The stable prefix stays the same. The spec and plans still fill the window.",
        bn: "ইউজার স্টোরি আর তার acceptance criteria প্রতিটা রিকুয়েস্টে বদলায়, তাই এগুলো শেষে যায়। স্থির প্রিফিক্স একই থাকে। স্পেক আর প্ল্যান এখনো উইন্ডো ভরে রাখে।",
      },
      changed: [{ kind: "change", text: { en: "Story moved to the end", bn: "স্টোরি শেষে সরল" } }],
    },
    {
      title: { en: "Load on demand", bn: "দরকারে লোড করুন" },
      body: {
        en: "Just in time: the model gets a get_endpoint_spec tool and loads only the 2 endpoints the story names. Example numbers: 4 pages, 2,000 tokens. The rebuilt context has no list of 40 old plans.",
        bn: "Just in time: মডেল একটা get_endpoint_spec টুল পায়, আর স্টোরিতে নাম থাকা শুধু 2টা endpoint লোড করে। উদাহরণ সংখ্যা: 4 পৃষ্ঠা, 2,000 টোকেন। নতুন কনটেক্সটে 40 প্ল্যানের তালিকা নেই।",
      },
      changed: [{ kind: "change", text: { en: "Spec: only 2 endpoints", bn: "স্পেক: শুধু 2টা endpoint" } }, { kind: "change", text: { en: "Tokens fall, cached share rises", bn: "টোকেন কমে, ক্যাশ অংশ বাড়ে" } }],
    },
    {
      title: { en: "Count before sending", bn: "পাঠানোর আগে গোনা" },
      body: {
        en: "Before each call the app uses the token counting endpoint and logs the number. The endpoint takes the same input as a message request. Example numbers: about 4,500 tokens, far under the window.",
        bn: "প্রতিটা কলের আগে অ্যাপ token counting endpoint ব্যবহার করে আর সংখ্যাটা লগ করে। endpoint মেসেজ রিকুয়েস্টের মতোই ইনপুট নেয়। উদাহরণ সংখ্যা: প্রায় 4,500 টোকেন, উইন্ডোর অনেক নিচে।",
      },
      changed: [{ kind: "add", text: { en: "count_tokens before each call", bn: "প্রতি কলের আগে count_tokens" } }],
    },
    {
      title: { en: "Key text at the edges", bn: "জরুরি টেক্সট কিনারায়" },
      body: {
        en: "The acceptance criteria go at the very end, near the question, not in the middle of a long block. A 2023 study found older models often did best with key text at the start or the end.",
        bn: "acceptance criteria একদম শেষে, প্রশ্নের কাছে যায়, লম্বা ব্লকের মাঝখানে নয়। 2023 সালের একটা গবেষণায় পুরোনো মডেলগুলো জরুরি টেক্সট শুরুতে বা শেষে থাকলে প্রায়ই ভালো করত।",
      },
      changed: [{ kind: "add", text: { en: "Acceptance criteria at the end", bn: "acceptance criteria শেষে" } }],
    },
    {
      title: { en: "Break it: change the prefix", bn: "ভাঙুন: প্রিফিক্স বদলান" },
      body: {
        en: "Now put a timestamp at the top of the system prompt. It changes the prefix on every request, so the cache cannot be reused. Cached share drops to 0%. Example number: 20 tokens.",
        bn: "এবার সিস্টেম প্রম্পটের মাথায় একটা টাইমস্ট্যাম্প রাখুন। এটা প্রতিটা রিকুয়েস্টে প্রিফিক্স বদলে দেয়, তাই ক্যাশ আবার ব্যবহার করা যায় না। ক্যাশ অংশ 0% হয়ে যায়। উদাহরণ সংখ্যা: 20 টোকেন।",
      },
      changed: [{ kind: "add", text: { en: "Timestamp at the top", bn: "মাথায় টাইমস্ট্যাম্প" } }, { kind: "change", text: { en: "Cache miss, share 0%", bn: "ক্যাশে নেই, অংশ 0%" } }],
    },
  ],
  learn: [
    { text: { en: "Why more context is not always better", bn: "বেশি কনটেক্সট কেন সবসময় ভালো নয়" }, step: 1 },
    { text: { en: "Why the stable part goes first", bn: "স্থির অংশ কেন আগে যায়" }, step: 2 },
    { text: { en: "How just-in-time loading shrinks the prompt", bn: "just-in-time লোড কীভাবে প্রম্পট ছোট করে" }, step: 4 },
    { text: { en: "Why you count tokens before sending", bn: "পাঠানোর আগে কেন টোকেন গোনেন" }, step: 5 },
    { text: { en: "What breaks the cache", bn: "কী ক্যাশ ভাঙে" }, step: 7 },
  ],
  recap: {
    en: "Put the stable part first and the story last, load only what the story needs, and count tokens. A changed prefix breaks the cache. All sizes and prices here are example numbers.",
    bn: "স্থির অংশ আগে আর স্টোরি শেষে রাখুন, স্টোরির যা দরকার শুধু তা লোড করুন, আর টোকেন গুনুন। প্রিফিক্স বদলালে ক্যাশ ভাঙে। এখানকার সব সাইজ ও দাম উদাহরণ সংখ্যা।",
  },
};
