import type { VisualDef } from "./defs.ts";

/** The text of the "Two clicks, one last room" visual. */
export const DEF: VisualDef = {
  id: "airbnb-last-room",
  title: { en: "Two clicks, one last room", bn: "দুই ক্লিক, শেষ একটা রুম" },
  promise: {
    en: "Two users book the last room at once. See a double sale, then switch on one transaction and see the second click fail.",
    bn: "দুজন ব্যবহারকারী একসাথে শেষ রুমটা বুক করেন। প্রথমে দ্বিগুণ বিক্রি দেখুন, তারপর একটা ট্রানজ্যাকশন চালু করুন আর দেখুন দ্বিতীয় ক্লিক ব্যর্থ হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Both see one room", bn: "দুজনই একটা রুম দেখে" },
      body: {
        en: "Two users look at the same listing. One room is left, so the count in PostgreSQL is 1. Both of them see it. The numbers here are example numbers.",
        bn: "দুজন ব্যবহারকারী একই লিস্টিং দেখেন। একটা রুম বাকি, তাই PostgreSQL-এ count হলো 1। দুজনই তা দেখেন। এখানকার সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Rooms left = 1", bn: "বাকি রুম = 1" } }],
    },
    {
      title: { en: "Both click Book", bn: "দুজনই Book চাপেন" },
      body: {
        en: "Both users click Book at the same moment. Two requests reach the reservation service together.",
        bn: "দুজনই একই মুহূর্তে Book চাপেন। দুটো অনুরোধ একসাথে reservation সার্ভিসে পৌঁছায়।",
      },
      changed: [{ kind: "add", text: { en: "Two requests at once", bn: "একসাথে দুটো অনুরোধ" } }],
    },
    {
      title: { en: "Both read count = 1", bn: "দুজনই পড়ে count = 1" },
      body: {
        en: "With no transaction, each request first reads the count. Both read 1, so both think the room is free. Use the switch to see the other case.",
        bn: "ট্রানজ্যাকশন ছাড়া প্রতিটা অনুরোধ আগে count পড়ে। দুজনই 1 পড়ে, তাই দুজনই ভাবে রুমটা খালি। সুইচ দিয়ে অন্য ক্ষেত্রটা দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Both read count = 1", bn: "দুজনই পড়ে count = 1" } }],
    },
    {
      title: { en: "Both write: double sale", bn: "দুজনই লেখে: দ্বিগুণ বিক্রি" },
      body: {
        en: "Each request then lowers the count by 1. The check and the update are separate, so both succeed. Rooms left becomes -1 and two users hold one room.",
        bn: "এরপর প্রতিটা অনুরোধ count থেকে 1 কমায়। যাচাই আর আপডেট আলাদা, তাই দুটোই সফল হয়। বাকি রুম হয় -1 আর দুজন একটা রুমের মালিক।",
      },
      changed: [{ kind: "change", text: { en: "Rooms left = -1", bn: "বাকি রুম = -1" } }, { kind: "change", text: { en: "Bookings made = 2", bn: "বুকিং হয়েছে = 2" } }],
    },
    {
      title: { en: "Add one transaction", bn: "একটা ট্রানজ্যাকশন যোগ করুন" },
      body: {
        en: "The article keeps bookings and free-room counts in one database. So one ACID transaction can check and update together: all steps happen, or none.",
        bn: "article বুকিং আর খালি রুমের count একই ডেটাবেসে রাখে। তাই একটা ACID ট্রানজ্যাকশন যাচাই ও আপডেট একসাথে করতে পারে: সব ধাপ হয়, নয়তো কোনোটিই না।",
      },
      changed: [{ kind: "add", text: { en: "One PostgreSQL transaction", bn: "একটা PostgreSQL ট্রানজ্যাকশন" } }, { kind: "change", text: { en: "Check + update as one unit", bn: "যাচাই + আপডেট একটা একক" } }],
    },
    {
      title: { en: "Row locked for A", bn: "A-র জন্য সারি লক" },
      body: {
        en: "One way to picture it: the request that gets in first holds the room row, so the other must wait. The page does not give the exact locking method.",
        bn: "একভাবে ভাবা যায়: যে অনুরোধ আগে ঢোকে সে রুমের সারি ধরে রাখে, তাই অন্যটাকে অপেক্ষা করতে হয়। page সঠিক locking পদ্ধতি দেয় না।",
      },
      changed: [{ kind: "add", text: { en: "A holds the row", bn: "A সারি ধরে রাখে" } }, { kind: "add", text: { en: "B waits", bn: "B অপেক্ষা করে" } }],
    },
    {
      title: { en: "B waits, then fails", bn: "B অপেক্ষা করে, তারপর ব্যর্থ" },
      body: {
        en: "A commits and the count is 0. Now B reads 0 and gets sold out. The count stays 0 and only one booking exists. This is strong consistency.",
        bn: "A কমিট করে আর count হয় 0। এবার B পড়ে 0 আর পায় বিক্রি শেষ। count 0 থাকে আর বুকিং থাকে মাত্র একটা। এটাই strong consistency।",
      },
      changed: [{ kind: "change", text: { en: "Rooms left = 0", bn: "বাকি রুম = 0" } }, { kind: "add", text: { en: "B: sold out", bn: "B: বিক্রি শেষ" } }],
    },
    {
      title: { en: "Overbooking allowance", bn: "ওভারবুকিংয়ের অনুমতি" },
      body: {
        en: "Hotels often allow 5 to 10% overbooking. The article lists this as a question to settle before design. Example numbers: 100 rooms with 10% sell up to 110.",
        bn: "হোটেলগুলো প্রায়ই 5 থেকে 10% ওভারবুকিং অনুমতি দেয়। article এটাকে ডিজাইনের আগে মীমাংসার প্রশ্ন বলে। উদাহরণ: 100 রুমে 10% হলে 110 পর্যন্ত বিক্রি।",
      },
      changed: [{ kind: "add", text: { en: "Sell limit 110 (example)", bn: "বিক্রির সীমা 110 (উদাহরণ)" } }],
    },
  ],
  learn: [
    { text: { en: "Why two clicks can sell one room twice", bn: "দুই ক্লিকে কেন একটা রুম দুবার বিক্রি হয়" }, step: 3 },
    { text: { en: "What one ACID transaction does", bn: "একটা ACID ট্রানজ্যাকশন কী করে" }, step: 4 },
    { text: { en: "Why the second click gets sold out", bn: "দ্বিতীয় ক্লিক কেন বিক্রি শেষ পায়" }, step: 6 },
    { text: { en: "Why overbooking is a business choice", bn: "ওভারবুকিং কেন ব্যবসার সিদ্ধান্ত" }, step: 7 },
  ],
  recap: {
    en: "Without a transaction the last room sold twice and the count fell to -1. With one transaction the second click fails and the count stays 0. The room numbers are examples.",
    bn: "ট্রানজ্যাকশন ছাড়া শেষ রুমটা দুবার বিক্রি হলো আর count নামল -1-এ। একটা ট্রানজ্যাকশনে দ্বিতীয় ক্লিক ব্যর্থ হয় আর count 0 থাকে। রুমের সংখ্যাগুলো উদাহরণ।",
  },
};
