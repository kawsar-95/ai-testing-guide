import type { VisualDef } from "./defs.ts";

/** The text of the GitOps reconcile loop visual. The three resources are example numbers. */
export const DEF: VisualDef = {
  id: "gitops-reconcile-loop",
  title: { en: "Git is the truth, the cluster follows", bn: "Git-ই সত্য, ক্লাস্টার তাকে অনুসরণ করে" },
  promise: {
    en: "Push a change to Git, then edit the cluster by hand, and watch Argo CD react to each setting.",
    bn: "Git-এ একটা পরিবর্তন push করুন, তারপর হাতে ক্লাস্টার বদলান, আর দেখুন প্রতিটা সেটিংয়ে Argo CD কী করে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Git is the truth", bn: "Git-ই সত্য" },
      body: {
        en: "Git holds the desired state. The cluster runs the live state. Argo CD compares them, and here they match: Synced. The three resources are example numbers.",
        bn: "Git-এ থাকে desired state। ক্লাস্টারে চলে live state। Argo CD দুটো তুলনা করে, আর এখানে দুটো মেলে: Synced। তিনটা resource নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Git, Argo CD, cluster", bn: "Git, Argo CD, ক্লাস্টার" } }, { kind: "add", text: { en: "Status: Synced", bn: "অবস্থা: Synced" } }],
    },
    {
      title: { en: "CI pushes a commit", bn: "CI একটা commit পাঠায়" },
      body: {
        en: "The pipeline commits and pushes the changed manifest to the Git repository that Argo CD tracks. It does not touch the cluster. Argo CD sees that live differs from Git: OutOfSync.",
        bn: "পাইপলাইন বদলানো manifest সেই Git repository-তে commit ও push করে, যেটা Argo CD track করে। সে ক্লাস্টার ছোঁয় না। Argo CD দেখে live আর Git আলাদা: OutOfSync।",
      },
      changed: [{ kind: "change", text: { en: "Deployment is v2 in Git", bn: "Git-এ Deployment এখন v2" } }, { kind: "change", text: { en: "Status: OutOfSync", bn: "অবস্থা: OutOfSync" } }],
    },
    {
      title: { en: "Automated sync", bn: "অটোমেটেড সিঙ্ক" },
      body: {
        en: "With automated sync on, Argo CD syncs when it finds a difference. Off is the default: the application stays OutOfSync until someone syncs it. Use the buttons to try both.",
        bn: "অটোমেটেড সিঙ্ক চালু থাকলে পার্থক্য পেলে Argo CD sync করে। ডিফল্টে এটা বন্ধ: কেউ sync না করা পর্যন্ত application OutOfSync থাকে। বোতাম দিয়ে দুটোই দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Sync only if automated sync is on", bn: "সিঙ্ক চালু থাকলেই sync হয়" } }, { kind: "change", text: { en: "Cluster Deployment: v2", bn: "ক্লাস্টারে Deployment: v2" } }],
    },
    {
      title: { en: "Delete it in Git", bn: "Git-এ মুছে দিন" },
      body: {
        en: "A commit removes the Service manifest from Git. The cluster still runs the Service. Argo CD sees a resource that is in the cluster but no longer defined in Git.",
        bn: "একটা commit Git থেকে Service manifest সরিয়ে দেয়। ক্লাস্টারে Service তখনও চলে। Argo CD দেখে একটা resource ক্লাস্টারে আছে, কিন্তু Git-এ আর নেই।",
      },
      changed: [{ kind: "change", text: { en: "Service gone from Git", bn: "Git থেকে Service নেই" } }],
    },
    {
      title: { en: "Prune, or keep", bn: "Prune, নয়তো রাখা" },
      body: {
        en: "Prune deletes resources that are no longer defined in Git. It is off by default: as a safety mechanism, automated sync does not delete the Service. Turn prune on to see it go.",
        bn: "Prune Git-এ আর নেই এমন resource মুছে দেয়। ডিফল্টে বন্ধ: নিরাপত্তার জন্য অটোমেটেড সিঙ্ক Service মোছে না। প্রুন চালু করে দেখুন সেটা চলে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Pruned only if prune is on", bn: "প্রুন চালু থাকলেই মোছা হয়" } }],
    },
    {
      title: { en: "Someone edits by hand", bn: "কেউ হাতে বদলায়" },
      body: {
        en: "Someone changes the ConfigMap in the live cluster. Argo CD shows the drift: the live state deviates from Git, so the status is OutOfSync. Git still holds the right state.",
        bn: "কেউ লাইভ ক্লাস্টারে ConfigMap বদলায়। Argo CD এই drift দেখায়: live state Git থেকে সরে গেছে, তাই অবস্থা OutOfSync। সঠিক state Git-এই আছে।",
      },
      changed: [{ kind: "add", text: { en: "ConfigMap edited in the cluster", bn: "ক্লাস্টারে ConfigMap বদলানো" } }, { kind: "change", text: { en: "Status: OutOfSync", bn: "অবস্থা: OutOfSync" } }],
    },
    {
      title: { en: "Self-heal: Git wins", bn: "সেলফ-হিল: Git জেতে" },
      body: {
        en: "With self-heal on, a change to the live cluster starts an automated sync, and Git wins. Without it, the hand edit does not start a sync and stays OutOfSync.",
        bn: "সেলফ-হিল চালু থাকলে লাইভ ক্লাস্টারের পরিবর্তন অটোমেটেড সিঙ্ক শুরু করে, আর Git জেতে। না থাকলে হাতে করা বদল sync চালায় না, OutOfSync থেকে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Self-heal reverts the ConfigMap", bn: "সেলফ-হিল ConfigMap ফেরায়" } }, { kind: "change", text: { en: "Status: Synced, if all on", bn: "সব চালু থাকলে: Synced" } }],
    },
  ],
  learn: [
    { text: { en: "Git is the source of truth", bn: "Git-ই সত্যের উৎস" }, step: 0 },
    { text: { en: "What OutOfSync means", bn: "OutOfSync মানে কী" }, step: 1 },
    { text: { en: "What automated sync does", bn: "অটোমেটেড সিঙ্ক কী করে" }, step: 2 },
    { text: { en: "Why deleted manifests stay", bn: "মোছা manifest কেন থেকে যায়" }, step: 4 },
    { text: { en: "What self-heal does", bn: "সেলফ-হিল কী করে" }, step: 6 },
  ],
  recap: {
    en: "Git is the desired state and the cluster is the live state. With all three settings off, differences stay OutOfSync. With automated sync, self-heal and prune on, the cluster follows Git. The three resources are example numbers.",
    bn: "Git হলো desired state, ক্লাস্টার হলো live state। তিনটা সেটিং বন্ধ থাকলে পার্থক্য OutOfSync থেকে যায়। অটোমেটেড সিঙ্ক, সেলফ-হিল ও প্রুন চালু থাকলে ক্লাস্টার Git-কে অনুসরণ করে। তিনটা resource নমুনা সংখ্যা।",
  },
};
