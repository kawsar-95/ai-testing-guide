import type { VisualDef } from "./defs.ts";

/** The text of the web-app-security-proxy visual. Order numbers and status codes are example numbers. */
export const DEF: VisualDef = {
  id: "web-app-security-proxy",
  title: { en: "A proxy lets a tester change a request", bn: "প্রক্সি দিয়ে টেস্টার একটা অনুরোধ বদলাতে পারেন" },
  promise: {
    en: "Change one number in a captured request and watch the server hand over another user's data. Then switch the owner check on.",
    bn: "ধরা একটা অনুরোধের একটা সংখ্যা বদলান আর দেখুন সার্ভার অন্য ব্যবহারকারীর ডেটা দিয়ে দেয়। তারপর মালিক-যাচাই চালু করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Browser sends a request", bn: "ব্রাউজার অনুরোধ পাঠায়" },
      body: {
        en: "Signed in as user B, the tester asks for an order by its ID. The request names order 1001 (example number), which belongs to user B.",
        bn: "user B হিসেবে লগইন করে টেস্টার ID দিয়ে একটা order চান। অনুরোধে order 1001 (উদাহরণ সংখ্যা), যেটা user B-এর।",
      },
      changed: [{ kind: "add", text: { en: "GET /api/orders/1001", bn: "অনুরোধ GET /api/orders/1001" } }],
    },
    {
      title: { en: "The proxy catches it", bn: "প্রক্সি অনুরোধ ধরে" },
      body: {
        en: "An intercepting proxy such as Burp Proxy or ZAP sits between the browser and the app. It can stop a request and show it.",
        bn: "Burp Proxy বা ZAP-এর মতো intercepting proxy ব্রাউজার আর অ্যাপের মাঝখানে বসে। সে অনুরোধ থামিয়ে দেখাতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Proxy holds the request", bn: "প্রক্সি অনুরোধ ধরে রাখে" } }],
    },
    {
      title: { en: "Tester edits the ID", bn: "টেস্টার ID বদলান" },
      body: {
        en: "The tester changes the order ID in the request from 1001 to 1002 (the page's invented example). Order 1002 belongs to user A. The session is still user B.",
        bn: "টেস্টার অনুরোধে order ID 1001 থেকে 1002 করেন (পেজের বানানো উদাহরণ)। order 1002 user A-এর। সেশন তবু user B-এর।",
      },
      changed: [{ kind: "change", text: { en: "Order ID 1001 → 1002", bn: "অর্ডার ID 1001 → 1002" } }],
    },
    {
      title: { en: "Server gets the edit", bn: "সার্ভার বদলানো অনুরোধ পায়" },
      body: {
        en: "The proxy forwards the edited request. The server cannot tell it from a normal one. Access control fails when the server trusts what the browser sends.",
        bn: "প্রক্সি বদলানো অনুরোধ এগিয়ে দেয়। সার্ভার তাকে সাধারণ অনুরোধ থেকে আলাদা করতে পারে না। সার্ভার ব্রাউজারের পাঠানো তথ্যে বিশ্বাস করলে access control ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Owner check: off", bn: "মালিক-যাচাই: বন্ধ" } }],
    },
    {
      title: { en: "Another user's data", bn: "অন্য ব্যবহারকারীর ডেটা" },
      body: {
        en: "With no owner check, the server answers 200 and user A's order. User B sees it. Access control is broken. Try the switch: with the check on, the same request gets 403.",
        bn: "মালিক-যাচাই না থাকলে সার্ভার 200 আর user A-এর order ফেরত দেয়। user B তা দেখেন। access control ভাঙা। সুইচ চেপে দেখুন: যাচাই চালু থাকলে একই অনুরোধে 403।",
      },
      changed: [{ kind: "add", text: { en: "200 with user A's order", bn: "200 আর user A-এর order" } }],
    },
    {
      title: { en: "Add the owner check", bn: "মালিক-যাচাই যোগ করুন" },
      body: {
        en: "The fix starts with a rule on the server: except for public resources, deny by default. The server now checks that the order belongs to the signed-in user.",
        bn: "সমাধানের শুরু সার্ভারের একটা নিয়মে: public জিনিস ছাড়া বাকি সব ডিফল্টভাবে না। সার্ভার এখন দেখে order-টা লগইন করা ব্যবহারকারীর কি না।",
      },
      changed: [{ kind: "change", text: { en: "Owner check: on", bn: "মালিক-যাচাই: চালু" } }],
    },
    {
      title: { en: "Same edit, refused", bn: "একই বদল, প্রত্যাখ্যান" },
      body: {
        en: "The tester sends the same edited request through the same proxy. Now the server answers 403 (example status) and no row of user A. Retest each fix with the same request.",
        bn: "টেস্টার একই প্রক্সি দিয়ে একই বদলানো অনুরোধ পাঠান। এবার সার্ভার 403 (উদাহরণ স্ট্যাটাস) দেয়, user A-এর কোনো সারি নয়। প্রতিটা fix একই অনুরোধ দিয়ে আবার টেস্ট করুন।",
      },
      changed: [{ kind: "change", text: { en: "Status 403, no foreign row", bn: "স্ট্যাটাস 403, অন্যের সারি নেই" } }],
    },
    {
      title: { en: "Same proxy, new payload", bn: "একই প্রক্সি, নতুন payload" },
      body: {
        en: "The proxy carries the other two tests too: the SQL input and the XSS marker. The owner check fixes only access control. Injection and XSS need their own fixes.",
        bn: "প্রক্সি বাকি দুই টেস্টও বয়ে নেয়: SQL input আর XSS চিহ্ন। মালিক-যাচাই শুধু access control ঠিক করে। injection আর XSS-এর আলাদা সমাধান লাগে।",
      },
      changed: [{ kind: "add", text: { en: "SQL input and XSS marker", bn: "SQL input আর XSS চিহ্ন" } }, { kind: "change", text: { en: "Owner check fixes 1 of 3", bn: "মালিক-যাচাই ৩টার ১টা ঠিক করে" } }],
    },
  ],
  learn: [
    { text: { en: "What an intercepting proxy does", bn: "intercepting proxy কী করে" }, step: 1 },
    { text: { en: "How an edited ID breaks access control", bn: "বদলানো ID কীভাবে access control ভাঙে" }, step: 4 },
    { text: { en: "Why the server must check the owner", bn: "কেন সার্ভারকে মালিক যাচাই করতে হয়" }, step: 5 },
    { text: { en: "Why retest with the same request", bn: "কেন একই অনুরোধে আবার টেস্ট" }, step: 6 },
    { text: { en: "One proxy carries all three tests", bn: "একটা প্রক্সিতেই তিনটা টেস্ট" }, step: 7 },
  ],
  recap: {
    en: "A proxy lets a tester change any request. Without an owner check, the edited ID returns user A's data to user B. With the check, the same request is refused. Order numbers and status codes are examples.",
    bn: "প্রক্সি দিয়ে টেস্টার যেকোনো অনুরোধ বদলাতে পারেন। মালিক-যাচাই না থাকলে বদলানো ID user B-কে user A-এর ডেটা দেয়। যাচাই থাকলে একই অনুরোধ প্রত্যাখ্যাত হয়। order সংখ্যা আর স্ট্যাটাস কোড উদাহরণ।",
  },
};
