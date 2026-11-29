import type { VisualDef } from "./defs.ts";

/** The text of the Prometheus scrape visual. Scrape interval, thresholds and traffic come from the page; the six drawn scrapes are example numbers. */
export const DEF: VisualDef = {
  id: "monitoring-prometheus-scrape",
  title: { en: "Scrape, store, query, alert", bn: "স্ক্রেপ, জমা, কোয়েরি, অ্যালার্ট" },
  promise: {
    en: "Fail requests and watch a counter, a rate and an up metric change.",
    bn: "অনুরোধ ব্যর্থ করুন আর দেখুন একটা counter, একটা rate আর একটা up metric কীভাবে বদলায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The app exposes metrics", bn: "অ্যাপ metric দেখায়" },
      body: {
        en: "The app counts its requests with client library code. It shows the totals as text at /metrics, in the text format. Prometheus has not asked yet.",
        bn: "অ্যাপ client library-র কোড দিয়ে নিজের অনুরোধ গোনে। সে মোট সংখ্যা /metrics-এ text format-এ দেখায়। Prometheus এখনও জিজ্ঞেস করেনি।",
      },
      changed: [{ kind: "add", text: { en: "/metrics page of the app", bn: "অ্যাপের /metrics পাতা" } }],
    },
    {
      title: { en: "Prometheus scrapes", bn: "Prometheus স্ক্রেপ করে" },
      body: {
        en: "Prometheus pulls the page over HTTP. In the page's setup the scrape_interval is 5 s. Each scrape stores one sample, and up is 1 because the scrape worked.",
        bn: "Prometheus পাতাটা HTTP দিয়ে টেনে আনে। পাতার সেটআপে scrape_interval হলো 5 s। প্রতি স্ক্রেপে একটা sample জমা হয়, আর scrape কাজ করায় up হয় 1।",
      },
      changed: [{ kind: "add", text: { en: "Scrape every 5 s", bn: "প্রতি 5 s স্ক্রেপ" } }, { kind: "add", text: { en: "up = 1", bn: "up = 1 (সফল)" } }],
    },
    {
      title: { en: "A counter only goes up", bn: "কাউন্টার শুধু বাড়ে" },
      body: {
        en: "app_requests_total is a counter. It can only increase, or reset to zero on restart. Each scrape stores a higher total. Example numbers: six scrapes, 15 requests each.",
        bn: "app_requests_total একটা counter। সে শুধু বাড়তে পারে, বা restart-এ শূন্যে ফিরতে পারে। প্রতি স্ক্রেপে আরও বড় মোট জমা হয়। উদাহরণ সংখ্যা: ছয়টা স্ক্রেপ, প্রতিটায় 15টা অনুরোধ।",
      },
      changed: [{ kind: "add", text: { en: "Counter bars, never down", bn: "কাউন্টারের বার, কখনও কমে না" } }],
    },
    {
      title: { en: "Rate: change per second", bn: "রেট: সেকেন্ডে বদল" },
      body: {
        en: "A counter total says little. The rate is the change between two scrapes divided by the seconds: (c2 - c1) / dt. The page's practice traffic is 3 req/s.",
        bn: "কাউন্টারের মোট থেকে বেশি কিছু বোঝা যায় না। rate হলো দুটো স্ক্রেপের মধ্যে বদলকে সেকেন্ড দিয়ে ভাগ: (c2 - c1) / dt। পাতার অনুশীলন ট্রাফিক 3 req/s।",
      },
      changed: [{ kind: "add", text: { en: "Rate bars: 3 req/s", bn: "রেটের বার: 3 req/s" } }],
    },
    {
      title: { en: "A histogram gives a quantile", bn: "হিস্টোগ্রাম থেকে কোয়ান্টাইল" },
      body: {
        en: "A histogram counts observations in cumulative buckets. In the page's run, 8 of 9 requests took 0.25 s or less. histogram_quantile(0.9, ...) gave 0.275 s.",
        bn: "histogram পর্যবেক্ষণগুলো জমানো বাকেটে গোনে। পাতার run-এ ৯টার মধ্যে ৮টা অনুরোধ 0.25 s বা কম নিয়েছে। histogram_quantile(0.9, ...) দিয়েছে 0.275 s।",
      },
      changed: [{ kind: "add", text: { en: "Buckets and p90 = 0.275 s", bn: "বাকেট আর p90 = 0.275 s" } }],
    },
    {
      title: { en: "Failures raise the ratio", bn: "ব্যর্থতা অনুপাত বাড়ায়" },
      body: {
        en: "Error ratio is the failing rate divided by the total rate. The page's traffic fails 2 of every 3 requests, 67 %. Move the slider. The counter still never drops.",
        bn: "error ratio হলো ব্যর্থ rate-কে মোট rate দিয়ে ভাগ। পাতার ট্রাফিক প্রতি ৩টায় ২টা ব্যর্থ করে, অর্থাৎ 67 %। স্লাইডার সরান। কাউন্টার তবুও কমে না।",
      },
      changed: [{ kind: "add", text: { en: "Error ratio bars, 20 % line", bn: "এরর অনুপাতের বার, 20 % রেখা" } }, { kind: "change", text: { en: "Alert goes pending", bn: "অ্যালার্ট pending হয়" } }],
    },
    {
      title: { en: "Alert fires after waiting", bn: "অপেক্ষার পর অ্যালার্ট firing" },
      body: {
        en: "AppHighErrorRatio fires above 0.2. With for: 15s it stays pending until the expression has held 15 s. Then it is firing, and Alertmanager takes over the notification.",
        bn: "AppHighErrorRatio 0.2-এর ওপরে firing হয়। for: 15s থাকলে expression 15 s টিকে না থাকা পর্যন্ত সে pending থাকে। তারপর firing, আর Alertmanager বিজ্ঞপ্তির ভার নেয়।",
      },
      changed: [{ kind: "change", text: { en: "Alert: pending, then firing", bn: "অ্যালার্ট: pending, তারপর firing" } }],
    },
    {
      title: { en: "App stops: up is 0", bn: "অ্যাপ থামে: up হয় 0" },
      body: {
        en: "When the scrape fails, up is 0. AppDown has for: 10s, so two failed 5 s scrapes make it fire. Example numbers: the app stops after four scrapes. The counter stays flat.",
        bn: "scrape ব্যর্থ হলে up হয় 0। AppDown-এর for: 10s, তাই ব্যর্থ দুটো 5 s স্ক্রেপে সে firing হয়। উদাহরণ সংখ্যা: চার স্ক্রেপের পর অ্যাপ থামে। কাউন্টার সমান থাকে।",
      },
      changed: [{ kind: "change", text: { en: "up = 0", bn: "up = 0 (ব্যর্থ)" } }, { kind: "add", text: { en: "AppDown firing", bn: "AppDown firing (চালু)" } }],
    },
  ],
  learn: [
    { text: { en: "Prometheus pulls metrics on an interval", bn: "Prometheus নির্দিষ্ট বিরতিতে metric টেনে আনে" }, step: 1 },
    { text: { en: "A counter only goes up", bn: "কাউন্টার শুধু বাড়ে" }, step: 2 },
    { text: { en: "Rate = change per second", bn: "রেট হলো সেকেন্ডে বদল" }, step: 3 },
    { text: { en: "Error ratio = failing rate / total rate", bn: "এরর অনুপাত = ব্যর্থ rate / মোট rate" }, step: 5 },
    { text: { en: "up is 0 when the scrape fails", bn: "scrape ব্যর্থ হলে up হয় 0" }, step: 7 },
  ],
  recap: {
    en: "The counter never drops, yet the rate and the error ratio move with traffic. An alert waits for its for time. When the scrape fails, up is 0.",
    bn: "কাউন্টার কখনও কমে না, তবু rate আর error ratio ট্রাফিকের সঙ্গে বদলায়। অ্যালার্ট তার for সময় অপেক্ষা করে। scrape ব্যর্থ হলে up হয় 0।",
  },
};
