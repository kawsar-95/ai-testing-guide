import type { VisualDef } from "./defs.ts";

/** The text of the WhatsApp visual. */
export const DEF: VisualDef = {
  id: "whatsapp",
  title: { en: "A message, from send to read tick", bn: "একটা বার্তা, পাঠানো থেকে পড়ার টিক পর্যন্ত" },
  promise: {
    en: "Send one message and watch it get a receipt, queue, find B's server, or wait offline for a push.",
    bn: "একটা বার্তা পাঠান আর দেখুন: রসিদ, কিউ, B-এর সার্ভার খোঁজা, অথবা অফলাইনে অপেক্ষা করে পুশ।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "An open line", bn: "খোলা একটা লাইন" },
      body: {
        en: "Phone A keeps one WebSocket open to a chat server. Every 30 seconds the phone sends a small ping, and the server answers.",
        bn: "ফোন A একটা চ্যাট সার্ভারের সাথে একটা WebSocket খোলা রাখে। প্রতি 30 সেকেন্ডে ফোন একটা ছোট ping পাঠায়, আর সার্ভার উত্তর দেয়।",
      },
      changed: [{ kind: "add", text: { en: "WebSocket line, ping every 30 s", bn: "WebSocket লাইন, প্রতি 30 s-এ ping" } }],
    },
    {
      title: { en: "Send: the first tick", bn: "পাঠান: প্রথম টিক" },
      body: {
        en: "A sends a message. A's chat server sends a receipt at once, so A sees one tick (sent). B has not been reached yet.",
        bn: "A একটা বার্তা পাঠায়। A-এর চ্যাট সার্ভার সাথে সাথে রসিদ পাঠায়, তাই A একটা টিক (পাঠানো) দেখে। B-কে এখনো পাওয়া যায়নি।",
      },
      changed: [{ kind: "add", text: { en: "Tick 1 of 3: sent", bn: "টিক 1 / 3: পাঠানো" } }, { kind: "add", text: { en: "Receipt from A's chat server", bn: "A-এর চ্যাট সার্ভারের রসিদ" } }],
    },
    {
      title: { en: "Queue it", bn: "কিউতে রাখুন" },
      body: {
        en: "The chat server pushes the message into a queue, such as Kafka or RabbitMQ. A storage service reads the queue and writes to the message database.",
        bn: "চ্যাট সার্ভার বার্তাটা একটা কিউতে রাখে, যেমন Kafka বা RabbitMQ। স্টোরেজ সার্ভিস কিউ থেকে পড়ে মেসেজ ডেটাবেসে লেখে।",
      },
      changed: [{ kind: "add", text: { en: "Queue, then storage", bn: "কিউ, তারপর স্টোরেজ" } }],
    },
    {
      title: { en: "Look up B", bn: "B-কে খুঁজুন" },
      body: {
        en: "The server must know where B is. Redis, a store in memory, says which chat server holds B's line. A Redis lookup takes microseconds.",
        bn: "সার্ভারকে জানতে হয় B কোথায়। Redis, মেমোরির একটা স্টোর, বলে B-এর লাইন কোন চ্যাট সার্ভারে আছে। Redis খোঁজায় microsecond লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Redis: B is on chat server B", bn: "Redis: B আছে চ্যাট সার্ভার B-তে" } }],
    },
    {
      title: { en: "Deliver or push", bn: "পৌঁছান বা পুশ" },
      body: {
        en: "Online: B's phone gets it and sends a delivery receipt, so A sees two ticks. Offline: A stays at one tick, and a push (APNs or FCM) wakes B's phone. Use the switch.",
        bn: "অনলাইনে: B-এর ফোন বার্তা পায় ও ডেলিভারি রসিদ পাঠায়, তাই A দুটো টিক দেখে। অফলাইনে: A একটা টিকেই থাকে, আর পুশ (APNs বা FCM) B-এর ফোন জাগায়। সুইচ দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Online: tick 2 of 3, delivered", bn: "অনলাইনে: টিক 2 / 3, পৌঁছেছে" } }, { kind: "change", text: { en: "Offline: still 1 tick, push sent", bn: "অফলাইনে: এখনো 1 টিক, পুশ" } }],
    },
    {
      title: { en: "Read, or wait", bn: "পড়া, নয়তো অপেক্ষা" },
      body: {
        en: "Online: B opens the chat, and a read receipt returns through the server, so A sees three ticks. Offline: the message waits on the server for up to 30 days.",
        bn: "অনলাইনে: B চ্যাট খোলে, আর পড়ার রসিদ সার্ভার দিয়ে ফেরে, তাই A তিনটা টিক দেখে। অফলাইনে: বার্তা সার্ভারে সর্বোচ্চ 30 দিন অপেক্ষা করে।",
      },
      changed: [{ kind: "add", text: { en: "Online: tick 3 of 3, read", bn: "অনলাইনে: টিক 3 / 3, পড়া" } }, { kind: "change", text: { en: "Offline: waits up to 30 days", bn: "অফলাইনে: সর্বোচ্চ 30 দিন অপেক্ষা" } }],
    },
    {
      title: { en: "A silent line closes", bn: "চুপ লাইন বন্ধ হয়" },
      body: {
        en: "A line can be quiet for hours. If the server hears nothing for 60 seconds, it treats the line as dead and closes it. This stops zombie connections from wasting memory.",
        bn: "একটা লাইন কয়েক ঘণ্টা চুপ থাকতে পারে। সার্ভার 60 সেকেন্ড কিছু না শুনলে লাইনটাকে মৃত ধরে বন্ধ করে। এতে জম্বি কানেকশন মেমোরি নষ্ট করতে পারে না।",
      },
      changed: [{ kind: "change", text: { en: "Silent for 60 s: line closed", bn: "60 s চুপ: লাইন বন্ধ" } }],
    },
  ],
  learn: [
    { text: { en: "Why the first tick comes so early", bn: "প্রথম টিক কেন এত আগে আসে" }, step: 1 },
    { text: { en: "How the queue and Redis are used", bn: "কিউ আর Redis কীভাবে কাজে লাগে" }, step: 3 },
    { text: { en: "What each tick means", bn: "প্রতিটা টিকের মানে কী" }, step: 5 },
    { text: { en: "What happens if B is offline", bn: "B অফলাইনে থাকলে কী হয়" }, step: 4 },
    { text: { en: "How a silent line is closed", bn: "চুপ লাইন কীভাবে বন্ধ হয়" }, step: 6 },
  ],
  recap: {
    en: "A sees the sent tick before B is even reached. If B is offline, the message waits up to 30 days and a push goes out, instead of being lost. A line silent for 60 seconds is closed.",
    bn: "B-কে পাওয়ার আগেই A পাঠানোর টিক দেখে। B অফলাইনে থাকলে বার্তা হারায় না: সর্বোচ্চ 30 দিন অপেক্ষা করে আর পুশ যায়। 60 সেকেন্ড চুপ থাকা লাইন বন্ধ হয়।",
  },
};
