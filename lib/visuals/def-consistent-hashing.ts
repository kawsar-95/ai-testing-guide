import type { VisualDef } from "./defs.ts";

/** The text of the consistent-hashing visual. */
export const DEF: VisualDef = {
  id: "consistent-hashing",
  title: { en: "Consistent hashing on a ring", bn: "রিংয়ে কনসিসটেন্ট হ্যাশিং" },
  promise: {
    en: "Add and remove a server, and count how many keys have to move.",
    bn: "একটা সার্ভার যোগ করুন বা সরান, আর গুনুন কয়টা কী-কে সরতে হয়।",
  },
  minutes: 2,
  learn: [
    { text: { en: "Hash keys onto a ring", bn: "কী-গুলোকে হ্যাশ করে রিংয়ে বসানো" }, step: 0 },
    { text: { en: "Find a key's server by walking clockwise", bn: "ঘড়ির কাঁটার দিকে হেঁটে কীয়ের সার্ভার খোঁজা" }, step: 2 },
    { text: { en: "Count how few keys move when a server joins", bn: "সার্ভার যোগ হলে কত কম কী সরে তা গোনা" }, step: 3 },
    { text: { en: "See why modulo moves most keys", bn: "মডুলো কেন বেশিরভাগ কী সরায় তা বোঝা" }, step: 4 },
    { text: { en: "Use virtual nodes to even out the load", bn: "ভার্চুয়াল নোডে লোড সমান করা" }, step: 6 },
  ],
  steps: [
    {
      title: { en: "Put keys on a ring", bn: "কী-গুলো রিংয়ে বসান" },
      body: {
        en: "A hash function turns each key, such as a user id, into a number. Picture the numbers around a circle. Every dot here is one key.",
        bn: "হ্যাশ ফাংশন প্রতিটি কী (যেমন ইউজার আইডি)-কে একটা সংখ্যায় বদলায়। সংখ্যাগুলো একটা বৃত্তের গায়ে বসানো আছে ভাবুন। এখানে প্রতিটি বিন্দু একটি কী।",
      },
      changed: [{ kind: "add", text: { en: "30 keys on the ring", bn: "রিংয়ে ৩০টি কী" } }],
    },
    {
      title: { en: "Place the servers", bn: "সার্ভারগুলো বসান" },
      body: {
        en: "Servers get a place on the same circle. Each server sits where its own name hashes to.",
        bn: "সার্ভারগুলোও একই বৃত্তে জায়গা পায়। প্রতিটি সার্ভার বসে ঠিক সেখানে, যেখানে তার নামের হ্যাশ পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Servers A, B and C", bn: "সার্ভার A, B ও C" } }],
    },
    {
      title: { en: "Walk clockwise", bn: "ঘড়ির কাঁটার দিকে হাঁটুন" },
      body: {
        en: "A key belongs to the first server it meets going clockwise. Each color shows which server holds the key.",
        bn: "একটি কী ঘড়ির কাঁটার দিকে এগিয়ে যে সার্ভারকে প্রথম পায়, সেটাই তার মালিক। প্রতিটি রং দেখায় কোন সার্ভার কোন কী রাখে।",
      },
      changed: [{ kind: "change", text: { en: "Keys take their server color", bn: "কী সার্ভারের রং নেয়" } }],
    },
    {
      title: { en: "Add a server", bn: "একটা সার্ভার যোগ করুন" },
      body: {
        en: "Server D joins. It takes only the keys between its left neighbor and itself. Every other key stays where it was.",
        bn: "সার্ভার D যোগ হলো। সে শুধু তার বাঁ পাশের প্রতিবেশী আর নিজের মাঝের কী-গুলো নেয়। বাকি সব কী নিজের জায়গায় থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Server D joins the ring", bn: "সার্ভার D রিংয়ে যোগ হলো" } }, { kind: "change", text: { en: "Only a few keys move", bn: "অল্প কয়েকটি কী সরে" } }],
    },
    {
      title: { en: "Compare with modulo", bn: "মডুলোর সাথে তুলনা করুন" },
      body: {
        en: "With the plain rule hash mod N, going from 3 to 4 servers sends most keys to a new server. Switch the rule and watch the numbers.",
        bn: "সাধারণ নিয়ম 'হ্যাশ মডুলো N'-এ সার্ভার ৩ থেকে ৪ হলে বেশিরভাগ কী নতুন সার্ভারে চলে যায়। নিয়ম বদলে সংখ্যাগুলো দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "A switch: ring or modulo", bn: "সুইচ: রিং বা মডুলো" } }, { kind: "change", text: { en: "Modulo moves most keys", bn: "মডুলো বেশিরভাগ কী সরায়" } }],
    },
    {
      title: { en: "Remove a server", bn: "একটা সার্ভার সরান" },
      body: {
        en: "If B leaves, only the keys of B move. Each goes to the next server clockwise.",
        bn: "B চলে গেলে শুধু B-র কী-গুলো সরে যায়। প্রতিটি যায় ঘড়ির কাঁটার দিকের পরের সার্ভারে।",
      },
      changed: [{ kind: "change", text: { en: "Server B is removed", bn: "সার্ভার B সরানো হলো" } }, { kind: "change", text: { en: "Its keys go clockwise", bn: "তার কী ঘড়ির দিকে যায়" } }],
    },
    {
      title: { en: "Add virtual nodes", bn: "ভার্চুয়াল নোড যোগ করুন" },
      body: {
        en: "Each server takes several spots on the ring, called virtual nodes. More spots spread the keys more evenly between servers.",
        bn: "প্রতিটি সার্ভার রিংয়ে কয়েকটি জায়গা নেয়, যাকে ভার্চুয়াল নোড (virtual node) বলে। বেশি জায়গা থাকলে সার্ভারগুলোর মধ্যে কী আরও সমানভাবে ভাগ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Three spots for each server", bn: "প্রতি সার্ভারে তিনটি জায়গা" } }, { kind: "change", text: { en: "Keys spread more evenly", bn: "কী আরও সমানভাবে ভাগ" } }],
    },
  ],
  recap: {
    en: "The same 30 sample keys were used in every step. The numbers come from that sample, not from a real system.",
    bn: "প্রতিটি ধাপে একই ৩০টি নমুনা কী ব্যবহার হয়েছে। সংখ্যাগুলো এই নমুনা থেকে এসেছে, কোনো আসল সিস্টেম থেকে নয়।",
  },
};
