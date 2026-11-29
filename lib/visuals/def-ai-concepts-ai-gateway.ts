import type { VisualDef } from "./defs.ts";

/** The text of the AI gateway visual. Budget, rate, cost and the 3 apps are example numbers. */
export const DEF: VisualDef = {
  id: "ai-concepts-ai-gateway",
  title: { en: "One gate in front of every model", bn: "সব মডেলের সামনে একটাই গেট" },
  promise: {
    en: "Send a request through auth, limits, routing, fallback and logging, then break the first provider, then the gateway.",
    bn: "একটা অনুরোধ auth, সীমা, routing, fallback আর log-এর ভেতর দিয়ে পাঠান, তারপর প্রথম provider ভাঙুন, তারপর gateway-ই ভাঙুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "App sends gateway key", bn: "অ্যাপ gateway key পাঠায়" },
      body: {
        en: "The app calls one gateway address and shows a gateway key, not the provider key. LiteLLM calls it a virtual key.",
        bn: "অ্যাপ একটাই gateway ঠিকানায় কল করে আর দেখায় gateway key, provider key নয়। LiteLLM একে virtual key বলে।",
      },
      changed: [{ kind: "add", text: { en: "Gateway key, 3 apps", bn: "gateway key, ৩টা অ্যাপ" } }],
    },
    {
      title: { en: "Gateway checks auth", bn: "gateway auth দেখে" },
      body: {
        en: "Step 1 is auth. The gateway checks the key. The real provider key stays on the server, so no app holds it.",
        bn: "প্রথম ধাপ auth। gateway key যাচাই করে। আসল provider key সার্ভারেই থাকে, কোনো অ্যাপের হাতে নেই।",
      },
      changed: [{ kind: "add", text: { en: "Auth check: key valid", bn: "auth: key ঠিক আছে" } }],
    },
    {
      title: { en: "Limit and budget", bn: "সীমা ও বাজেট" },
      body: {
        en: "Each key has a budget and a rate limit in one place. Allow only if spend is under budget and rate is within the limit. Example numbers.",
        bn: "প্রতিটা key-এর বাজেট ও rate limit এক জায়গায়। খরচ বাজেটের নিচে আর rate সীমার ভেতরে থাকলেই অনুমতি। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Rate 13 / 60, $37.60 left", bn: "রেট 13 / 60, $37.60 বাকি" } }],
    },
    {
      title: { en: "Route to provider A", bn: "provider A-তে পাঠান" },
      body: {
        en: "Routing picks the upstream model. The first model is step 0: provider A. The gateway adds the provider key here.",
        bn: "Routing আপস্ট্রিম মডেল বেছে নেয়। প্রথম মডেল হলো ধাপ 0: provider A। provider key এখানে gateway যোগ করে।",
      },
      changed: [{ kind: "add", text: { en: "Request goes to provider A", bn: "অনুরোধ provider A-তে যায়" } }],
    },
    {
      title: { en: "Provider A replies", bn: "provider A উত্তর দেয়" },
      body: {
        en: "Switch provider A down and it returns an error. In Cloudflare an error starts the fallback by default; a set timeout can too.",
        bn: "provider A বন্ধ করলে সে error দেয়। Cloudflare-এ error হলে fallback শুরু হয়, সেট করা timeout-এও হতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "A up: answers. A down: error", bn: "A চালু: উত্তর। বন্ধ: error" } }],
    },
    {
      title: { en: "Fallback to provider B", bn: "provider B-তে fallback" },
      body: {
        en: "After an error the gateway tries the next model. The header cf-aig-step is now 1. If A was up, it stays 0 and B is not used.",
        bn: "error-এর পর gateway পরের মডেল চেষ্টা করে। header cf-aig-step এখন 1। A চালু থাকলে 0-ই থাকে, B লাগে না।",
      },
      changed: [{ kind: "change", text: { en: "cf-aig-step: 0 becomes 1", bn: "cf-aig-step: 0 থেকে 1" } }],
    },
    {
      title: { en: "Log tokens and cost", bn: "token ও খরচ log" },
      body: {
        en: "The gateway logs the request, tokens and cost. The app got an answer and never saw the failure. Cost here is an example number.",
        bn: "gateway রিকোয়েস্ট, token আর খরচ log করে। অ্যাপ উত্তর পেল, ব্যর্থতা দেখেনি। খরচ এখানে নমুনা সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Budget left $37.56", bn: "বাজেট বাকি $37.56" } }],
    },
    {
      title: { en: "Break: gateway down", bn: "ভাঙা: gateway বন্ধ" },
      body: {
        en: "Tutorial's own point: if the gateway is down, every app behind it loses its models, even when all providers are up. Here 3 of 3.",
        bn: "টিউটোরিয়ালের নিজের কথা: gateway বন্ধ হলে তার পেছনের সব অ্যাপ মডেল হারায়, সব provider চালু থাকলেও। এখানে 3 / 3।",
      },
      changed: [{ kind: "change", text: { en: "Apps hit: 3 / 3", bn: "অ্যাপ আটকা: 3 / 3" } }, { kind: "change", text: { en: "Providers still up", bn: "provider-রা চালু" } }],
    },
  ],
  learn: [
    { text: { en: "The five checks inside a gateway", bn: "gateway-এর ভেতরের পাঁচটা ধাপ" }, step: 6 },
    { text: { en: "Why the provider key stays on the server", bn: "provider key কেন সার্ভারে থাকে" }, step: 3 },
    { text: { en: "How a fallback hides a provider outage", bn: "fallback কীভাবে provider-এর বিভ্রাট লুকায়" }, step: 5 },
    { text: { en: "Why a gateway outage hits every app", bn: "gateway বন্ধ হলে কেন সব অ্যাপ আটকায়" }, step: 7 },
  ],
  recap: {
    en: "A fallback hides a provider outage, but a gateway outage hits every app at once. Budget, rate and cost numbers are examples.",
    bn: "fallback provider-এর বিভ্রাট লুকায়, কিন্তু gateway বন্ধ হলে সব অ্যাপ একসঙ্গে আটকায়। বাজেট, রেট ও খরচের সংখ্যা নমুনা।",
  },
};
