import type { VisualDef } from "./defs.ts";

/** The text of the Git branch-and-merge visual. The commit names C1 to C5 and the counts are example numbers. */
export const DEF: VisualDef = {
  id: "git-basics-branch-merge",
  title: { en: "Branches, merges and a conflict", bn: "ব্রাঞ্চ, মার্জ আর একটা কনফ্লিক্ট" },
  promise: {
    en: "Watch a branch pointer move, a merge happen and a conflict stop it.",
    bn: "একটা ব্রাঞ্চ pointer সরতে দেখুন, মার্জ হতে দেখুন, আর কনফ্লিক্টে তা থেমে যেতে দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "A commit moves main", bn: "commit-এ main সরে" },
      body: {
        en: "Each commit moves the branch pointer forward by itself. Here main points at C2. HEAD points at main, the branch you are on. Example numbers: C1 and C2.",
        bn: "প্রতিটা commit branch pointer-কে নিজে নিজে সামনে সরায়। এখানে main পয়েন্ট করছে C2-কে। HEAD পয়েন্ট করছে main-কে, যে ব্রাঞ্চে আপনি আছেন। নমুনা সংখ্যা: C1 আর C2।",
      },
      changed: [{ kind: "add", text: { en: "main and HEAD at C2", bn: "C2-তে main আর HEAD" } }],
    },
    {
      title: { en: "Make a branch", bn: "একটা ব্রাঞ্চ বানান" },
      body: {
        en: "git switch -c fix-checklist makes a new branch at C2, then switches to it. HEAD now points at fix-checklist. Two pointers sit on one commit.",
        bn: "git switch -c fix-checklist C2-তে একটা নতুন ব্রাঞ্চ বানায়, তারপর সেখানে যায়। HEAD এখন fix-checklist-কে দেখায়। এক commit-এ দুটো pointer।",
      },
      changed: [
        { kind: "add", text: { en: "Branch fix-checklist at C2", bn: "C2-তে ব্রাঞ্চ fix-checklist" } },
        { kind: "change", text: { en: "HEAD moves to fix-checklist", bn: "HEAD যায় fix-checklist-এ" } },
      ],
    },
    {
      title: { en: "Commit on the branch", bn: "ব্রাঞ্চে commit করুন" },
      body: {
        en: "A new commit goes on the branch you are on. fix-checklist moves to C3. main stays at C2, so the branch is 1 commit ahead. Example numbers.",
        bn: "নতুন commit যায় যে ব্রাঞ্চে আছেন সেখানে। fix-checklist সরে C3-তে। main থাকে C2-তে, তাই ব্রাঞ্চ 1 commit এগিয়ে। নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Commit C3 on the branch", bn: "ব্রাঞ্চে commit C3" } },
        { kind: "change", text: { en: "Branch is 1 ahead", bn: "ব্রাঞ্চ 1 এগিয়ে" } },
      ],
    },
    {
      title: { en: "Back to main", bn: "আবার main-এ" },
      body: {
        en: "Switch back to main. Use the control: if main did not move, nothing new appears. If main moved, C4 appears and the branches diverge. Example numbers: 1 commit on each side.",
        bn: "আবার main-এ যান। কন্ট্রোল ব্যবহার করুন: main না সরলে নতুন কিছু আসে না। main সরলে C4 আসে আর ব্রাঞ্চ দুটো আলাদা হয়ে যায়। নমুনা সংখ্যা: দুই দিকে 1টা করে commit।",
      },
      changed: [
        { kind: "change", text: { en: "HEAD back on main", bn: "HEAD আবার main-এ" } },
        { kind: "add", text: { en: "C4 on main, if main moved", bn: "main সরলে main-এ C4" } },
      ],
    },
    {
      title: { en: "Compare the tips", bn: "মাথা দুটো মেলান" },
      body: {
        en: "git merge fix-checklist compares the two tips. If the main tip is directly behind C3, Git only moves a pointer. If the branches diverged, Git uses both tips and their common ancestor, C2.",
        bn: "git merge fix-checklist দুটো মাথা মেলায়। main-এর মাথা C3-র ঠিক পিছনে থাকলে Git শুধু pointer সরায়। ব্রাঞ্চ আলাদা হয়ে গেলে Git দুই মাথা আর তাদের common ancestor C2 ব্যবহার করে।",
      },
      changed: [{ kind: "add", text: { en: "Tips compared, ancestor C2", bn: "মাথা মেলানো, ancestor C2" } }],
    },
    {
      title: { en: "Run git merge", bn: "git merge চালান" },
      body: {
        en: "Fast-forward: main just moves to C3, with no new commit. Diverged: Git makes a merge commit, C5, with two parents. If both sides changed the same line, Git pauses and adds conflict markers.",
        bn: "Fast-forward: main শুধু C3-তে সরে, নতুন commit হয় না। আলাদা হলে: Git দুই parent-ওয়ালা merge commit C5 বানায়। দুই দিকে একই লাইন বদলালে Git থেমে যায় আর conflict marker বসায়।",
      },
      changed: [
        { kind: "change", text: { en: "Pointer moves, or merge commit", bn: "pointer সরে, বা merge commit" } },
        { kind: "add", text: { en: "Conflict pauses the merge", bn: "কনফ্লিক্টে মার্জ থামে" } },
      ],
    },
    {
      title: { en: "Finish the merge", bn: "মার্জ শেষ করুন" },
      body: {
        en: "No conflict: the merge is done. A conflict: you fix the file, run git add, then git commit, and that commit has two parents. A fast-forward makes no commit, so C3 keeps one parent.",
        bn: "কনফ্লিক্ট না থাকলে মার্জ শেষ। কনফ্লিক্ট থাকলে ফাইল ঠিক করুন, git add চালান, তারপর git commit। সেই commit-এর দুই parent। Fast-forward-এ নতুন commit হয় না, তাই C3-র এক parent।",
      },
      changed: [
        { kind: "change", text: { en: "Merge commit has 2 parents", bn: "merge commit-এর 2 parent" } },
        { kind: "change", text: { en: "Fast-forward keeps 1 parent", bn: "Fast-forward-এ 1 parent" } },
      ],
    },
    {
      title: { en: "Push, fetch first", bn: "push, আগে fetch" },
      body: {
        en: "git push sends main to origin. If someone pushed first, your push is rejected. Run git fetch to download their work, bring it in, then push again. Example: 1 commit behind.",
        bn: "git push main-কে origin-এ পাঠায়। কেউ আগে push করলে আপনার push reject হয়। git fetch চালিয়ে তাদের কাজ নামান, নিজের কাজে মেলান, তারপর আবার push করুন। নমুনা: 1 commit পিছনে।",
      },
      changed: [
        { kind: "add", text: { en: "origin has a teammate's commit", bn: "origin-এ সহকর্মীর commit" } },
        { kind: "add", text: { en: "Push rejected, fetch first", bn: "push reject, আগে fetch" } },
      ],
    },
  ],
  learn: [
    { text: { en: "A branch is a pointer that moves", bn: "ব্রাঞ্চ হলো সরে যাওয়া একটা pointer" }, step: 0 },
    { text: { en: "What HEAD shows", bn: "HEAD কী দেখায়" }, step: 1 },
    { text: { en: "Fast-forward or merge commit", bn: "Fast-forward না merge commit" }, step: 5 },
    { text: { en: "Why a conflict pauses a merge", bn: "কেন কনফ্লিক্টে মার্জ থামে" }, step: 5 },
    { text: { en: "Why a push is rejected", bn: "কেন push reject হয়" }, step: 7 },
  ],
  recap: {
    en: "The same git merge either moves a pointer or makes a commit with two parents. If both sides changed the same line, it stops for you. Counts and commit names are examples.",
    bn: "একই git merge হয় pointer সরায়, নয়তো দুই parent-ওয়ালা commit বানায়। দুই দিকে একই লাইন বদলালে তা আপনার জন্য থামে। সংখ্যা আর commit-এর নাম নমুনা।",
  },
};
