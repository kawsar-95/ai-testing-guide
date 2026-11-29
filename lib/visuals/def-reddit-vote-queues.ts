import type { VisualDef } from "./defs.ts";

/** The text of the Reddit vote-queue visual. The processor counts and the lag times are example numbers. */
export const DEF: VisualDef = {
  id: "reddit-vote-queues",
  title: { en: "Vote queues and locks", bn: "ভোট কিউ আর লক" },
  promise: {
    en: "Split a clogged vote queue into 10 and watch the lock fights drop, until one hot list is slow again.",
    bn: "জমে যাওয়া ভোট কিউকে 10 ভাগ করুন আর দেখুন লকের লড়াই কমে, যতক্ষণ না একটা হট লিস্ট আবার ধীর হয়।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Votes enter one queue", bn: "ভোট ঢোকে এক কিউতে" },
      body: {
        en: "Every vote becomes a job in one queue. Processors take the jobs and update the ranked lists. These are example numbers: 20 processors, about 12 minutes of lag for each one that waits on the same lock.",
        bn: "প্রতিটা ভোট একটা job হয়ে এক কিউতে ঢোকে। প্রসেসর job নিয়ে র‍্যাংক করা লিস্ট আপডেট করে। এগুলো উদাহরণ সংখ্যা: 20টা প্রসেসর, একই লকের জন্য অপেক্ষা করা প্রতিটার জন্য প্রায় 12 মিনিট দেরি।",
      },
      changed: [{ kind: "add", text: { en: "One vote queue, 20 processors", bn: "এক ভোট কিউ, 20 প্রসেসর" } }],
    },
    {
      title: { en: "Updates need a lock", bn: "আপডেটে লক লাগে" },
      body: {
        en: "A vote reads the list, changes it and writes it back. Two processors on one list can overwrite each other, so the update is done under a lock. Only one processor holds it at a time.",
        bn: "একটা ভোট লিস্ট পড়ে, বদলায় আর আবার লেখে। এক লিস্টে দুই প্রসেসর একে অন্যকে মুছে দিতে পারে, তাই আপডেট হয় লকের অধীনে। একই সময়ে একটাই প্রসেসর লক ধরে।",
      },
      changed: [{ kind: "add", text: { en: "Lock on the ranked list", bn: "র‍্যাংক লিস্টে লক" } }, { kind: "change", text: { en: "All 20 processors fight", bn: "20টা প্রসেসরই লড়ে" } }],
    },
    {
      title: { en: "More processors: worse", bn: "আরও প্রসেসর: খারাপ" },
      body: {
        en: "In mid-2012 the vote queues backed up at peak hours. The team added more processors, and it got worse. Many votes on popular boards waited for the same lock. Example: 30 processors now.",
        bn: "2012-এর মাঝামাঝি peak hour-এ ভোট কিউ জমে যেত। টিম আরও প্রসেসর যোগ করল, আর অবস্থা আরও খারাপ হলো। জনপ্রিয় বোর্ডের অনেক ভোট একই লকের জন্য অপেক্ষা করছিল। উদাহরণ: এখন 30টা প্রসেসর।",
      },
      changed: [{ kind: "change", text: { en: "Processors 20 → 30", bn: "প্রসেসর 20 → 30" } }, { kind: "change", text: { en: "Score lag grows", bn: "স্কোর দেরি বাড়ে" } }],
    },
    {
      title: { en: "Split into queues", bn: "কিউ ভাগ করুন" },
      body: {
        en: "The fix: board ID mod 10 picks one of 10 queues. The total number of processors stays the same. Use the slider to try 1 to 10 queues.",
        bn: "সমাধান: বোর্ড ID mod 10 দিয়ে 10টা কিউর একটা বাছা হয়। মোট প্রসেসরের সংখ্যা একই থাকে। স্লাইডার (slider) দিয়ে 1 থেকে 10টা কিউ দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Queue = board ID mod N", bn: "কিউ = বোর্ড ID mod N" } }, { kind: "change", text: { en: "Same processors, split lanes", bn: "একই প্রসেসর, আলাদা লেন" } }],
    },
    {
      title: { en: "Fewer fight per lock", bn: "লকে লড়াই কমে" },
      body: {
        en: "Each lock now has only a few processors waiting. With 10 queues, 30 processors give 3 for each lock instead of 30. Example lag: 36 minutes instead of 6 hours.",
        bn: "এখন প্রতিটা লকে অল্প কয়েকটা প্রসেসর অপেক্ষা করে। 10টা কিউতে 30টা প্রসেসর মানে প্রতি লকে 30 নয়, 3টা। উদাহরণ দেরি: 6 ঘণ্টার বদলে 36 মিনিট।",
      },
      changed: [{ kind: "change", text: { en: "30 → 3 fight per lock", bn: "প্রতি লকে 30 → 3" } }, { kind: "change", text: { en: "Lag 6 h → 36 min", bn: "দেরি 6 h → 36 min" } }],
    },
    {
      title: { en: "Scores stay fresh", bn: "স্কোর থাকে নতুন" },
      body: {
        en: "Votes flow again and the front page scores catch up fast. The team did not add a single processor. It only changed how the work is split. Move the slider to see the lag follow.",
        bn: "ভোট আবার বইতে থাকে আর ফ্রন্ট পেজের স্কোর দ্রুত ধরে ফেলে। টিম একটাও প্রসেসর যোগ করেনি। শুধু কাজ ভাগ করার ধরন বদলেছে। স্লাইডার সরিয়ে দেরি বদলাতে দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "Front page scores are fresh", bn: "ফ্রন্ট পেজের স্কোর নতুন" } }],
    },
    {
      title: { en: "One hot list: slow tail", bn: "এক হট লিস্ট: ধীর লেজ" },
      body: {
        en: "By late 2012 a few votes were slow again, only in the slowest 1% (p99). A list of all links to one web domain crosses the board queues, so every processor fights for its lock.",
        bn: "2012-এর শেষে কিছু ভোট আবার ধীর হলো, শুধু সবচেয়ে ধীর 1%-এ (p99)। এক ওয়েব ডোমেইনের সব লিংকের লিস্ট বোর্ড কিউগুলো পেরিয়ে যায়, তাই সব প্রসেসর তার লকের জন্য লড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Domain list across all queues", bn: "সব কিউ জুড়ে ডোমেইন লিস্ট" } }, { kind: "change", text: { en: "p99 back to 6 h", bn: "p99 আবার 6 h" } }],
    },
    {
      title: { en: "Split each job", bn: "প্রতিটা job ভাঙুন" },
      body: {
        en: "The later fix splits each vote job into smaller messages. Each message goes on its own partition. The shared domain lock is gone, and the slowest 1% drops with the median.",
        bn: "পরের সমাধানে প্রতিটা ভোট job ছোট ছোট মেসেজে ভাগ হয়। প্রতিটা মেসেজ নিজের partition-এ যায়। ভাগ করা ডোমেইন লক আর থাকে না, আর সবচেয়ে ধীর 1% মিডিয়ানের সাথে কমে।",
      },
      changed: [{ kind: "change", text: { en: "Job split per partition", bn: "প্রতি partition-এ job ভাগ" } }, { kind: "change", text: { en: "p99 follows the median", bn: "p99 মিডিয়ানের সাথে কমে" } }],
    },
  ],
  learn: [
    { text: { en: "Why a vote update needs a lock", bn: "ভোট আপডেটে কেন লক লাগে" }, step: 1 },
    { text: { en: "Why more processors can make it worse", bn: "আরও প্রসেসর কেন খারাপ করতে পারে" }, step: 2 },
    { text: { en: "How board ID mod 10 splits the queue", bn: "বোর্ড ID mod 10 কীভাবে কিউ ভাগ করে" }, step: 3 },
    { text: { en: "Why one shared list keeps the p99 slow", bn: "একটা ভাগ করা লিস্ট কেন p99 ধীর রাখে" }, step: 6 },
  ],
  recap: {
    en: "Splitting one vote queue into 10 cut the fight for each lock without new processors. A list that crosses all queues kept the slowest 1% slow, so the later fix splits each job. The processor counts and lag times are examples.",
    bn: "এক ভোট কিউকে 10 ভাগ করায় নতুন প্রসেসর ছাড়াই প্রতিটা লকের লড়াই কমেছিল। সব কিউ পেরোনো একটা লিস্ট সবচেয়ে ধীর 1% ধীর রেখেছিল, তাই পরের সমাধানে প্রতিটা job ভাঙা হয়। প্রসেসরের সংখ্যা আর দেরির সময় উদাহরণ।",
  },
};
