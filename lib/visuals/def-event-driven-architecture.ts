import type { VisualDef } from "./defs.ts";

/** The text of the event-driven architecture visual. */
export const DEF: VisualDef = {
  id: "event-driven-architecture",
  title: { en: "One event, many listeners", bn: "একটা ইভেন্ট, অনেক শ্রোতা" },
  promise: {
    en: "Publish “exam submitted” once and watch grading, email and report react. Then add a late listener and switch the model.",
    bn: "“exam submitted” একবার পাবলিশ করুন আর দেখুন grading, email ও report সাড়া দেয়। তারপর দেরিতে আসা শ্রোতা যোগ করুন আর মডেল বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Direct calls", bn: "সরাসরি কল" },
      body: {
        en: "Without events, the exam service calls grading, email and report one by one. It must know every one of them.",
        bn: "ইভেন্ট ছাড়া exam সার্ভিস grading, email ও report-কে একটা একটা করে কল করে। প্রত্যেকটাকে তার চিনতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "3 calls, one by one", bn: "3টা কল, একটা একটা করে" } }],
    },
    {
      title: { en: "Shout once", bn: "একবার জানান" },
      body: {
        en: "The producer sends one event, “exam submitted”, to the event router. It does not know who listens.",
        bn: "প্রোডিউসার ইভেন্ট রাউটারকে একটাই ইভেন্ট পাঠায়: “exam submitted”। কে শুনছে তা সে জানে না।",
      },
      changed: [{ kind: "add", text: { en: "Event router", bn: "ইভেন্ট রাউটার" } }, { kind: "change", text: { en: "Producer calls: 3 to 1", bn: "প্রোডিউসারের কল: 3 থেকে 1" } }],
    },
    {
      title: { en: "Router fans out", bn: "রাউটার ছড়িয়ে দেয়" },
      body: {
        en: "The router sends the event to every consumer that listens. This is fanout: one event, many copies.",
        bn: "রাউটার যত কনজিউমার শুনছে, সবার কাছে ইভেন্ট পাঠায়। একে ফ্যানআউট (fanout) বলে: একটা ইভেন্ট, অনেক কপি।",
      },
      changed: [{ kind: "add", text: { en: "3 copies of the event", bn: "ইভেন্টের 3টা কপি" } }],
    },
    {
      title: { en: "Consumers react", bn: "কনজিউমাররা সাড়া দেয়" },
      body: {
        en: "Each consumer gets the event and does its own job. Events arrive in near real time, so they can react at once.",
        bn: "প্রতিটা কনজিউমার ইভেন্ট পেয়ে নিজের কাজ করে। ইভেন্ট প্রায় রিয়েল টাইমে আসে, তাই তারা সাথে সাথে সাড়া দিতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "Consumers done: 3 / 3", bn: "কনজিউমার শেষ: 3 / 3" } }],
    },
    {
      title: { en: "One service is down", bn: "একটা সার্ভিস বন্ধ" },
      body: {
        en: "The email service is down. Grading and report still run, because services know only the router, not each other.",
        bn: "email সার্ভিস বন্ধ। grading ও report তবুও চলে, কারণ সার্ভিস শুধু রাউটারকে চেনে, একে অপরকে নয়।",
      },
      changed: [{ kind: "change", text: { en: "Email down, others keep going", bn: "email বন্ধ, বাকিরা চলছে" } }],
    },
    {
      title: { en: "A late listener", bn: "দেরিতে আসা শ্রোতা" },
      body: {
        en: "A certificate service joins after 5 events (example number). In pub/sub it misses all 5. In an event stream it replays them from the log. Use the switch.",
        bn: "5টা ইভেন্টের পর (নমুনা সংখ্যা) certificate সার্ভিস যোগ দেয়। pub/sub-এ সে 5টাই হারায়। ইভেন্ট স্ট্রিমে লগ থেকে রিপ্লে করে। সুইচ দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Certificate service and a log", bn: "certificate সার্ভিস ও লগ" } }, { kind: "change", text: { en: "Missed: 5 or 0", bn: "ছুটেছে: 5 বা 0" } }],
    },
    {
      title: { en: "Same event twice", bn: "একই ইভেন্ট দুবার" },
      body: {
        en: "The tutorial advises sending the same event twice. In this example, grading and report keep the same result, but email is not idempotent and sends two emails.",
        bn: "টিউটোরিয়াল একই ইভেন্ট দুবার পাঠিয়ে দেখার পরামর্শ দেয়। এই নমুনায় grading ও report-এর ফল একই থাকে, কিন্তু email আইডেমপটেন্ট (idempotent) নয়, তাই দুটো ইমেইল যায়।",
      },
      changed: [{ kind: "add", text: { en: "Event delivered twice", bn: "ইভেন্ট দুবার এসেছে" } }, { kind: "change", text: { en: "Email: 2 sent (example)", bn: "ইমেইল: 2টা গেছে (নমুনা)" } }],
    },
  ],
  learn: [
    { text: { en: "Producer, router and consumer", bn: "প্রোডিউসার, রাউটার ও কনজিউমার" }, step: 1 },
    { text: { en: "Why a producer needs one call, not many", bn: "প্রোডিউসারের কেন একটাই কল লাগে" }, step: 2 },
    { text: { en: "Why one failing service does not stop the rest", bn: "একটা সার্ভিস ব্যর্থ হলে বাকিরা কেন থামে না" }, step: 4 },
    { text: { en: "Pub/sub versus an event stream for a late listener", bn: "দেরিতে আসা শ্রোতার জন্য pub/sub বনাম ইভেন্ট স্ট্রিম" }, step: 5 },
    { text: { en: "Why consumers should be idempotent", bn: "কনজিউমার কেন আইডেমপটেন্ট হওয়া উচিত" }, step: 6 },
  ],
  recap: {
    en: "One event reaches every consumer through the router, and one failure stays local. A late consumer misses old events in pub/sub, but replays them from a stream log. Make consumers idempotent. The event counts are examples.",
    bn: "একটা ইভেন্ট রাউটারের মাধ্যমে সব কনজিউমারের কাছে পৌঁছায়, আর একটা ব্যর্থতা সীমিত থাকে। দেরিতে আসা কনজিউমার pub/sub-এ পুরোনো ইভেন্ট হারায়, কিন্তু স্ট্রিম লগ থেকে রিপ্লে করে। কনজিউমারকে আইডেমপটেন্ট করুন। ইভেন্টের সংখ্যা নমুনা।",
  },
};
