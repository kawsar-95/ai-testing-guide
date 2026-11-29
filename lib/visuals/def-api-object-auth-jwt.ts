import type { VisualDef } from "./defs.ts";

/** The text of the "change the ID" visual. The order IDs 7 and 8 and the random IDs are example values. */
export const DEF: VisualDef = {
  id: "api-object-auth-jwt",
  title: { en: "Change the ID, read someone else's data", bn: "ID বদলে অন্যের ডেটা পড়া" },
  promise: {
    en: "See an ID swap succeed without an object-level check, and fail with it.",
    bn: "অবজেক্ট-স্তরের যাচাই ছাড়া ID বদলানো সফল হয়, যাচাই থাকলে ব্যর্থ হয়, তা দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Log in, get a JWT", bn: "লগইন করে JWT পান" },
      body: {
        en: "User A logs in and the API returns a JWT. Many APIs use it as the login token. It proves who A is. The API checks it on every call.",
        bn: "ব্যবহারকারী A লগইন করেন আর API একটা JWT ফেরত দেয়। অনেক API এটাকে লগইন টোকেন হিসেবে ব্যবহার করে। এটা প্রমাণ করে A কে। API প্রতিটা কলে এটা যাচাই করে।",
      },
      changed: [{ kind: "add", text: { en: "JWT for user A", bn: "ব্যবহারকারী A-এর JWT" } }],
    },
    {
      title: { en: "Ask for your order", bn: "নিজের অর্ডার চান" },
      body: {
        en: "A asks for order 7, which is A's own. The API checks the token and returns the order. Example numbers: A's order is 7, B's order is 8.",
        bn: "A অর্ডার 7 চান, যেটা A-র নিজের। API টোকেন যাচাই করে অর্ডারটা ফেরত দেয়। উদাহরণের সংখ্যা: A-র অর্ডার 7, B-র অর্ডার 8।",
      },
      changed: [
        { kind: "add", text: { en: "Request GET /orders/7", bn: "অনুরোধ GET /orders/7" } },
        { kind: "add", text: { en: "Token checks: exp and alg", bn: "টোকেন যাচাই: exp ও alg" } },
      ],
    },
    {
      title: { en: "Change the ID", bn: "ID বদলান" },
      body: {
        en: "Now A changes the ID in the request from 7 to 8, and keeps the same token. IDs are easy to find in a request. The request goes to the API.",
        bn: "এবার A অনুরোধের ID 7 থেকে 8 করেন, আর একই টোকেন রাখেন। অনুরোধে ID সহজেই চোখে পড়ে। অনুরোধ API-র কাছে যায়।",
      },
      changed: [{ kind: "change", text: { en: "ID 7 becomes 8", bn: "ID 7 বদলে 8" } }],
    },
    {
      title: { en: "No check: data leaks", bn: "যাচাই নেই: ডেটা ফাঁস" },
      body: {
        en: "The token is valid and the API has no object-level check. It returns B's order to A. This is broken object level authorization. Use the switch to see it with the check on.",
        bn: "টোকেন বৈধ, আর API-র অবজেক্ট-স্তরের যাচাই নেই। তাই সে B-র অর্ডার A-কে দিয়ে দেয়। এটাই broken object level authorization। সুইচ দিয়ে যাচাই চালু করে দেখুন।",
      },
      changed: [
        { kind: "add", text: { en: "Reply: B's order 8", bn: "উত্তর: B-র অর্ডার 8" } },
        { kind: "change", text: { en: "B's orders read: 1", bn: "পড়া B-র অর্ডার: 1" } },
      ],
    },
    {
      title: { en: "Add the object check", bn: "অবজেক্ট যাচাই যোগ করুন" },
      body: {
        en: "OWASP asks for an object-level check in every endpoint that gets an object ID. It confirms that the logged-in user may use that object. The check is now on.",
        bn: "যে endpoint অবজেক্টের ID নেয়, তার প্রতিটাতে OWASP অবজেক্ট-স্তরের যাচাই চায়। এটা দেখে লগইন করা ব্যবহারকারী ওই অবজেক্ট ব্যবহার করতে পারেন কি না। যাচাই এখন চালু।",
      },
      changed: [{ kind: "add", text: { en: "Object check: owner must match", bn: "অবজেক্ট যাচাই: মালিক মিলতে হবে" } }],
    },
    {
      title: { en: "Same swap, refused", bn: "একই বদল, প্রত্যাখ্যাত" },
      body: {
        en: "A sends the same swap, ID 8 with A's token. The token passes, but order 8 belongs to B, so the object check fails. The API answers 403 and returns no data.",
        bn: "A একই বদল পাঠান: A-র টোকেনসহ ID 8। টোকেন পাস করে, কিন্তু অর্ডার 8 B-র, তাই অবজেক্ট যাচাই ব্যর্থ হয়। API 403 দেয় আর কোনো ডেটা ফেরত দেয় না।",
      },
      changed: [
        { kind: "change", text: { en: "Reply: 403, no data", bn: "উত্তর: 403, ডেটা নেই" } },
        { kind: "change", text: { en: "B's orders read: 0", bn: "পড়া B-র অর্ডার: 0" } },
      ],
    },
    {
      title: { en: "Random IDs help little", bn: "র‍্যান্ডম ID যথেষ্ট নয়" },
      body: {
        en: "Random IDs are hard to guess, but IDs of every type are easy to find in requests. They are only defense in depth. With the check off, a found ID still leaks. Example IDs.",
        bn: "র‍্যান্ডম ID অনুমান করা কঠিন, কিন্তু সব ধরনের ID অনুরোধে সহজে পাওয়া যায়। এটা শুধু বাড়তি স্তর। যাচাই বন্ধ থাকলে পাওয়া ID-তেও ডেটা ফাঁস হয়। উদাহরণ ID।",
      },
      changed: [{ kind: "change", text: { en: "Random IDs instead of 7 and 8", bn: "7 ও 8-এর বদলে র‍্যান্ডম ID" } }],
    },
    {
      title: { en: "Bad token refused", bn: "ভুল টোকেন প্রত্যাখ্যাত" },
      body: {
        en: "The token has its own checks. An expired token, or one with alg set to none, must be refused. The API checks exp and the allowed alg list, so it answers 401.",
        bn: "টোকেনের নিজস্ব যাচাই আছে। মেয়াদ শেষ টোকেন, বা alg none দেওয়া টোকেন, প্রত্যাখ্যান করতেই হবে। API exp আর অনুমোদিত alg-এর তালিকা দেখে, তাই 401 দেয়।",
      },
      changed: [
        { kind: "change", text: { en: "Token alg: none", bn: "টোকেনের alg: none" } },
        { kind: "add", text: { en: "Reply: 401", bn: "উত্তর: 401" } },
      ],
    },
  ],
  learn: [
    { text: { en: "How changing the ID reaches another user's object", bn: "ID বদলে কীভাবে অন্যের অবজেক্টে পৌঁছানো যায়" }, step: 3 },
    { text: { en: "What an object-level check does", bn: "অবজেক্ট-স্তরের যাচাই কী করে" }, step: 5 },
    { text: { en: "Why random IDs are not the fix", bn: "র‍্যান্ডম ID কেন সমাধান নয়" }, step: 6 },
    { text: { en: "Which JWT checks must refuse a token", bn: "কোন JWT যাচাইয়ে টোকেন প্রত্যাখ্যাত হবে" }, step: 7 },
  ],
  recap: {
    en: "With the object check off, swapping the ID returns another user's order, even with random IDs. With it on, the API answers 403. A token must also pass exp and alg. The IDs are examples.",
    bn: "অবজেক্ট যাচাই বন্ধ থাকলে ID বদলালে অন্য ব্যবহারকারীর অর্ডার পাওয়া যায়, র‍্যান্ডম ID থাকলেও। চালু থাকলে API 403 দেয়। টোকেনকেও exp ও alg পাস করতে হয়। ID-গুলো উদাহরণ।",
  },
};
