import type { VisualDef } from "./defs.ts";

/** The text of the API gateway visual. Times are example numbers; the page gives none. */
export const DEF: VisualDef = {
  id: "architecture-api-gateway",
  title: { en: "One call, four services", bn: "একটা কল, চারটা সার্ভিস" },
  promise: {
    en: "Load the dashboard through a gateway and see one client call become four service calls, then slow one down.",
    bn: "গেটওয়ে দিয়ে ড্যাশবোর্ড লোড করুন, দেখুন একটা ক্লায়েন্ট কল চারটা সার্ভিস কল হয়, তারপর একটাকে ধীর করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One request", bn: "একটা অনুরোধ" },
      body: {
        en: "A student opens the dashboard. The app makes one call to /student/dashboard. Without a gateway it would make four calls to four services.",
        bn: "একজন student ড্যাশবোর্ড খোলেন। অ্যাপ /student/dashboard-এ একটা কল করে। গেটওয়ে না থাকলে চারটা সার্ভিসে চারটা কল করতে হতো।",
      },
      changed: [{ kind: "add", text: { en: "1 call, not 4", bn: "1টা কল, 4টা নয়" } }],
    },
    {
      title: { en: "Check the token", bn: "টোকেন যাচাই" },
      body: {
        en: "The API gateway checks the login token one time. The services behind it do not each repeat the check.",
        bn: "API গেটওয়ে লগইন টোকেন একবার যাচাই করে। পেছনের সার্ভিসগুলোকে আলাদা করে যাচাই করতে হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Token checked once", bn: "টোকেন একবার যাচাই" } }],
    },
    {
      title: { en: "Call four services", bn: "চারটা সার্ভিসে কল" },
      body: {
        en: "The gateway calls the profile, courses, payment and classes services. The calls run in parallel. The times are example numbers.",
        bn: "গেটওয়ে profile, courses, payment আর classes সার্ভিসকে কল করে। কলগুলো একসাথে চলে। সময়গুলো উদাহরণের সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "4 service calls at once", bn: "একসাথে 4টা সার্ভিস কল" } }],
    },
    {
      title: { en: "Join the answers", bn: "উত্তর জোড়া" },
      body: {
        en: "Each service answers. This is aggregation: the gateway joins the four answers into one result.",
        bn: "প্রতিটি সার্ভিস উত্তর দেয়। একে aggregation বলে: গেটওয়ে চারটা উত্তর জুড়ে একটা ফল বানায়।",
      },
      changed: [{ kind: "add", text: { en: "Joined 4 / 4", bn: "জোড়া হলো 4 / 4" } }],
    },
    {
      title: { en: "One response", bn: "একটা রেসপন্স" },
      body: {
        en: "The gateway sends back one response. The calls ran in parallel, so the page waits for the slowest service, 120 ms in these example numbers.",
        bn: "গেটওয়ে একটা রেসপন্স ফেরত দেয়। কলগুলো একসাথে চলেছে, তাই পেজ সবচেয়ে ধীর সার্ভিসের জন্য অপেক্ষা করে: উদাহরণে 120 ms।",
      },
      changed: [{ kind: "add", text: { en: "Page time: 120 ms", bn: "পেজ সময়: 120 ms" } }],
    },
    {
      title: { en: "Payment gets slow", bn: "পেমেন্ট ধীর হলো" },
      body: {
        en: "Now the payment service is slow (example: 3000 ms). With a timeout of 1000 ms, the gateway still returns profile, courses and classes, and marks payment as not available right now.",
        bn: "এখন payment সার্ভিস ধীর (উদাহরণ: 3000 ms)। 1000 ms টাইমআউটে গেটওয়ে তবু profile, courses ও classes ফেরত দেয়, আর পেমেন্ট অংশকে এখন পাওয়া যাচ্ছে না বলে চিহ্নিত করে।",
      },
      changed: [{ kind: "change", text: { en: "Payment: not available", bn: "পেমেন্ট: পাওয়া যায়নি" } }, { kind: "change", text: { en: "3 of 4 sections, 1000 ms", bn: "4টার মধ্যে 3 সেকশন, 1000 ms" } }],
    },
    {
      title: { en: "Break it: no timeout", bn: "ভাঙুন: টাইমআউট নেই" },
      body: {
        en: "Use the switch to turn the timeout off. Now the whole dashboard waits for the slowest service, 3000 ms, and the student stares at a spinner.",
        bn: "সুইচ দিয়ে টাইমআউট বন্ধ করুন। এখন পুরো ড্যাশবোর্ড সবচেয়ে ধীর সার্ভিসের জন্য 3000 ms অপেক্ষা করে, আর student স্পিনারের দিকে তাকিয়ে থাকেন।",
      },
      changed: [{ kind: "change", text: { en: "Without timeout: wait 3000 ms", bn: "টাইমআউট ছাড়া: 3000 ms অপেক্ষা" } }],
    },
  ],
  learn: [
    { text: { en: "Why one call beats four", bn: "চারটার চেয়ে একটা কল কেন ভালো" }, step: 0 },
    { text: { en: "What the gateway does at the door", bn: "দরজায় গেটওয়ে কী করে" }, step: 1 },
    { text: { en: "How aggregation joins the answers", bn: "aggregation কীভাবে উত্তর জোড়ে" }, step: 3 },
    { text: { en: "Why a timeout keeps the page usable", bn: "টাইমআউট কেন পেজ ব্যবহারযোগ্য রাখে" }, step: 5 },
  ],
  recap: {
    en: "The gateway turns one client call into four service calls and joins the answers. With a timeout, a slow service gives a partial page instead of a spinner. The times are example numbers.",
    bn: "গেটওয়ে একটা ক্লায়েন্ট কলকে চারটা সার্ভিস কল বানায় আর উত্তর জোড়ে। টাইমআউট থাকলে ধীর সার্ভিসের জন্য স্পিনার নয়, আংশিক পেজ আসে। সময়গুলো উদাহরণের সংখ্যা।",
  },
};
