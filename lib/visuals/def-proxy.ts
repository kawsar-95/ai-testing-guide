import type { VisualDef } from "./defs.ts";

/** The text of the reverse proxy visual. The 10 requests are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "proxy",
  title: { en: "A reverse proxy hides and heals", bn: "রিভার্স প্রক্সি লুকায় আর সামলে নেয়" },
  promise: {
    en: "Send a student request through a reverse proxy, then hang app server 1 and see what the student gets.",
    bn: "একটা স্টুডেন্টের অনুরোধ রিভার্স প্রক্সির ভেতর দিয়ে পাঠান, তারপর অ্যাপ সার্ভার 1 হ্যাং করান আর দেখুন স্টুডেন্ট কী পায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Student opens the page", bn: "স্টুডেন্ট পেজ খোলে" },
      body: {
        en: "A student opens the course page. The request goes to the reverse proxy. To the student, it looks like the real server.",
        bn: "একজন স্টুডেন্ট কোর্স পেজ খোলে। অনুরোধ যায় রিভার্স প্রক্সির কাছে। স্টুডেন্টের কাছে সে আসল সার্ভারের মতো দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Request reaches the proxy", bn: "অনুরোধ প্রক্সিতে পৌঁছায়" } }],
    },
    {
      title: { en: "Proxy picks a server", bn: "প্রক্সি সার্ভার বাছে" },
      body: {
        en: "The proxy passes the request to one of the app servers behind it. In NGINX, the proxy_pass directive names the server. Here it picks server 1.",
        bn: "প্রক্সি অনুরোধটা তার পেছনের একটা অ্যাপ সার্ভারে পাঠায়। NGINX-এ proxy_pass ডিরেক্টিভ সার্ভারের নাম বলে। এখানে সে সার্ভার 1 বাছে।",
      },
      changed: [{ kind: "add", text: { en: "Request goes to server 1", bn: "অনুরোধ যায় সার্ভার 1-এ" } }],
    },
    {
      title: { en: "Answer comes back", bn: "উত্তর ফিরে আসে" },
      body: {
        en: "The server answers the proxy. The proxy sends the answer to the student. The server sees only the proxy's address, not the student's.",
        bn: "সার্ভার প্রক্সিকে উত্তর দেয়। প্রক্সি উত্তরটা স্টুডেন্টকে পাঠায়। সার্ভার শুধু প্রক্সির অ্যাড্রেস দেখে, স্টুডেন্টের নয়।",
      },
      changed: [{ kind: "add", text: { en: "Server sees the proxy address", bn: "সার্ভার প্রক্সির অ্যাড্রেস দেখে" } }],
    },
    {
      title: { en: "Proxy adds client address", bn: "প্রক্সি ক্লায়েন্টের অ্যাড্রেস যোগ করে" },
      body: {
        en: "To fix that, the proxy adds the client address in the X-Forwarded-For header. Now the server can see who asked. Anyone can fake this header, so trust only a trusted proxy.",
        bn: "এটা ঠিক করতে প্রক্সি X-Forwarded-For হেডারে ক্লায়েন্টের অ্যাড্রেস যোগ করে। এখন সার্ভার দেখতে পায় কে চেয়েছে। যে কেউ এই হেডার নকল করতে পারে, তাই শুধু বিশ্বস্ত প্রক্সিকে বিশ্বাস করুন।",
      },
      changed: [{ kind: "add", text: { en: "Header X-Forwarded-For", bn: "হেডার X-Forwarded-For" } }, { kind: "change", text: { en: "Server sees the client address", bn: "সার্ভার ক্লায়েন্টের অ্যাড্রেস দেখে" } }],
    },
    {
      title: { en: "Proxy answers from cache", bn: "প্রক্সি ক্যাশ থেকে উত্তর দেয়" },
      body: {
        en: "A proxy may not forward a request at all. A cache can answer by itself, so the app servers do less work. Here the repeat request never reaches them.",
        bn: "প্রক্সি অনুরোধ নাও পাঠাতে পারে। একটা ক্যাশ নিজেই উত্তর দিতে পারে, তাই অ্যাপ সার্ভারকে কম কাজ করতে হয়। এখানে একই অনুরোধ তাদের কাছে পৌঁছায়ই না।",
      },
      changed: [{ kind: "add", text: { en: "Cache answers the repeat", bn: "ক্যাশ একই অনুরোধের উত্তর দেয়" } }, { kind: "change", text: { en: "App servers idle", bn: "অ্যাপ সার্ভার বসে থাকে" } }],
    },
    {
      title: { en: "Server 1 hangs", bn: "সার্ভার 1 হ্যাং করে" },
      body: {
        en: "One day the first app server hangs. It gives no answer. The proxy waits. Use the buttons to choose what the proxy does next. Example numbers: 10 requests, picked in turns.",
        bn: "একদিন প্রথম অ্যাপ সার্ভার হ্যাং করে। সে কোনো উত্তর দেয় না। প্রক্সি অপেক্ষা করে। বোতাম দিয়ে বেছে নিন প্রক্সি এরপর কী করবে। উদাহরণ সংখ্যা: 10টা অনুরোধ, পালা করে।",
      },
      changed: [{ kind: "add", text: { en: "Server 1: no answer", bn: "সার্ভার 1: উত্তর নেই" } }, { kind: "change", text: { en: "Proxy waits", bn: "প্রক্সি অপেক্ষা করে" } }],
    },
    {
      title: { en: "Student gets a page", bn: "স্টুডেন্ট পেজ পায়" },
      body: {
        en: "If the proxy skips the hung server, the student gets the page from server 2 and sees no error. If it keeps waiting for server 1, it returns 504 Gateway Timeout. Compare both.",
        bn: "প্রক্সি হ্যাং করা সার্ভারকে এড়ালে স্টুডেন্ট সার্ভার 2 থেকে পেজ পায়, কোনো এরর দেখে না। সে সার্ভার 1-এর জন্য অপেক্ষা করতে থাকলে 504 Gateway Timeout ফেরত দেয়। দুটোই তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Server 2 answers, or 504", bn: "সার্ভার 2 উত্তর দেয়, বা 504" } }, { kind: "change", text: { en: "Student never sees the break", bn: "স্টুডেন্ট ভাঙনটা দেখে না" } }],
    },
  ],
  learn: [
    { text: { en: "What a reverse proxy does", bn: "রিভার্স প্রক্সি কী করে" }, step: 1 },
    { text: { en: "Why the server needs X-Forwarded-For", bn: "সার্ভারের কেন X-Forwarded-For লাগে" }, step: 3 },
    { text: { en: "How a cache spares the servers", bn: "ক্যাশ কীভাবে সার্ভারকে বাঁচায়" }, step: 4 },
    { text: { en: "When a student sees 504 or no error", bn: "কখন স্টুডেন্ট 504 দেখে আর কখন এরর দেখে না" }, step: 6 },
  ],
  recap: {
    en: "The student talks only to the proxy. The proxy adds the client address for the server. With one server hung, the proxy can send users to the other one, or return 504. The numbers are examples.",
    bn: "স্টুডেন্ট শুধু প্রক্সির সাথে কথা বলে। প্রক্সি সার্ভারের জন্য ক্লায়েন্টের অ্যাড্রেস যোগ করে। একটা সার্ভার হ্যাং করলে প্রক্সি ব্যবহারকারীদের অন্যটায় পাঠাতে পারে, বা 504 ফেরত দেয়। সংখ্যাগুলো উদাহরণ।",
  },
};
