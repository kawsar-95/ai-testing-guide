import type { VisualDef } from "./defs.ts";

/** The text of the single sign-on visual. The 300 s window and the assertion ages are example numbers. */
export const DEF: VisualDef = {
  id: "sso",
  title: { en: "One login, two apps", bn: "একটা লগইন, দুটো অ্যাপ" },
  promise: {
    en: "Log in once at the identity provider and watch a second app skip the password, then see a wrong-audience assertion get refused.",
    bn: "আইডেন্টিটি প্রোভাইডারে একবার লগইন করুন, দেখুন দ্বিতীয় অ্যাপ পাসওয়ার্ড চায় না, তারপর ভুল অডিয়েন্সের অ্যাসারশন কীভাবে প্রত্যাখ্যাত হয় দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Ask for a page", bn: "একটা পেজ চান" },
      body: {
        en: "The user asks App A for a protected page. There is no session yet, so App A saves the address of that page.",
        bn: "ব্যবহারকারী App A-র কাছে একটা সুরক্ষিত পেজ চায়। এখনও কোনো সেশন নেই, তাই App A সেই পেজের ঠিকানা সংরক্ষণ করে।",
      },
      changed: [{ kind: "add", text: { en: "App A: no session", bn: "App A: সেশন নেই" } }],
    },
    {
      title: { en: "Sent to the IdP", bn: "IdP-তে পাঠানো" },
      body: {
        en: "App A does not check a password. It sends the browser to the identity provider (IdP) with an authentication request.",
        bn: "App A পাসওয়ার্ড যাচাই করে না। সে একটা অথেনটিকেশন রিকুয়েস্টসহ ব্রাউজারকে আইডেন্টিটি প্রোভাইডারের (IdP) কাছে পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "Redirect to the IdP", bn: "IdP-তে রিডাইরেক্ট" } }],
    },
    {
      title: { en: "IdP asks to log in", bn: "IdP লগইন চায়" },
      body: {
        en: "The user has no suitable login at the IdP, so the IdP asks for credentials. The user types one password. It is the only one in this lesson.",
        bn: "IdP-তে ব্যবহারকারীর উপযুক্ত লগইন নেই, তাই IdP ক্রেডেনশিয়াল চায়। ব্যবহারকারী একটা পাসওয়ার্ড লেখে। এই পাঠে এটাই একমাত্র পাসওয়ার্ড।",
      },
      changed: [{ kind: "add", text: { en: "Passwords typed: 1", bn: "পাসওয়ার্ড লেখা: 1" } }],
    },
    {
      title: { en: "Signed assertion returns", bn: "সাইন করা অ্যাসারশন ফেরে" },
      body: {
        en: "The IdP builds a signed assertion for App A. The browser posts it to the app. The assertion has its own validity time; 300 s is an example number.",
        bn: "IdP App A-র জন্য একটা সাইন করা অ্যাসারশন বানায়। ব্রাউজার সেটা অ্যাপে POST করে। অ্যাসারশনের নিজস্ব বৈধতার সময় আছে; 300 s একটা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Assertion for App A", bn: "App A-র জন্য অ্যাসারশন" } }, { kind: "add", text: { en: "IdP session open", bn: "IdP সেশন খোলা" } }],
    },
    {
      title: { en: "App checks it", bn: "অ্যাপ যাচাই করে" },
      body: {
        en: "App A runs the checks from the NIST list: signature, issuer, time window, audience, nonce and replay. Here all six pass.",
        bn: "App A NIST-এর তালিকার যাচাইগুলো চালায়: সিগনেচার, ইস্যুয়ার, সময়সীমা, অডিয়েন্স, নন্স ও রিপ্লে। এখানে ছয়টাই পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "Six checks: 6 / 6 pass", bn: "ছয়টা যাচাই: 6 / 6 পাস" } }],
    },
    {
      title: { en: "Session starts", bn: "সেশন শুরু হয়" },
      body: {
        en: "App A creates its own local session and sends the user to the saved page. The IdP and the app now keep separate sessions.",
        bn: "App A নিজের লোকাল সেশন তৈরি করে এবং ব্যবহারকারীকে সংরক্ষিত পেজে পাঠায়। IdP আর অ্যাপ এখন আলাদা সেশন রাখে।",
      },
      changed: [{ kind: "add", text: { en: "App A session open", bn: "App A সেশন খোলা" } }, { kind: "change", text: { en: "Sessions open: 2", bn: "খোলা সেশন: 2" } }],
    },
    {
      title: { en: "Second app, no password", bn: "দ্বিতীয় অ্যাপ, পাসওয়ার্ড নেই" },
      body: {
        en: "The user opens App B. The IdP session is still alive, so there is no password prompt. The IdP issues an assertion for App B, and all six checks pass.",
        bn: "ব্যবহারকারী App B খোলে। IdP সেশন এখনও চালু, তাই পাসওয়ার্ড চাওয়া হয় না। IdP App B-র জন্য অ্যাসারশন দেয়, আর ছয়টা যাচাই পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "App B opens, no prompt", bn: "App B খোলে, প্রম্পট নেই" } }, { kind: "change", text: { en: "Passwords typed: still 1", bn: "পাসওয়ার্ড লেখা: এখনও 1" } }],
    },
    {
      title: { en: "Wrong audience refused", bn: "ভুল অডিয়েন্স প্রত্যাখ্যাত" },
      body: {
        en: "In a fresh try, the browser brings App A's assertion to App B. The audience check fails, so App B refuses it. The age, 45 s, is an example number. Use the switch to compare.",
        bn: "নতুন চেষ্টায় ব্রাউজার App A-র অ্যাসারশন App B-তে আনে। অডিয়েন্স যাচাই ব্যর্থ হয়, তাই App B সেটা প্রত্যাখ্যান করে। 45 s বয়স একটা উদাহরণ সংখ্যা। সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Audience check fails: 5 / 6", bn: "অডিয়েন্স যাচাই ব্যর্থ: 5 / 6" } }, { kind: "change", text: { en: "App B: no session", bn: "App B: সেশন নেই" } }],
    },
  ],
  learn: [
    { text: { en: "What the IdP, the app and the assertion do", bn: "IdP, অ্যাপ আর অ্যাসারশন কী করে" }, step: 3 },
    { text: { en: "The six checks an app makes", bn: "অ্যাপ যে ছয়টা যাচাই করে" }, step: 4 },
    { text: { en: "Why the IdP and the app keep separate sessions", bn: "IdP আর অ্যাপ কেন আলাদা সেশন রাখে" }, step: 5 },
    { text: { en: "Why a second app needs no password", bn: "দ্বিতীয় অ্যাপে কেন পাসওয়ার্ড লাগে না" }, step: 6 },
    { text: { en: "Why the audience check matters", bn: "অডিয়েন্স যাচাই কেন জরুরি" }, step: 7 },
  ],
  recap: {
    en: "One password at the IdP opens many apps, because each app checks a signed assertion, not a password. The audience check stops an assertion made for App A from working at App B. The 300 s window and the ages are example numbers.",
    bn: "IdP-তে একটা পাসওয়ার্ডে অনেক অ্যাপ খোলে, কারণ প্রতিটা অ্যাপ পাসওয়ার্ড নয়, সাইন করা অ্যাসারশন যাচাই করে। অডিয়েন্স যাচাই App A-র জন্য তৈরি অ্যাসারশনকে App B-তে কাজ করতে দেয় না। 300 s সময়সীমা আর বয়সগুলো উদাহরণ সংখ্যা।",
  },
};
