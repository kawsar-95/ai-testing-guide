import type { VisualDef } from "./defs.ts";

/** The text of the Event Sourcing visual. The numbers (1070 events, N) are example numbers. */
export const DEF: VisualDef = {
  id: "event-sourcing",
  title: { en: "Replay events to rebuild state", bn: "ইভেন্ট রিপ্লে করে স্টেট আবার তৈরি" },
  promise: {
    en: "Rebuild an order from its events and cut replay time with snapshots.",
    bn: "ইভেন্ট থেকে স্টেট আবার তৈরি করুন আর স্ন্যাপশট দিয়ে রিপ্লের সময় কমান।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "CRUD overwrites", bn: "CRUD ওপরে লিখে দেয়" },
      body: {
        en: "Most applications keep only the latest state. They read a row, change it and write the new values back. The old value is gone, unless you add a separate audit log.",
        bn: "বেশিরভাগ অ্যাপ্লিকেশন শুধু সর্বশেষ স্টেট রাখে। তারা একটা রো পড়ে, বদলায় এবং নতুন মান আবার লেখে। আলাদা অডিট লগ না থাকলে পুরোনো মান হারিয়ে যায়।",
      },
      changed: [{ kind: "add", text: { en: "One row, latest value only", bn: "একটা রো, শুধু সর্বশেষ মান" } }],
    },
    {
      title: { en: "Append an event", bn: "একটা ইভেন্ট যোগ করুন" },
      body: {
        en: "Event sourcing keeps every action in order, in a store that only accepts new records. Each event is one logical change, such as SeatsReserved. Events are immutable. Here the stream has 3 events (example numbers).",
        bn: "ইভেন্ট সোর্সিং প্রতিটি অ্যাকশন ক্রমানুযায়ী এমন স্টোরে রাখে, যা শুধু নতুন রেকর্ড নেয়। প্রতিটি ইভেন্ট একটা যৌক্তিক পরিবর্তন, যেমন SeatsReserved। ইভেন্ট অপরিবর্তনীয়। এখানে স্ট্রিমে 3টা ইভেন্ট (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "Eventstream with 3 events", bn: "3টা ইভেন্টের ইভেন্টস্ট্রিম" } },
        { kind: "change", text: { en: "Events changed: 0", bn: "বদলানো ইভেন্ট: 0" } },
      ],
    },
    {
      title: { en: "Replay to rebuild", bn: "রিপ্লে করে আবার তৈরি" },
      body: {
        en: "A command handler first loads the eventstream and replays every event. The page calls this rehydration. Then it runs the business logic and raises new events. The laptop shows the state it built.",
        bn: "একটা কমান্ড হ্যান্ডলার প্রথমে ইভেন্টস্ট্রিম লোড করে আর প্রতিটি ইভেন্ট রিপ্লে করে। পাতায় একে রিহাইড্রেশন বলা হয়। তারপর সে বিজনেস লজিক চালায় এবং নতুন ইভেন্ট তৈরি করে। ল্যাপটপে তৈরি স্টেট দেখা যায়।",
      },
      changed: [
        { kind: "add", text: { en: "Command handler replays 3 events", bn: "কমান্ড হ্যান্ডলার 3টা ইভেন্ট রিপ্লে করে" } },
        { kind: "add", text: { en: "State rebuilt from the stream", bn: "স্ট্রিম থেকে স্টেট তৈরি" } },
      ],
    },
    {
      title: { en: "Undo with a new event", bn: "নতুন ইভেন্টে বাতিল" },
      body: {
        en: "You never update event data. To undo a change, add a compensating event: ReservationCanceled compensates for an earlier SeatsReserved. The old event stays in the stream, and replay gives the new state.",
        bn: "আপনি ইভেন্টের ডেটা কখনো আপডেট করেন না। কোনো পরিবর্তন বাতিল করতে একটা ক্ষতিপূরণমূলক (compensating) ইভেন্ট যোগ করুন: ReservationCanceled আগের SeatsReserved-কে ক্ষতিপূরণ দেয়। পুরোনো ইভেন্ট স্ট্রিমেই থাকে।",
      },
      changed: [
        { kind: "add", text: { en: "ReservationCanceled event", bn: "ReservationCanceled ইভেন্ট" } },
        { kind: "change", text: { en: "Old event stays", bn: "পুরোনো ইভেন্ট থেকে যায়" } },
      ],
    },
    {
      title: { en: "A long stream", bn: "একটা লম্বা স্ট্রিম" },
      body: {
        en: "A long stream makes replay slow. Here the stream holds 1070 events (example numbers), so the handler must replay all 1070 to know the state.",
        bn: "লম্বা স্ট্রিম রিপ্লে ধীর করে। এখানে স্ট্রিমে 1070টা ইভেন্ট (উদাহরণ সংখ্যা), তাই স্টেট জানতে হ্যান্ডলারকে 1070টাই রিপ্লে করতে হয়।",
      },
      changed: [{ kind: "change", text: { en: "Replay: all 1070 events", bn: "রিপ্লে: সব 1070 ইভেন্ট" } }],
    },
    {
      title: { en: "Save a snapshot", bn: "স্ন্যাপশট সংরক্ষণ" },
      body: {
        en: "A snapshot is a saved copy of the entity state at one point in the stream, for example after every N events. Move the slider to change N. The stream stays the source of truth.",
        bn: "স্ন্যাপশট হলো স্ট্রিমের একটা বিন্দুতে এন্টিটির স্টেটের সংরক্ষিত কপি, যেমন প্রতি N ইভেন্ট পরপর। স্লাইডার (slider) সরিয়ে N বদলান। স্ট্রিমই সত্যের উৎস থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Snapshot flags on the stream", bn: "স্ট্রিমে স্ন্যাপশটের পতাকা" } }],
    },
    {
      title: { en: "Replay from snapshot", bn: "স্ন্যাপশট থেকে রিপ্লে" },
      body: {
        en: "The application loads the newest snapshot and replays only the later events. You choose N by balancing storage cost against time saved. Try N = 10, then N = 200.",
        bn: "অ্যাপ্লিকেশন সর্বশেষ স্ন্যাপশট লোড করে এবং শুধু পরের ইভেন্টগুলো রিপ্লে করে। স্টোরেজ খরচ আর বাঁচানো সময়ের ভারসাম্য রেখে N ঠিক করুন। N = 10, তারপর N = 200 চেষ্টা করুন।",
      },
      changed: [
        { kind: "change", text: { en: "Replay only the later events", bn: "শুধু পরের ইভেন্ট রিপ্লে" } },
        { kind: "add", text: { en: "Events skipped by the snapshot", bn: "স্ন্যাপশটের বাদ দেওয়া ইভেন্ট" } },
      ],
    },
    {
      title: { en: "Two handlers clash", bn: "দুই হ্যান্ডলারের সংঘর্ষ" },
      body: {
        en: "Two handlers load the same entity at once. The first append works. With optimistic concurrency the store rejects the second, because the stream changed after it was read. That handler reloads, checks again and retries.",
        bn: "দুটি হ্যান্ডলার একই সময়ে একই এন্টিটি লোড করে। প্রথম অ্যাপেন্ড সফল হয়। অপটিমিস্টিক কনকারেন্সিতে স্টোর দ্বিতীয়টা প্রত্যাখ্যান করে, কারণ পড়ার পরে স্ট্রিম বদলে গেছে। সেই হ্যান্ডলার আবার লোড করে, যাচাই করে এবং রিট্রাই করে।",
      },
      changed: [
        { kind: "add", text: { en: "Second handler, append rejected", bn: "দ্বিতীয় হ্যান্ডলার, অ্যাপেন্ড প্রত্যাখ্যাত" } },
        { kind: "change", text: { en: "Stream now has one more event", bn: "স্ট্রিমে এখন একটা বেশি ইভেন্ট" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why events are never changed", bn: "কেন ইভেন্ট কখনো বদলানো হয় না" }, step: 1 },
    { text: { en: "How replay rebuilds the state", bn: "রিপ্লে কীভাবে স্টেট আবার তৈরি করে" }, step: 2 },
    { text: { en: "How a compensating event undoes a change", bn: "ক্ষতিপূরণমূলক ইভেন্ট কীভাবে পরিবর্তন বাতিল করে" }, step: 3 },
    { text: { en: "How a snapshot cuts replay time", bn: "স্ন্যাপশট কীভাবে রিপ্লের সময় কমায়" }, step: 6 },
    { text: { en: "How a clashing append is rejected", bn: "সংঘর্ষের অ্যাপেন্ড কীভাবে প্রত্যাখ্যাত হয়" }, step: 7 },
  ],
  recap: {
    en: "The stream is the source of truth, and replay rebuilds the state. A snapshot lets replay start late. With 1070 events and a snapshot every 100 (example numbers), a handler replays 70 events, not 1070.",
    bn: "স্ট্রিমই সত্যের উৎস, আর রিপ্লে স্টেট আবার তৈরি করে। স্ন্যাপশট রিপ্লেকে দেরিতে শুরু করতে দেয়। 1070 ইভেন্ট আর প্রতি 100-এ একটা স্ন্যাপশট থাকলে (উদাহরণ সংখ্যা) হ্যান্ডলার 1070 নয়, 70টা ইভেন্ট রিপ্লে করে।",
  },
};
