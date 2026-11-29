import type { VisualDef } from "./defs.ts";

/** The text of the k6 environment-and-data visual. Host names and the token are placeholders, as on the page. */
export const DEF: VisualDef = {
  id: "k6-env-and-data",
  title: { en: "One script, three environments", bn: "একটা স্ক্রিপ্ট, তিনটা এনভায়রনমেন্ট" },
  promise: {
    en: "Pass different -e values and watch the same script hit Dev, QA or Prod, while a token leaks into the log or stays hidden.",
    bn: "আলাদা -e value দিন আর দেখুন একই স্ক্রিপ্ট Dev, QA বা Prod-এ যায়, আর টোকেন লগে ফাঁস হয় বা লুকানো থাকে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "A fixed host", bn: "একটা বাঁধা হোস্ট" },
      body: {
        en: "A script with the host written in the code reaches one place only. To test another place you must edit the code each time.",
        bn: "কোডে হোস্ট লেখা থাকলে স্ক্রিপ্ট শুধু একটা জায়গায় যায়। অন্য জায়গা টেস্ট করতে প্রতিবার কোড এডিট করতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Script with one fixed host", bn: "একটা বাঁধা হোস্টের স্ক্রিপ্ট" } }],
    },
    {
      title: { en: "Pass -e BASE_URL", bn: "-e BASE_URL দিন" },
      body: {
        en: "k6 gives the variables to the script in the __ENV object. The script reads __ENV.BASE_URL, and you set it with an -e flag when you start the run.",
        bn: "k6 variable-গুলো স্ক্রিপ্টে দেয় __ENV object-এ। স্ক্রিপ্ট __ENV.BASE_URL পড়ে, আর রান শুরুর সময় আপনি -e flag দিয়ে সেটা সেট করেন।",
      },
      changed: [{ kind: "change", text: { en: "Host comes from -e BASE_URL", bn: "হোস্ট আসে -e BASE_URL থেকে" } }],
    },
    {
      title: { en: "Default with ||", bn: "|| দিয়ে ডিফল্ট দেওয়া" },
      body: {
        en: "When a variable is not set, the script gives a default. With no -e VUS, the script uses 1 VU. The host and values are placeholders.",
        bn: "কোনো variable সেট না থাকলে স্ক্রিপ্ট একটা ডিফল্ট দেয়। -e VUS না দিলে স্ক্রিপ্ট ১টা VU ব্যবহার করে। হোস্ট ও value placeholder।",
      },
      changed: [{ kind: "add", text: { en: "No -e VUS: default 1 VU", bn: "-e VUS নেই: ডিফল্ট 1 VU" } }],
    },
    {
      title: { en: "Same file, 3 places", bn: "একই ফাইল, ৩ জায়গা" },
      body: {
        en: "Run the same file with three different -e BASE_URL values. One script reaches Dev, QA and Prod. You do not edit the code.",
        bn: "একই ফাইল তিনটা আলাদা -e BASE_URL value দিয়ে চালান। একটা স্ক্রিপ্ট Dev, QA আর Prod-এ যায়। কোড এডিট করতে হয় না।",
      },
      changed: [{ kind: "change", text: { en: "Dev, QA and Prod reached", bn: "Dev, QA আর Prod-এ পৌঁছায়" } }],
    },
    {
      title: { en: "Rows from a CSV", bn: "CSV থেকে row" },
      body: {
        en: "users.csv has 3 ids, one on each line. __ITER % userIds.length picks a row and goes back to the first row after the last. Example: iteration 3 picks 1001.",
        bn: "users.csv-তে ৩টা id, প্রতি লাইনে একটা। __ITER % userIds.length একটা row বাছে, শেষের পর আবার প্রথমে ফেরে। উদাহরণ: iteration 3 বাছে 1001।",
      },
      changed: [{ kind: "add", text: { en: "users.csv with 3 rows", bn: "৩ row-এর users.csv" } }],
    },
    {
      title: { en: "The K6_ prefix", bn: "K6_ prefix-এর নিয়ম" },
      body: {
        en: "A system variable with the K6_ prefix sets an option: K6_VUS=5 runs 5 VUs. The -e flag does not set options, so -e K6_ITERATIONS=120 does nothing.",
        bn: "K6_ prefix-ওয়ালা system variable option সেট করে: K6_VUS=5 চালায় ৫টা VU। -e flag option সেট করে না, তাই -e K6_ITERATIONS=120 কিছু করে না।",
      },
      changed: [{ kind: "change", text: { en: "VUs: 1 to 5", bn: "VU: 1 থেকে 5" } }, { kind: "add", text: { en: "-e K6_ITERATIONS is ignored", bn: "-e K6_ITERATIONS বাদ যায়" } }],
    },
    {
      title: { en: "Print the token", bn: "টোকেন প্রিন্ট করুন" },
      body: {
        en: "A value passed with -e is out of the code, but k6 does not hide it. If the script prints it, the log shows it. Use the switch to compare.",
        bn: "-e দিয়ে দেওয়া value কোডের বাইরে থাকে, কিন্তু k6 সেটা লুকায় না। স্ক্রিপ্ট প্রিন্ট করলে লগে দেখা যায়। সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Log line with the token", bn: "টোকেনসহ লগ লাইন" } }],
    },
    {
      title: { en: "Use a secret source", bn: "secret source ব্যবহার করুন" },
      body: {
        en: "Give the value with --secret-source and read it with k6/secrets. If the script prints it, the log shows ***SECRET_REDACTED***. The script still uses the real value.",
        bn: "--secret-source দিয়ে value দিন আর k6/secrets দিয়ে পড়ুন। স্ক্রিপ্ট প্রিন্ট করলে লগে ***SECRET_REDACTED*** দেখা যায়। স্ক্রিপ্ট তবুও আসল value ব্যবহার করে।",
      },
      changed: [{ kind: "change", text: { en: "Secret source: log is redacted", bn: "secret source: লগে redact করা" } }],
    },
  ],
  learn: [
    { text: { en: "How -e and __ENV change the host", bn: "-e আর __ENV কীভাবে হোস্ট বদলায়" }, step: 3 },
    { text: { en: "How || gives a default", bn: "|| কীভাবে ডিফল্ট দেয়" }, step: 2 },
    { text: { en: "How __ITER picks CSV rows", bn: "__ITER কীভাবে CSV row বাছে" }, step: 4 },
    { text: { en: "Why -e K6_ITERATIONS does not set options", bn: "-e K6_ITERATIONS কেন option সেট করে না" }, step: 5 },
    { text: { en: "Why a secret source keeps the log clean", bn: "secret source কেন লগ পরিষ্কার রাখে" }, step: 7 },
  ],
  recap: {
    en: "One script reaches Dev, QA and Prod with different -e values. A token from -e shows in the log if the script prints it. A secret source is redacted.",
    bn: "আলাদা -e value দিয়ে একটা স্ক্রিপ্ট Dev, QA আর Prod-এ যায়। স্ক্রিপ্ট প্রিন্ট করলে -e-র টোকেন লগে দেখা যায়। secret source redact করা হয়।",
  },
};
