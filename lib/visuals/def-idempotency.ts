import type { VisualDef } from "./defs.ts";

/** The text of the idempotency visual. */
export const DEF: VisualDef = {
  id: "idempotency",
  title: { en: "A payment retry, with and without a key", bn: "পেমেন্ট রিট্রাই: কী (key) সহ ও ছাড়া" },
  promise: {
    en: "Retry a payment after a timeout, then switch the idempotency key on and off to see one charge or two.",
    bn: "টাইমআউটের পরে পেমেন্ট রিট্রাই করুন, তারপর idempotency key চালু-বন্ধ করে দেখুন চার্জ একবার হয় না দুবার।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The client pays", bn: "ক্লায়েন্ট পেমেন্ট করে" },
      body: {
        en: "The client sends a request to create a payment. With the key switched on, it also sends a unique idempotency key.",
        bn: "ক্লায়েন্ট একটি পেমেন্ট তৈরির request পাঠায়। key চালু থাকলে সে সঙ্গে একটি unique idempotency key-ও পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "Request: pay 50", bn: "request: পেমেন্ট 50" } }],
    },
    {
      title: { en: "The reply is lost", bn: "উত্তর হারিয়ে যায়" },
      body: {
        en: "The server takes the payment and saves it. But the network loses the reply, so the client never sees it.",
        bn: "সার্ভার পেমেন্ট নেয় আর সংরক্ষণ করে। কিন্তু নেটওয়ার্কে উত্তরটি হারিয়ে যায়, তাই ক্লায়েন্ট তা দেখতে পায় না।",
      },
      changed: [{ kind: "add", text: { en: "One charge saved", bn: "একটি চার্জ সংরক্ষিত" } }, { kind: "change", text: { en: "Reply lost on the way", bn: "পথে উত্তর হারাল" } }],
    },
    {
      title: { en: "The client retries", bn: "ক্লায়েন্ট রিট্রাই করে" },
      body: {
        en: "After a timeout the client does not know if the payment worked, so it sends the same request again.",
        bn: "টাইমআউটের পরে ক্লায়েন্ট জানে না পেমেন্ট হয়েছে কি না, তাই সে একই request আবার পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "Same request sent again", bn: "একই request আবার পাঠানো" } }],
    },
    {
      title: { en: "One charge or two", bn: "চার্জ একবার না দুবার" },
      body: {
        en: "Without a key, the server cannot tell a retry from a new payment, so it charges again. With the key, it returns the saved reply. Press the button to switch.",
        bn: "key ছাড়া সার্ভার রিট্রাই আর নতুন পেমেন্টের পার্থক্য বুঝতে পারে না, তাই আবার চার্জ করে। key থাকলে সে সংরক্ষিত উত্তর ফেরত দেয়। বোতাম চেপে বদলান।",
      },
      changed: [{ kind: "change", text: { en: "Server answers the retry", bn: "সার্ভার রিট্রাইয়ের উত্তর দেয়" } }],
    },
    {
      title: { en: "Same key, other data", bn: "একই key, ভিন্ন data" },
      body: {
        en: "If the same key comes with a different amount, the server rejects it with an error. The charge count stays at one.",
        bn: "একই key ভিন্ন amount নিয়ে এলে সার্ভার error দিয়ে তা reject করে। চার্জের সংখ্যা একটিই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Same key, amount 80", bn: "একই key, amount 80" } }, { kind: "change", text: { en: "Server rejects with error", bn: "সার্ভার error দিয়ে reject করে" } }],
    },
  ],
  learn: [
    { text: { en: "Why a retry can arrive twice", bn: "রিট্রাই কেন দুবার আসতে পারে" }, step: 2 },
    { text: { en: "Why no key means two charges", bn: "key না থাকলে কেন দুবার চার্জ হয়" }, step: 3 },
    { text: { en: "How a key returns the saved reply", bn: "key কীভাবে সংরক্ষিত উত্তর ফেরত দেয়" }, step: 3 },
    { text: { en: "What happens to the same key with other data", bn: "একই key ভিন্ন data নিয়ে এলে কী হয়" }, step: 4 },
  ],
  recap: {
    en: "A retry after a timeout is normal. Without an idempotency key the retry charges twice. With the key, the server saves the first request and returns the saved reply, so there is one charge.",
    bn: "টাইমআউটের পরে রিট্রাই করা স্বাভাবিক। idempotency key ছাড়া রিট্রাইয়ে দুবার চার্জ হয়। key থাকলে সার্ভার প্রথম request সংরক্ষণ করে আর সংরক্ষিত উত্তর ফেরত দেয়, তাই চার্জ হয় একবার।",
  },
};
