import type { VisualDef } from "./defs.ts";

/** The text of the AI infrastructure visual. */
export const DEF: VisualDef = {
  id: "ai-infrastructure",
  title: { en: "Pods scale, limits do not", bn: "Pod বাড়ে, সীমা বাড়ে না" },
  promise: {
    en: "Make traffic grow: the autoscaler adds Pods, but the model API limit stays where it is.",
    bn: "ট্রাফিক বাড়ান: অটোস্কেলার Pod যোগ করে, কিন্তু মডেল API-র সীমা একই থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A normal Monday", bn: "একটা সাধারণ সোমবার" },
      body: {
        en: "The web app talks to the assistant API. It runs as 3 Pods, and they call the hosted Claude API. Example numbers: each Pod sends 100 requests a minute, and the limit is 500.",
        bn: "ওয়েব অ্যাপ assistant API-র সঙ্গে কথা বলে। সেটা 3টা Pod-এ চলে, আর Pod-গুলো হোস্টেড Claude API কল করে। উদাহরণ সংখ্যা: প্রতি Pod মিনিটে 100 অনুরোধ পাঠায়, সীমা 500।",
      },
      changed: [{ kind: "add", text: { en: "3 Pods, 300 requests a minute", bn: "3 Pod, মিনিটে 300 অনুরোধ" } }],
    },
    {
      title: { en: "Traffic grows", bn: "ট্রাফিক বাড়ে" },
      body: {
        en: "A busy Monday morning: traffic goes up. Use the slider to choose how much. The tutorial's story is traffic that doubles. For now there are still 3 Pods.",
        bn: "ব্যস্ত সোমবার সকাল: ট্রাফিক বাড়ে। স্লাইডার (slider) দিয়ে কতটা বাড়বে বেছে নিন। টিউটোরিয়ালের গল্পে ট্রাফিক দ্বিগুণ হয়। এখনও Pod আছে 3টা।",
      },
      changed: [{ kind: "change", text: { en: "Traffic is above normal", bn: "ট্রাফিক স্বাভাবিকের ওপরে" } }],
    },
    {
      title: { en: "The autoscaler adds Pods", bn: "অটোস্কেলার Pod যোগ করে" },
      body: {
        en: "The autoscaler adds Pods to the assistant API. That is its job. With no extra traffic, it adds none. Here, every 1x of traffic adds 3 Pods, up to 12.",
        bn: "অটোস্কেলার assistant API-তে Pod যোগ করে। এটাই তার কাজ। বাড়তি ট্রাফিক না থাকলে কিছু যোগ করে না। এখানে প্রতি 1x ট্রাফিকে 3টা করে Pod যোগ হয়, সর্বোচ্চ 12।",
      },
      changed: [{ kind: "add", text: { en: "New Pods start", bn: "নতুন Pod চালু হয়" } }],
    },
    {
      title: { en: "The probe holds traffic", bn: "প্রোব ট্রাফিক আটকায়" },
      body: {
        en: "A new Pod needs time to start. Its readiness probe keeps traffic away until it can take it. Only the first 3 Pods get requests, so the requests have not grown yet.",
        bn: "নতুন Pod চালু হতে সময় লাগে। তৈরি না হওয়া পর্যন্ত তার readiness প্রোব ট্রাফিক দূরে রাখে। শুধু প্রথম 3টা Pod অনুরোধ পায়, তাই অনুরোধ এখনও বাড়েনি।",
      },
      changed: [{ kind: "add", text: { en: "Probe: not ready", bn: "প্রোব: তৈরি নয়" } }],
    },
    {
      title: { en: "More Pods, more requests", bn: "বেশি Pod, বেশি অনুরোধ" },
      body: {
        en: "The probes pass, and every Pod takes traffic. Each one calls the same Claude API. Example numbers: requests a minute = Pods x 100. The limit bar does not move.",
        bn: "প্রোব পাস করে, আর প্রতিটা Pod ট্রাফিক নেয়। সবাই একই Claude API কল করে। উদাহরণ সংখ্যা: মিনিটে অনুরোধ = Pod x 100। সীমার বার নড়ে না।",
      },
      changed: [{ kind: "change", text: { en: "Requests = Pods x 100", bn: "অনুরোধ = Pod x 100" } }, { kind: "add", text: { en: "Probes pass", bn: "প্রোব পাস" } }],
    },
    {
      title: { en: "The limit says 429", bn: "সীমা বলে 429" },
      body: {
        en: "The limit is for the whole organization, so it does not grow with the Pods. Above the limit, calls get a 429 error. Example numbers: 429 = requests - 500, never below 0.",
        bn: "সীমা পুরো অর্গানাইজেশনের জন্য, তাই Pod-এর সঙ্গে বাড়ে না। সীমার ওপরে কল 429 এরর পায়। উদাহরণ সংখ্যা: 429 = অনুরোধ - 500, কখনও 0-র নিচে নয়।",
      },
      changed: [{ kind: "add", text: { en: "429 errors above the limit", bn: "সীমার ওপরে 429 এরর" } }],
    },
    {
      title: { en: "Add a queue", bn: "একটা queue যোগ করুন" },
      body: {
        en: "The team adds a queue and respects retry-after: the seconds to wait before the next try. The extra calls wait in the queue. The app sees no 429 errors.",
        bn: "টিম একটা queue যোগ করে আর retry-after মানে: পরের চেষ্টার আগে কত সেকেন্ড অপেক্ষা করতে হবে। বাড়তি কল queue-তে অপেক্ষা করে। অ্যাপ কোনো 429 এরর দেখে না।",
      },
      changed: [{ kind: "add", text: { en: "Queue and retry-after", bn: "queue আর retry-after" } }, { kind: "change", text: { en: "429 errors drop to 0", bn: "429 এরর নেমে 0" } }],
    },
    {
      title: { en: "Check the model limit", bn: "মডেলের সীমা দেখুন" },
      body: {
        en: "Pods grew, but the API still accepts 500 a minute. Tutorial advice for testers: run a load test, and check that the model limit is not the real bottleneck.",
        bn: "Pod বেড়েছে, কিন্তু API এখনও মিনিটে 500 নেয়। টেস্টারদের জন্য টিউটোরিয়ালের পরামর্শ: লোড টেস্ট চালান, আর মডেলের সীমাই আসল বাধা (bottleneck) কি না দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Pods grew, the limit did not", bn: "Pod বাড়ল, সীমা বাড়ল না" } }],
    },
  ],
  learn: [
    { text: { en: "What the autoscaler adds, and what it does not", bn: "অটোস্কেলার কী যোগ করে, আর কী করে না" }, step: 2 },
    { text: { en: "Why a readiness probe holds traffic", bn: "readiness প্রোব কেন ট্রাফিক আটকায়" }, step: 3 },
    { text: { en: "Why more Pods can mean more 429 errors", bn: "বেশি Pod মানে কেন বেশি 429 এরর হতে পারে" }, step: 5 },
    { text: { en: "How a queue and retry-after help", bn: "queue আর retry-after কীভাবে কাজে লাগে" }, step: 6 },
  ],
  recap: {
    en: "The autoscaler adds Pods, but the Claude API limit is for the whole organization. More Pods send more requests into the same limit, so calls get a 429. The numbers are examples.",
    bn: "অটোস্কেলার Pod যোগ করে, কিন্তু Claude API-র সীমা পুরো অর্গানাইজেশনের জন্য। বেশি Pod একই সীমায় বেশি অনুরোধ পাঠায়, তাই কল 429 পায়। সংখ্যাগুলো উদাহরণ।",
  },
};
