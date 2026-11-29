import type { VisualDef } from "./defs.ts";

/** The text of the "Ceph monitors need a majority" visual. */
export const DEF: VisualDef = {
  id: "cncf-runtime-data",
  title: { en: "Ceph monitors need a majority", bn: "Ceph মনিটরের সংখ্যাগরিষ্ঠতা লাগে" },
  promise: {
    en: "Pick the mon count in a CephCluster, stop monitors one by one, and see when the quorum is lost.",
    bn: "CephCluster-এ mon-এর সংখ্যা বাছুন, মনিটর একটা একটা করে বন্ধ করুন, আর দেখুন কখন কোরাম হারায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "CephCluster sets a count", bn: "CephCluster সংখ্যা ঠিক করে" },
      body: {
        en: "The CephCluster field count sets how many monitors (mons) to start. It must be between 1 and 9. The most common value is 3. Use the slider to pick one.",
        bn: "CephCluster-এর count ফিল্ড ঠিক করে কতগুলো মনিটর (mon) চালু হবে। সংখ্যা 1 থেকে 9-এর মধ্যে হতে হবে। সবচেয়ে প্রচলিত মান 3। স্লাইডার দিয়ে বাছুন।",
      },
      changed: [{ kind: "add", text: { en: "The count field, 1 to 9", bn: "count ফিল্ড, 1 থেকে 9" } }],
    },
    {
      title: { en: "Operator starts the mons", bn: "অপারেটর mon চালু করে" },
      body: {
        en: "The Rook operator deploys and configures Ceph on Kubernetes. Here it starts the mons that the count asks for. The tutorial did not run the operator, so this is a model.",
        bn: "Rook অপারেটর Kubernetes-এ Ceph deploy ও সাজায়। এখানে সে count যত চায় তত mon চালু করে। টিউটোরিয়াল অপারেটর চালায়নি, তাই এটা একটা মডেল।",
      },
      changed: [{ kind: "add", text: { en: "Rook operator", bn: "Rook অপারেটর" } }, { kind: "add", text: { en: "All mons up", bn: "সব mon চালু" } }],
    },
    {
      title: { en: "The mons form a quorum", bn: "mon মিলে কোরাম গড়ে" },
      body: {
        en: "To maintain quorum, a majority of the mons must be up. With every mon up, the majority is there and the quorum holds.",
        bn: "কোরাম ধরে রাখতে mon-এর সংখ্যাগরিষ্ঠকে চালু থাকতে হবে। সব mon চালু থাকলে সংখ্যাগরিষ্ঠ আছে, কোরাম টিকে থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Quorum: yes", bn: "কোরাম: হ্যাঁ" } }],
    },
    {
      title: { en: "Majority: more than half", bn: "সংখ্যাগরিষ্ঠ: অর্ধেকের বেশি" },
      body: {
        en: "A majority is more than half of the count: floor(count / 2) + 1. The mons that may be down are count minus majority. Of 3 mons, 2 must be up and 1 may fail.",
        bn: "সংখ্যাগরিষ্ঠ মানে count-এর অর্ধেকের বেশি: floor(count / 2) + 1। বন্ধ থাকতে পারে count বিয়োগ সংখ্যাগরিষ্ঠ। 3টি mon-এ 2টি চালু থাকতে হবে, 1টি ব্যর্থ হতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Majority bracket", bn: "সংখ্যাগরিষ্ঠের বন্ধনী" } }, { kind: "add", text: { en: "Chip: May fail", bn: "চিপ: ব্যর্থ হতে পারে" } }],
    },
    {
      title: { en: "Stop one mon", bn: "একটা mon বন্ধ করুন" },
      body: {
        en: "Stop one mon (example order: from the right). With the default 3, two stay up and 2 is the majority, so the quorum holds. Try other counts with the slider.",
        bn: "একটা mon বন্ধ করুন (উদাহরণ ক্রম: ডান দিক থেকে)। ডিফল্ট 3-এ দুটো চালু থাকে আর 2 সংখ্যাগরিষ্ঠ, তাই কোরাম টিকে থাকে। স্লাইডারে অন্য সংখ্যা দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "One mon stopped", bn: "একটা mon বন্ধ" } }],
    },
    {
      title: { en: "Stop a second mon", bn: "দ্বিতীয় mon বন্ধ করুন" },
      body: {
        en: "Stop a second mon. With 3 mons only one is up, below the majority of 2. Without a majority there is no quorum. With 5 mons the quorum would still hold.",
        bn: "দ্বিতীয় mon বন্ধ করুন। 3টি mon-এ একটাই চালু, সংখ্যাগরিষ্ঠ 2-এর নিচে। সংখ্যাগরিষ্ঠ না থাকলে কোরাম নেই। 5টি mon হলে কোরাম টিকে থাকত।",
      },
      changed: [{ kind: "change", text: { en: "Quorum lost with 3 mons", bn: "3টি mon-এ কোরাম হারাল" } }],
    },
    {
      title: { en: "Break it: even count", bn: "ভাঙুন: জোড় সংখ্যা" },
      body: {
        en: "Try 4 mons. The majority is 3, so only 1 may fail: the same as with 3 mons. The page says to give an odd number. An even count adds a mon and no safety. Example numbers.",
        bn: "4টি mon চেষ্টা করুন। সংখ্যাগরিষ্ঠ 3, তাই মাত্র 1টি ব্যর্থ হতে পারে: 3টি mon-এর সমান। পেজ বলে বিজোড় সংখ্যা দিতে। জোড় সংখ্যায় একটা mon বাড়ে, নিরাপত্তা বাড়ে না। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "3 vs 4 mons: both 1", bn: "3 বনাম 4 mon: দুটোই 1" } }],
    },
  ],
  learn: [
    { text: { en: "The count field: 1 to 9, most often 3", bn: "count ফিল্ড: 1 থেকে 9, প্রায়ই 3" }, step: 0 },
    { text: { en: "A majority is more than half", bn: "সংখ্যাগরিষ্ঠ মানে অর্ধেকের বেশি" }, step: 3 },
    { text: { en: "How many mons may fail", bn: "কতগুলো mon ব্যর্থ হতে পারে" }, step: 3 },
    { text: { en: "Why the quorum is lost", bn: "কোরাম কেন হারায়" }, step: 5 },
    { text: { en: "Why an odd count is better", bn: "বিজোড় সংখ্যা কেন ভালো" }, step: 6 },
  ],
  recap: {
    en: "A quorum needs a majority of the mons up: floor(count / 2) + 1. Three mons tolerate one failure and four tolerate one too, so give an odd count. This is a model: the tutorial did not run Ceph.",
    bn: "কোরামের জন্য mon-এর সংখ্যাগরিষ্ঠ চালু থাকতে হয়: floor(count / 2) + 1। তিনটি mon একটা ব্যর্থতা সইতে পারে, চারটিও একটাই, তাই বিজোড় সংখ্যা দিন। এটা একটা মডেল: টিউটোরিয়াল Ceph চালায়নি।",
  },
};
