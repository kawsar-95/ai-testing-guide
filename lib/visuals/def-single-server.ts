import type { VisualDef } from "./defs.ts";

/** The text of the single-server visual. The numbers beyond the page's ranges are examples. */
export const DEF: VisualDef = {
  id: "single-server",
  title: { en: "One server, one busy evening", bn: "একটা সার্ভার, একটা ব্যস্ত সন্ধ্যা" },
  promise: {
    en: "Raise the visitors and watch CPU, RAM and disk fill together, then the whole shop close.",
    bn: "ভিজিটর বাড়ান আর দেখুন CPU, RAM ও ডিস্ক একসাথে ভরছে, তারপর পুরো দোকান বন্ধ হয়ে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "All parts on one box", bn: "সব অংশ এক বাক্সে" },
      body: {
        en: "One machine runs Nginx, the backend app, MySQL, the uploaded files, the logs and the cron jobs. They all share the same CPU, RAM, disk and network.",
        bn: "একটা মেশিনে Nginx, backend app, MySQL, আপলোড করা ফাইল, লগ আর cron job চলে। সবাই একই CPU, RAM, ডিস্ক ও নেটওয়ার্ক ভাগ করে।",
      },
      changed: [{ kind: "add", text: { en: "Six parts on one server", bn: "একটা সার্ভারে ছয়টা অংশ" } }, { kind: "add", text: { en: "Three shared gauges", bn: "তিনটা ভাগ করা গেজ" } }],
    },
    {
      title: { en: "200 students: calm", bn: "200 জন শিক্ষার্থী: শান্ত" },
      body: {
        en: "For 200 to 500 students this setup is cheap, simple and easy to debug. One machine to check, one folder of logs to read. The gauges stay low.",
        bn: "200 থেকে 500 জন শিক্ষার্থীর জন্য এটা সস্তা, সহজ আর debug করা সহজ। দেখার জন্য একটা মেশিন, পড়ার জন্য একটা লগ ফোল্ডার। গেজ নিচে থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Gauges low, all parts fine", bn: "গেজ নিচে, সব অংশ ঠিক" } }],
    },
    {
      title: { en: "Traffic spike arrives", bn: "ট্রাফিক হঠাৎ বাড়ে" },
      body: {
        en: "Now 5,000 or more visitors come at the same time. CPU and RAM start to fill together, because they are one box. Move the slider to try other numbers. Capacity numbers are examples.",
        bn: "এখন একই সময়ে 5,000 বা তার বেশি ভিজিটর আসে। CPU ও RAM একসাথে ভরতে থাকে, কারণ সবই এক বাক্স। স্লাইডার সরিয়ে অন্য সংখ্যা দেখুন। সক্ষমতার সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "change", text: { en: "CPU and RAM rise together", bn: "CPU ও RAM একসাথে বাড়ে" } }],
    },
    {
      title: { en: "Parts fight for CPU", bn: "অংশগুলো CPU নিয়ে লড়ে" },
      body: {
        en: "One busy part slows all the others. Nginx, the app and MySQL compete for the same CPU, so the database becomes slow.",
        bn: "একটা ব্যস্ত অংশ বাকি সবগুলোকে ধীর করে দেয়। Nginx, app আর MySQL একই CPU নিয়ে লড়ে, তাই ডেটাবেস ধীর হয়ে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Nginx, app, MySQL: busy", bn: "Nginx, app, MySQL: ব্যস্ত" } }],
    },
    {
      title: { en: "Downloads slow login", bn: "ডাউনলোডে লগইন ধীর" },
      body: {
        en: "Large downloads and logins use the same CPU, disk and network, so a login waits behind a download. The login times are example numbers.",
        bn: "বড় ডাউনলোড আর লগইন একই CPU, ডিস্ক ও নেটওয়ার্ক ব্যবহার করে, তাই লগইন ডাউনলোডের পেছনে অপেক্ষা করে। লগইনের সময়গুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Big download, slow login", bn: "বড় ডাউনলোড, ধীর লগইন" } }, { kind: "change", text: { en: "Disk fills faster", bn: "ডিস্ক দ্রুত ভরে" } }],
    },
    {
      title: { en: "Server fails", bn: "সার্ভার ব্যর্থ হয়" },
      body: {
        en: "The CPU is full and the server goes down. In the worst case, every feature stops at the same time. Drag the slider down to see the server survive.",
        bn: "CPU পুরো ভরে যায় আর সার্ভার বন্ধ হয়। সবচেয়ে খারাপ ক্ষেত্রে প্রতিটা ফিচার একসাথে থেমে যায়। স্লাইডার নামিয়ে দেখুন সার্ভার টিকে যায়।",
      },
      changed: [{ kind: "change", text: { en: "All six parts stop together", bn: "ছয়টা অংশ একসাথে থামে" } }],
    },
    {
      title: { en: "Everything is down", bn: "সবকিছু বন্ধ" },
      body: {
        en: "Visitors cannot reach any feature. The server is a single point of failure (SPOF): if that one VM crashes, the whole stack is effectively unavailable.",
        bn: "ভিজিটররা কোনো ফিচারে পৌঁছাতে পারে না। সার্ভারটা single point of failure (SPOF): ওই একটা VM crash করলে পুরো stack কার্যত বন্ধ।",
      },
      changed: [{ kind: "add", text: { en: "Visitors see no answer", bn: "ভিজিটর উত্তর পায় না" } }, { kind: "add", text: { en: "Label: SPOF", bn: "লেবেল: SPOF" } }],
    },
  ],
  learn: [
    { text: { en: "Which parts share one server", bn: "কোন কোন অংশ এক সার্ভার ভাগ করে" }, step: 0 },
    { text: { en: "Why 200 to 500 students is fine", bn: "200 থেকে 500 শিক্ষার্থী কেন ঠিক আছে" }, step: 1 },
    { text: { en: "How one busy part slows the rest", bn: "একটা ব্যস্ত অংশ কীভাবে বাকিদের ধীর করে" }, step: 3 },
    { text: { en: "Why one server is a SPOF", bn: "একটা সার্ভার কেন SPOF" }, step: 6 },
  ],
  recap: {
    en: "All parts share one CPU, RAM, disk and network, so load hits them together, and one crash stops all six. The capacity and login numbers are examples.",
    bn: "সব অংশ একই CPU, RAM, ডিস্ক ও নেটওয়ার্ক ভাগ করে, তাই চাপ একসাথে লাগে, আর একটা crash ছয়টাকেই থামায়। সক্ষমতা ও লগইনের সংখ্যা উদাহরণ।",
  },
};
