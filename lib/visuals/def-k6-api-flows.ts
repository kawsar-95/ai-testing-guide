import type { VisualDef } from "./defs.ts";

/** The text of the k6 API-flows visual. */
export const DEF: VisualDef = {
  id: "k6-api-flows",
  title: { en: "Log in, then call", bn: "লগইন করুন, তারপর কল করুন" },
  promise: {
    en: "See a login POST give a token that the next call carries, and the cost of logging in each iteration.",
    bn: "দেখুন লগইনের POST একটা টোকেন দেয়, পরের কল সেটা বহন করে, আর প্রতি iteration-এ লগইন করলে কত খরচ হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "POST the login", bn: "লগইনের POST পাঠান" },
      body: {
        en: "A real user journey starts with a login. The VU sends a POST request with a JSON body and the Content-Type header to the login API.",
        bn: "বাস্তব ইউজার জার্নি লগইন দিয়ে শুরু হয়। VU লগইন API-তে JSON body আর Content-Type header সহ একটা POST অনুরোধ পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "POST /user/login with a JSON body", bn: "JSON body সহ POST /user/login" } }],
    },
    {
      title: { en: "Check the answer", bn: "উত্তর যাচাই করুন" },
      body: {
        en: "check() tests two things: the status is 200 and the token is present. A login can return 200 and still have no token. A failed check does not stop the test.",
        bn: "check() দুটো জিনিস দেখে: status 200 কি না, আর token আছে কি না। লগইন 200 দিয়েও token না দিতে পারে। failed check টেস্ট থামায় না।",
      },
      changed: [{ kind: "add", text: { en: "Lamp: 2 of 4 checks passed", bn: "ল্যাম্প: ৪টার মধ্যে ২টা চেক পাশ" } }],
    },
    {
      title: { en: "Read the token", bn: "টোকেন পড়ুন" },
      body: {
        en: "The script takes the token from the answer with res.json('token'). This is called correlation: a value from one response is reused in later requests.",
        bn: "স্ক্রিপ্ট res.json('token') দিয়ে উত্তর থেকে token নেয়। একে কোরিলেশন বলে: একটা response-এর value পরের request-এ আবার ব্যবহার হয়।",
      },
      changed: [{ kind: "add", text: { en: "Token kept in the VU", bn: "VU-র কাছে টোকেন রাখা" } }],
    },
    {
      title: { en: "Token in the header", bn: "হেডারে টোকেন" },
      body: {
        en: "The next request puts the token in the Authorization header as a Bearer token. The page prints it here as three stars, never the real value.",
        bn: "পরের অনুরোধ token-কে Authorization header-এ Bearer token হিসেবে বসায়। এখানে আসল value নয়, তিনটা তারা দেখানো হয়েছে।",
      },
      changed: [{ kind: "change", text: { en: "Request now carries the token", bn: "অনুরোধ এখন টোকেন বহন করে" } }],
    },
    {
      title: { en: "Next API call", bn: "পরের API কল" },
      body: {
        en: "A GET to the search API with the token returns 200 and the user. All 4 checks passed. This is one iteration: 2 requests. Example numbers from here: 2 VUs, 6 iterations.",
        bn: "token সহ search API-তে GET করলে 200 আর ইউজার ফেরত আসে। ৪টা চেকই পাশ। এটা একটা iteration: ২টা অনুরোধ। এখান থেকে উদাহরণ সংখ্যা: ২ VU, ৬ iteration।",
      },
      changed: [{ kind: "add", text: { en: "GET /user/search/id/1001", bn: "কল: GET /user/search/id/1001" } }, { kind: "change", text: { en: "Checks: 4 / 4", bn: "চেক: 4 / 4" } }],
    },
    {
      title: { en: "Log in once, in setup()", bn: "setup()-এ একবার লগইন" },
      body: {
        en: "If every iteration logs in, 6 iterations send 6 logins. setup() runs once for the whole test and returns the token, so the run sends 1 login. All VUs share that token. Example numbers.",
        bn: "প্রতিটা iteration লগইন করলে ৬ iteration ৬টা লগইন পাঠায়। setup() পুরো টেস্টে একবার চলে আর token ফেরত দেয়, তাই রানে ১টা লগইন যায়। সব VU সেই token ভাগ করে। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Logins: 6 down to 1", bn: "লগইন: ৬ থেকে কমে ১" } }, { kind: "add", text: { en: "Switch: try the three ways", bn: "সুইচ: তিনটা উপায় দেখুন" } }],
    },
    {
      title: { en: "One login per VU", bn: "প্রতি VU-তে একটা লগইন" },
      body: {
        en: "When each VU needs its own user, an init variable keeps the token. Each VU logs in on its first iteration only: 2 logins for 2 VUs. Example numbers.",
        bn: "প্রতিটা VU-র নিজের ইউজার লাগলে একটা init variable token রাখে। প্রতিটা VU শুধু প্রথম iteration-এ লগইন করে: ২ VU-র জন্য ২টা লগইন। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Logins: 2, one for each VU", bn: "লগইন: ২, প্রতি VU-তে একটা" } }],
    },
    {
      title: { en: "Do not print the token", bn: "টোকেন প্রিন্ট করবেন না" },
      body: {
        en: "A token is a key, and logs are shared. One line for each iteration also hides the real results. Print the status, not the secret. This is the tutorial's own advice.",
        bn: "token হলো একটা চাবি, আর log অন্যদের সঙ্গে ভাগ হয়। প্রতিটা iteration-এর একটা লাইন আসল ফলাফলও লুকিয়ে ফেলে। secret নয়, status প্রিন্ট করুন। এটা টিউটোরিয়ালের নিজের পরামর্শ।",
      },
      changed: [{ kind: "add", text: { en: "Log: 6 lines, one for each iteration", bn: "লগ: ৬ লাইন, প্রতি iteration-এ একটা" } }],
    },
  ],
  learn: [
    { text: { en: "How a login token travels to the next call", bn: "লগইনের টোকেন কীভাবে পরের কলে যায়" }, step: 3 },
    { text: { en: "Why you check the status and the token", bn: "কেন status আর token দুটোই চেক করবেন" }, step: 1 },
    { text: { en: "How setup() cuts logins to 1", bn: "setup() কীভাবে লগইন ১টায় নামায়" }, step: 5 },
    { text: { en: "When each VU logs in once", bn: "কখন প্রতিটা VU একবার লগইন করে" }, step: 6 },
    { text: { en: "Why the token stays out of the log", bn: "কেন টোকেন log-এ রাখবেন না" }, step: 7 },
  ],
  recap: {
    en: "Log in with a POST, check the answer, read the token and send it in the header. Where you log in sets the cost: in the example, 6 logins in default, 2 per VU, 1 in setup(). Never print the token.",
    bn: "POST দিয়ে লগইন করুন, উত্তর চেক করুন, token পড়ুন আর header-এ পাঠান। লগইন কোথায় করবেন তাতে খরচ ঠিক হয়: উদাহরণে default-এ ৬টা, প্রতি VU-তে ২টা, setup()-এ ১টা। token কখনো প্রিন্ট করবেন না।",
  },
};
