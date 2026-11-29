import type { VisualDef } from "./defs.ts";

/** The text of the ESB visual. App counts are example numbers; the link counts are arithmetic. */
export const DEF: VisualDef = {
  id: "esb",
  title: { en: "Point to point versus a bus", bn: "পয়েন্ট টু পয়েন্ট বনাম বাস" },
  promise: {
    en: "Add apps and watch the direct links grow, then put an enterprise service bus in the middle and see what it saves and what it risks.",
    bn: "অ্যাপ বাড়ান আর সরাসরি লিংক বাড়তে দেখুন, তারপর মাঝখানে enterprise service bus বসান আর দেখুন সে কী বাঁচায় এবং কী ঝুঁকি আনে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Apps, own formats", bn: "অ্যাপ, নিজস্ব ফরম্যাট" },
      body: {
        en: "Each application has its own data format. They must talk to each other. Use the slider to choose how many apps there are (example numbers, 3 to 8).",
        bn: "প্রতিটি অ্যাপ্লিকেশনের নিজের ডেটা ফরম্যাট আছে। তাদের একে অপরের সাথে কথা বলতে হবে। স্লাইডার দিয়ে অ্যাপের সংখ্যা বাছুন (নমুনা সংখ্যা, 3 থেকে 8)।",
      },
      changed: [{ kind: "add", text: { en: "Apps, each with its own format", bn: "অ্যাপ, প্রতিটির নিজস্ব ফরম্যাট" } }],
    },
    {
      title: { en: "Wire every pair", bn: "প্রতি জোড়া তার দিন" },
      body: {
        en: "Without an ESB, each owner connects directly to every service it needs. Each link is point to point. For n apps that is n(n-1)/2 links.",
        bn: "ESB ছাড়া প্রতিটি মালিক নিজের দরকারি প্রতিটি সার্ভিসের সাথে সরাসরি যুক্ত হয়। প্রতিটি লিংক point to point। n অ্যাপে মানে n(n-1)/2টি লিংক।",
      },
      changed: [{ kind: "add", text: { en: "A link for every pair", bn: "প্রতি জোড়ার জন্য একটি লিংক" } }],
    },
    {
      title: { en: "A new app joins", bn: "একটি নতুন অ্যাপ আসে" },
      body: {
        en: "A new app must connect to every app already there. That is n-1 new links, and each one needs its own data transformation. Hard to maintain later.",
        bn: "নতুন অ্যাপকে আগে থাকা প্রতিটি অ্যাপের সাথে যুক্ত হতে হয়। মানে n-1টি নতুন লিংক, আর প্রতিটির নিজস্ব ডেটা ট্রান্সফরমেশন লাগে। পরে রক্ষণাবেক্ষণ কঠিন।",
      },
      changed: [{ kind: "change", text: { en: "New app: n-1 new links", bn: "নতুন অ্যাপ: n-1টি নতুন লিংক" } }],
    },
    {
      title: { en: "Add the bus", bn: "বাস যোগ করুন" },
      body: {
        en: "Now every application connects to one central component, the ESB. The ESB handles the rest. Links drop from n(n-1)/2 to n. At 3 apps there is no gain yet.",
        bn: "এবার প্রতিটি অ্যাপ্লিকেশন একটি কেন্দ্রীয় কম্পোনেন্ট ESB-র সাথে যুক্ত। বাকি কাজ ESB সামলায়। লিংক n(n-1)/2 থেকে n-এ নামে। 3টি অ্যাপে এখনো লাভ নেই।",
      },
      changed: [{ kind: "add", text: { en: "One ESB hub in the middle", bn: "মাঝখানে একটি ESB হাব" } }, { kind: "change", text: { en: "Direct links replaced by n", bn: "সরাসরি লিংকের জায়গায় n" } }],
    },
    {
      title: { en: "Adapter and transform", bn: "অ্যাডাপ্টার ও ট্রান্সফর্ম" },
      body: {
        en: "A message leaves one app. The adapter or connector handles the link. Transformation then changes the data from the model of one application to the model of the next.",
        bn: "একটি অ্যাপ থেকে মেসেজ বের হয়। অ্যাডাপ্টার বা কানেক্টর সংযোগ সামলায়। তারপর ট্রান্সফরমেশন এক অ্যাপের ডেটা মডেল থেকে পরের অ্যাপের মডেলে ডেটা বদলায়।",
      },
      changed: [{ kind: "add", text: { en: "Adapters on the links", bn: "লিংকে অ্যাডাপ্টার" } }, { kind: "add", text: { en: "Transformation in the bus", bn: "বাসের ভেতর ট্রান্সফরমেশন" } }],
    },
    {
      title: { en: "Route and convert", bn: "রাউট ও কনভার্ট" },
      body: {
        en: "Routing sends the message to the right place. Protocol conversion changes one way of communicating into another. The message reaches the target app in its own format.",
        bn: "রাউটিং মেসেজকে সঠিক জায়গায় পাঠায়। প্রোটোকল কনভার্সন যোগাযোগের এক পদ্ধতিকে অন্য পদ্ধতিতে বদলায়। মেসেজ টার্গেট অ্যাপে তার নিজের ফরম্যাটে পৌঁছায়।",
      },
      changed: [{ kind: "add", text: { en: "Routing and protocol conversion", bn: "রাউটিং ও প্রোটোকল কনভার্সন" } }],
    },
    {
      title: { en: "Reuse for a new app", bn: "নতুন অ্যাপে আবার ব্যবহার" },
      body: {
        en: "A new app only connects to the bus. It can reuse the integrations the bus offers as a service interface. That is 1 new link, not n-1. Nobody writes new direct links.",
        bn: "নতুন অ্যাপ শুধু বাসের সাথে যুক্ত হয়। বাস সার্ভিস ইন্টারফেস হিসেবে যে ইন্টিগ্রেশন দেয়, সে তা আবার ব্যবহার করতে পারে। মানে 1টি নতুন লিংক, n-1 নয়। কেউ নতুন সরাসরি লিংক লেখে না।",
      },
      changed: [{ kind: "change", text: { en: "New app: 1 new link", bn: "নতুন অ্যাপ: 1টি নতুন লিংক" } }],
    },
    {
      title: { en: "One place to break", bn: "ভাঙার একটাই জায়গা" },
      body: {
        en: "The cost: the bus is central. IBM says a change to one integration could destabilize others, and ESB updates needed a lot of testing. Here all n apps depend on it.",
        bn: "খরচ: বাস কেন্দ্রীয়। IBM বলে, একটি ইন্টিগ্রেশন বদলালে অন্যগুলো অস্থিতিশীল হতে পারত, আর ESB আপডেটে অনেক টেস্টিং লাগত। এখানে সব n অ্যাপ তার ওপর নির্ভর করে।",
      },
      changed: [{ kind: "change", text: { en: "A bus change can hit all n apps", bn: "বাস বদলালে সব n অ্যাপ প্রভাবিত" } }],
    },
  ],
  learn: [
    { text: { en: "Why point to point grows as n(n-1)/2", bn: "কেন point to point n(n-1)/2 হারে বাড়ে" }, step: 1 },
    { text: { en: "What an adapter and transformation do", bn: "অ্যাডাপ্টার ও ট্রান্সফরমেশন কী করে" }, step: 4 },
    { text: { en: "How a new app reuses the bus", bn: "নতুন অ্যাপ কীভাবে বাস আবার ব্যবহার করে" }, step: 6 },
    { text: { en: "Why a central bus is a bottleneck risk", bn: "কেন কেন্দ্রীয় বাস বটলনেকের ঝুঁকি" }, step: 7 },
  ],
  recap: {
    en: "A bus cuts links from n(n-1)/2 to n: at 8 apps, 28 become 8. But the bus is one place every change can break. The app counts are example numbers.",
    bn: "বাস লিংক n(n-1)/2 থেকে n-এ নামায়: 8টি অ্যাপে 28 হয় 8। কিন্তু বাস এমন একটি জায়গা, যেখানে প্রতিটি বদল ভাঙন ঘটাতে পারে। অ্যাপের সংখ্যা নমুনা।",
  },
};
