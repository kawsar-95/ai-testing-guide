import type { VisualDef } from "./defs.ts";

/** The text of the distributed cache visual. */
export const DEF: VisualDef = {
  id: "architecture-distributed-cache",
  title: { en: "Sticky pads versus one whiteboard", bn: "স্টিকি প্যাড বনাম একটাই হোয়াইটবোর্ড" },
  promise: {
    en: "Check an OTP on three app servers with local caches, then with one shared Redis.",
    bn: "তিনটা অ্যাপ সার্ভারে লোকাল ক্যাশ দিয়ে একটা OTP যাচাই করুন, তারপর একটাই শেয়ার্ড Redis দিয়ে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Ask for an OTP", bn: "OTP চান" },
      body: {
        en: "A student asks for a login code. The load balancer sends the request to App Server 1, which makes the code 482913.",
        bn: "একজন শিক্ষার্থী লগইন কোড চান। লোড ব্যালান্সার অনুরোধটা App Server 1-এ পাঠায়, সে 482913 কোডটা বানায়।",
      },
      changed: [{ kind: "add", text: { en: "Code 482913 on server 1", bn: "সার্ভার 1-এ কোড 482913" } }],
    },
    {
      title: { en: "Store the code", bn: "কোডটা রাখুন" },
      body: {
        en: "The app stores the code with a TTL of 2 minutes (120 s). With a local cache, only server 1's own pad has it. With shared Redis, all three servers can read it.",
        bn: "অ্যাপ কোডটা 2 মিনিট (120 s) TTL দিয়ে রাখে। লোকাল ক্যাশে শুধু সার্ভার 1-এর নিজের প্যাডে থাকে। শেয়ার্ড Redis-এ তিনটা সার্ভারই পড়তে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Key with TTL 120 s", bn: "TTL 120 s সহ key" } }, { kind: "change", text: { en: "Local: 1 of 3 · Shared: 3 of 3", bn: "লোকাল: 1 / 3 · শেয়ার্ড: 3 / 3" } }],
    },
    {
      title: { en: "Verify on server 2", bn: "সার্ভার 2-এ যাচাই" },
      body: {
        en: "The verify request goes to App Server 2. With a local cache, server 2 has no copy: a miss. With shared Redis, it reads the same key: a hit.",
        bn: "যাচাইয়ের অনুরোধ App Server 2-এ যায়। লোকাল ক্যাশে সার্ভার 2-এর কাছে কপি নেই: মিস। শেয়ার্ড Redis-এ সে একই key পড়ে: হিট।",
      },
      changed: [{ kind: "add", text: { en: "Verify on server 2", bn: "সার্ভার 2-এ যাচাই" } }, { kind: "change", text: { en: "Local: miss · Shared: hit", bn: "লোকাল: মিস · শেয়ার্ড: হিট" } }],
    },
    {
      title: { en: "Try every server", bn: "প্রতিটা সার্ভারে দেখুন" },
      body: {
        en: "The load balancer can send verify to server 1, 2, or 3. If it spreads them evenly (example numbers): local works on 1 of 3, shared works on 3 of 3. Use the switch.",
        bn: "লোড ব্যালান্সার যাচাই সার্ভার 1, 2 বা 3-এ পাঠাতে পারে। সমানভাবে ভাগ করলে (নমুনা সংখ্যা): লোকালে 1 / 3, শেয়ার্ডে 3 / 3 কাজ করে। সুইচ দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Verify on all 3 servers", bn: "3টা সার্ভারেই যাচাই" } }, { kind: "change", text: { en: "Shared: every server passes", bn: "শেয়ার্ড: সব সার্ভার সফল" } }],
    },
    {
      title: { en: "The TTL runs out", bn: "TTL শেষ হয়" },
      body: {
        en: "After 2 minutes Redis deletes the key by itself. The old code now fails on every server, as it should.",
        bn: "2 মিনিট পরে Redis নিজেই key মুছে দেয়। পুরোনো কোড এখন সব সার্ভারেই ব্যর্থ হয়, ঠিক যেমনটা হওয়া উচিত।",
      },
      changed: [{ kind: "change", text: { en: "TTL 0 s, key deleted", bn: "TTL 0 s, key মুছে গেছে" } }],
    },
    {
      title: { en: "Redis goes down", bn: "Redis বন্ধ হয়" },
      body: {
        en: "Test it: stop Redis in a test environment. Cached pages still load from the database, but login fails with a clear error. This step always shows shared Redis.",
        bn: "পরীক্ষা করুন: টেস্ট পরিবেশে Redis বন্ধ করুন। ক্যাশ করা পাতা ডেটাবেস থেকে লোড হয়, কিন্তু লগইন পরিষ্কার এরর দিয়ে ব্যর্থ হয়। এই ধাপে সবসময় শেয়ার্ড Redis দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Redis down, pages from database", bn: "Redis বন্ধ, পাতা ডেটাবেস থেকে" } }, { kind: "add", text: { en: "Login: clear error", bn: "লগইন: পরিষ্কার এরর" } }],
    },
  ],
  learn: [
    { text: { en: "Why a local cache differs per server", bn: "লোকাল ক্যাশ কেন সার্ভারে সার্ভারে আলাদা" }, step: 2 },
    { text: { en: "How one shared cache gives one answer", bn: "একটাই শেয়ার্ড ক্যাশ কীভাবে একই উত্তর দেয়" }, step: 3 },
    { text: { en: "What a TTL does to an OTP", bn: "TTL একটা OTP-র সাথে কী করে" }, step: 4 },
    { text: { en: "What to test when Redis is down", bn: "Redis বন্ধ হলে কী পরীক্ষা করবেন" }, step: 5 },
  ],
  recap: {
    en: "A local cache gives each server its own copy, so a verify works on 1 of 3. One shared Redis works on all 3 until the TTL ends. Test that login fails clearly when Redis is down.",
    bn: "লোকাল ক্যাশে প্রতিটা সার্ভারের নিজের কপি থাকে, তাই যাচাই 1 / 3-এ কাজ করে। একটাই শেয়ার্ড Redis TTL শেষ না হওয়া পর্যন্ত 3 / 3-এ কাজ করে। Redis বন্ধ হলে লগইন পরিষ্কারভাবে ব্যর্থ হয় কি না, পরীক্ষা করুন।",
  },
};
