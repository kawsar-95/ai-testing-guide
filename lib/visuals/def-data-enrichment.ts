import type { VisualDef } from "./defs.ts";

/** The text of the Data Enrichment visual. The row counts, fill numbers and prices are example numbers. */
export const DEF: VisualDef = {
  id: "data-enrichment",
  title: { en: "Enrich rows with a waterfall", bn: "ওয়াটারফল দিয়ে সারি enrich করুন" },
  promise: {
    en: "Each row asks the sources in order until a field fills. Slide the number of sources and watch the fill rate and the calls.",
    bn: "প্রতিটা সারি ক্রমে সোর্সদের জিজ্ঞেস করে, যতক্ষণ না ফিল্ড ভরে। সোর্সের সংখ্যা বদলান আর ভরা সারির হার ও কল দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Make base rows", bn: "মূল সারি বানান" },
      body: {
        en: "Faker makes the skeleton rows. Here, example numbers: 100 rows with an empty field. Enrichment adds that field to every row from another source.",
        bn: "Faker মূল সারিগুলো বানায়। এখানে উদাহরণ সংখ্যা: 100টা সারি, একটা ফিল্ড ফাঁকা। Enrichment অন্য সোর্স থেকে প্রতিটা সারিতে সেই ফিল্ড যোগ করে।",
      },
      changed: [{ kind: "add", text: { en: "100 base rows, field empty", bn: "100 মূল সারি, ফিল্ড ফাঁকা" } }],
    },
    {
      title: { en: "Seed fixes the data", bn: "সিড ডেটা ঠিক রাখে" },
      body: {
        en: "Set your own seed, here 42, and you get the same data on every run with the same Faker version. Relative-date methods are an exception, so save the file.",
        bn: "নিজের seed সেট করুন, এখানে 42, তাহলে একই Faker version-এ প্রতিবার একই ডেটা পাবেন। আপেক্ষিক তারিখের মেথড ব্যতিক্রম, তাই ফাইলটা সেভ করুন।",
      },
      changed: [{ kind: "add", text: { en: "Seed 42: same rows each run", bn: "seed 42: প্রতিবার একই সারি" } }],
    },
    {
      title: { en: "Ask provider A", bn: "প্রোভাইডার A-কে জিজ্ঞেস" },
      body: {
        en: "The waterfall asks the providers in a set order. Every row goes to provider A first. In the example numbers, A fills 60 of 100 rows.",
        bn: "ওয়াটারফল নির্দিষ্ট ক্রমে প্রোভাইডারদের জিজ্ঞেস করে। প্রতিটা সারি আগে প্রোভাইডার A-তে যায়। উদাহরণ সংখ্যায় A 100টার মধ্যে 60টা ভরে।",
      },
      changed: [{ kind: "add", text: { en: "100 calls, 60 rows filled", bn: "100 কল, 60 সারি ভরা" } }],
    },
    {
      title: { en: "Fall back to B", bn: "B-তে ফিরে যান" },
      body: {
        en: "Only the 40 rows that A left empty go on to provider B. Example numbers: B fills 20 of them. The fill rate climbs to 80%, with only 40 more calls.",
        bn: "A যে 40টা সারি ফাঁকা রেখেছে, শুধু সেগুলো প্রোভাইডার B-তে যায়। উদাহরণ সংখ্যা: B তার 20টা ভরে। ভরা সারির হার 80% হয়, মাত্র 40টা বাড়তি কলে।",
      },
      changed: [{ kind: "add", text: { en: "40 calls, 20 more rows", bn: "40 কল, আরও 20 সারি" } }, { kind: "change", text: { en: "Fill rate 60% to 80%", bn: "ভরা সারির হার 60% থেকে 80%" } }],
    },
    {
      title: { en: "Model fills the rest", bn: "মডেল বাকিটা ভরে" },
      body: {
        en: "The last 20 empty rows go to a model. Example numbers: it fills all 20, so the fill rate is 100%. Every extra source fills more rows but adds calls.",
        bn: "শেষের 20টা ফাঁকা সারি একটা মডেলের কাছে যায়। উদাহরণ সংখ্যা: সে 20টাই ভরে, তাই ভরা সারির হার 100%। প্রতিটা বাড়তি সোর্স আরও সারি ভরে, কিন্তু কল বাড়ায়।",
      },
      changed: [{ kind: "add", text: { en: "20 model calls", bn: "20টা মডেল কল" } }, { kind: "change", text: { en: "Fill rate 100%", bn: "ভরা সারির হার 100%" } }],
    },
    {
      title: { en: "Batch the model calls", bn: "মডেল কল ব্যাচে পাঠান" },
      body: {
        en: "For thousands of rows, send the model calls as one Message Batch. One batch holds up to 100,000 requests or 256 MB. Results come back in any order, so match each by its custom_id.",
        bn: "হাজার হাজার সারির জন্য মডেল কলগুলো একটা Message Batch হিসেবে পাঠান। একটা batch-এ সর্বোচ্চ 100,000 রিকুয়েস্ট বা 256 MB। ফলাফল যেকোনো ক্রমে আসে, তাই custom_id দিয়ে মেলান।",
      },
      changed: [{ kind: "add", text: { en: "One batch, matched by custom_id", bn: "একটা batch, custom_id দিয়ে মেলানো" } }, { kind: "add", text: { en: "Limit: 100,000 requests or 256 MB", bn: "সীমা: 100,000 রিকুয়েস্ট বা 256 MB" } }],
    },
    {
      title: { en: "Validate with a schema", bn: "স্কিমা দিয়ে যাচাই" },
      body: {
        en: "A model can add a value that looks right but is wrong. So check every row against the schema and your rules: formats, ranges, required fields.",
        bn: "একটা মডেল দেখতে ঠিক কিন্তু ভুল মান যোগ করতে পারে। তাই প্রতিটা সারি schema আর আপনার নিয়মের সাথে মিলিয়ে দেখুন: ফরম্যাট, সীমা, আবশ্যিক ফিল্ড।",
      },
      changed: [{ kind: "add", text: { en: "Schema check on every row", bn: "প্রতিটা সারিতে schema চেক" } }, { kind: "add", text: { en: "Example cost shown", bn: "উদাহরণ খরচ দেখানো" } }],
    },
    {
      title: { en: "Bad rows go to review", bn: "খারাপ সারি রিভিউতে" },
      body: {
        en: "Example numbers: 2 model rows fail the check. Rejected rows go to a review list. The 98 good rows become your test data set. Slide the sources to compare.",
        bn: "উদাহরণ সংখ্যা: মডেলের 2টা সারি চেকে ব্যর্থ হয়। বাতিল সারি রিভিউয়ের তালিকায় যায়। 98টা ভালো সারি আপনার টেস্ট ডেটা সেট হয়। সোর্স বদলে তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "2 rows to the review list", bn: "2টা সারি রিভিউ তালিকায়" } }, { kind: "change", text: { en: "Valid rows: 98 of 100", bn: "বৈধ সারি: 100টার মধ্যে 98" } }],
    },
  ],
  learn: [
    { text: { en: "Why a seed makes the data repeat", bn: "সিড কেন একই ডেটা দেয়" }, step: 1 },
    { text: { en: "How a waterfall asks in a set order", bn: "ওয়াটারফল কীভাবে ক্রমে জিজ্ঞেস করে" }, step: 3 },
    { text: { en: "Each extra source adds calls", bn: "প্রতিটা বাড়তি সোর্সে কল বাড়ে" }, step: 4 },
    { text: { en: "Batch limits and custom_id", bn: "batch-এর সীমা আর custom_id" }, step: 5 },
    { text: { en: "Why you validate every row", bn: "কেন প্রতিটা সারি যাচাই করবেন" }, step: 7 },
  ],
  recap: {
    en: "A waterfall asks sources in order, so each one fills more rows but adds calls. Batch the model calls, then validate every row. The row counts and prices are example numbers.",
    bn: "ওয়াটারফল ক্রমে সোর্সদের জিজ্ঞেস করে, তাই প্রতিটা সোর্স আরও সারি ভরে কিন্তু কল বাড়ায়। মডেল কল ব্যাচে পাঠান, তারপর প্রতিটা সারি যাচাই করুন। সারির সংখ্যা আর দাম উদাহরণ সংখ্যা।",
  },
};
