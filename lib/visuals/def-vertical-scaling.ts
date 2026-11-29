import type { VisualDef } from "./defs.ts";

/** The text of the vertical-scaling visual. Times and the restart length are example numbers. */
export const DEF: VisualDef = {
  id: "vertical-scaling",
  title: { en: "A bigger server has a ceiling", bn: "বড় সার্ভারেরও একটা সীমা আছে" },
  promise: {
    en: "Grow one server and see the gain, the downtime, the ceiling, and the single point of failure.",
    bn: "একটা সার্ভার বড় করুন আর দেখুন লাভ, ডাউনটাইম, সীমা এবং single point of failure।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "CPU 95%, RAM full", bn: "CPU 95%, RAM ভর্তি" },
      body: {
        en: "During an admission campaign, the LMS server runs on a VPS with 2 CPU and 4 GB RAM. The CPU is at 95% and the RAM is almost full. Response time is 700 ms (example numbers).",
        bn: "ভর্তি ক্যাম্পেইনের সময় LMS সার্ভার 2 CPU ও 4 GB RAM-এর একটা VPS-এ চলে। CPU 95%, RAM প্রায় ভর্তি। উত্তরের সময় 700 ms (উদাহরণের সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "VPS: 2 CPU, 4 GB RAM", bn: "ভিপিএস: 2 CPU, 4 GB RAM" } }, { kind: "add", text: { en: "CPU 95%, RAM almost full", bn: "CPU 95%, RAM প্রায় ভর্তি" } }],
    },
    {
      title: { en: "Resize needs a restart", bn: "রিসাইজে রিস্টার্ট লাগে" },
      body: {
        en: "A resize can need a restart. The system is unavailable for a short time. So the team must do it outside the busy hours. The 5 minutes here are an example number.",
        bn: "রিসাইজের জন্য রিস্টার্ট লাগতে পারে। কিছুক্ষণ সিস্টেম পাওয়া যায় না। তাই টিমকে এটা ব্যস্ত সময়ের বাইরে করতে হয়। এখানে 5 মিনিট একটা উদাহরণের সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Downtime: 5 min (example)", bn: "ডাউনটাইম: 5 মিনিট (উদাহরণ)" } }, { kind: "change", text: { en: "Users cannot reach the server", bn: "ব্যবহারকারী সার্ভারে যেতে পারে না" } }],
    },
    {
      title: { en: "Bigger VPS", bn: "বড় VPS" },
      body: {
        en: "The team upgrades the VPS to 8 CPU and 16 GB RAM. That is 4x the capacity. The code does not change. The same load now fills only 24% of the CPU. Use the size buttons to try other sizes.",
        bn: "টিম VPS-কে 8 CPU ও 16 GB RAM-এ আপগ্রেড করে। সক্ষমতা 4x। কোড বদলায় না। একই লোড এখন CPU-র মাত্র 24% নেয়। সাইজ বাটন দিয়ে অন্য সাইজ দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "VPS: 8 CPU, 16 GB RAM", bn: "ভিপিএস: 8 CPU, 16 GB RAM" } }, { kind: "change", text: { en: "CPU drops from 95% to 24%", bn: "CPU 95% থেকে 24%-এ নামে" } }],
    },
    {
      title: { en: "Response time improves", bn: "উত্তরের সময় কমে" },
      body: {
        en: "The response time improves. In this example it goes from 700 ms to 250 ms, because the app work is now shared by more CPUs. Nothing else in the system had to change.",
        bn: "উত্তরের সময় কমে। এই উদাহরণে 700 ms থেকে 250 ms হয়, কারণ অ্যাপের কাজ এখন বেশি CPU-তে ভাগ হয়। সিস্টেমের আর কিছু বদলাতে হয়নি।",
      },
      changed: [{ kind: "add", text: { en: "Response: 700 ms to 250 ms", bn: "উত্তর: 700 ms থেকে 250 ms" } }],
    },
    {
      title: { en: "Still one machine", bn: "তবুও একটাই মেশিন" },
      body: {
        en: "The server is bigger, but it is still one server. It is a single point of failure (SPOF). If it goes down, the full system goes down. A bigger server fails in the same ways as a small one.",
        bn: "সার্ভার বড় হয়েছে, কিন্তু সার্ভার এখনও একটাই। এটা single point of failure (SPOF)। এটা বন্ধ হলে পুরো সিস্টেম বন্ধ। বড় সার্ভারও ছোটটার মতোই ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "SPOF: one server", bn: "SPOF: একটাই সার্ভার" } }],
    },
    {
      title: { en: "Slow query is the cause", bn: "ধীর কোয়েরিই কারণ" },
      body: {
        en: "Maybe the real cause is one slow database query. Then the bigger server only hides it. Here the database takes 400 ms, whatever the size (example). Use the query switch to compare.",
        bn: "হয়তো আসল কারণ একটা ধীর ডাটাবেস কোয়েরি। তখন বড় সার্ভার শুধু সেটা আড়াল করে। এখানে সাইজ যা-ই হোক, ডাটাবেসে 400 ms লাগে (উদাহরণ)। কোয়েরি সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Slow query: database 400 ms", bn: "ধীর কোয়েরি: ডাটাবেস 400 ms" } }, { kind: "change", text: { en: "More CPU does not help the database", bn: "বেশি CPU ডাটাবেসকে সাহায্য করে না" } }],
    },
    {
      title: { en: "Ceiling reached", bn: "সীমায় পৌঁছানো" },
      body: {
        en: "Every resource has an upper scale limit. Here the top size is 16 CPU and 64 GB RAM. The CPU is at 12%, but the response is still 475 ms with the slow query. No bigger size exists.",
        bn: "প্রতিটা রিসোর্সের একটা সর্বোচ্চ সীমা আছে। এখানে সবচেয়ে বড় সাইজ 16 CPU ও 64 GB RAM। CPU 12%, কিন্তু ধীর কোয়েরির কারণে উত্তর এখনও 475 ms। কেনার মতো আর বড় সাইজ নেই।",
      },
      changed: [{ kind: "add", text: { en: "Top size: 16 CPU, 64 GB", bn: "সবচেয়ে বড় সাইজ: 16 CPU, 64 GB" } }, { kind: "change", text: { en: "No bigger size to buy", bn: "আর বড় সাইজ নেই" } }],
    },
    {
      title: { en: "Server dies, all down", bn: "সার্ভার মরে, সব বন্ধ" },
      body: {
        en: "The one server crashes. The whole system is unavailable. Vertical scaling gave more power, not high availability. Horizontal scaling spreads the work across more servers.",
        bn: "একমাত্র সার্ভারটা ক্র্যাশ করে। পুরো সিস্টেম বন্ধ। Vertical scaling বেশি শক্তি দিয়েছে, high availability দেয়নি। Horizontal scaling কাজ আরও সার্ভারে ছড়িয়ে দেয়।",
      },
      changed: [{ kind: "change", text: { en: "Server down: everything down", bn: "সার্ভার বন্ধ: সবকিছু বন্ধ" } }],
    },
  ],
  learn: [
    { text: { en: "What vertical scaling changes: more CPU and RAM", bn: "vertical scaling কী বদলায়: বেশি CPU ও RAM" }, step: 2 },
    { text: { en: "Why a resize can mean downtime", bn: "রিসাইজে কেন ডাউনটাইম হতে পারে" }, step: 1 },
    { text: { en: "Why a slow query is not fixed by more CPU", bn: "বেশি CPU দিয়ে কেন ধীর কোয়েরি ঠিক হয় না" }, step: 5 },
    { text: { en: "The ceiling and the single point of failure", bn: "সীমা এবং single point of failure" }, step: 7 },
  ],
  recap: {
    en: "A bigger server gives more capacity with no code change. But a resize can need a restart, there is a top size, and it is still one machine. A slow query is not fixed by more CPU. Times are example numbers.",
    bn: "বড় সার্ভার কোড না বদলেই বেশি সক্ষমতা দেয়। কিন্তু রিসাইজে রিস্টার্ট লাগতে পারে, সবচেয়ে বড় সাইজের সীমা আছে, আর মেশিন তবুও একটাই। ধীর কোয়েরি বেশি CPU-তে ঠিক হয় না। সময়গুলো উদাহরণের সংখ্যা।",
  },
};
