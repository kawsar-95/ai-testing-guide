import type { VisualDef } from "./defs.ts";

/** The text of the checkpointing visual. The sample session (5 prompts) uses example numbers. */
export const DEF: VisualDef = {
  id: "harness-checkpointing",
  title: { en: "Save, break, rewind", bn: "সেভ, ভাঙা, রিওয়াইন্ড" },
  promise: {
    en: "Save checkpoints before each prompt, then rewind a bad edit but not a database change.",
    bn: "প্রতিটা prompt-এর আগে checkpoint সেভ করুন, তারপর একটা খারাপ এডিট rewind করুন, কিন্তু ডেটাবেসের বদল নয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Prompt 1 saves state", bn: "Prompt 1 অবস্থা সেভ করে" },
      body: {
        en: "Claude Code captures the state of your code before each prompt that starts a turn. That saved state is checkpoint 1.",
        bn: "যে prompt একটা turn শুরু করে, তার আগে Claude Code কোডের অবস্থা সেভ করে। এই সেভ করা অবস্থাই checkpoint 1।",
      },
      changed: [{ kind: "add", text: { en: "Checkpoint 1 on the timeline", bn: "টাইমলাইনে checkpoint 1" } }],
    },
    {
      title: { en: "Edit changes file", bn: "এডিট ফাইল বদলায়" },
      body: {
        en: "Before Claude edits a file, it snapshots the current contents. Then the edit lands in the file. The harness tracks this edit.",
        bn: "Claude কোনো ফাইল এডিট করার আগে এখনকার বিষয়বস্তুর একটা স্ন্যাপশট নেয়। তারপর এডিট ফাইলে বসে। harness এই এডিট ট্র্যাক করে।",
      },
      changed: [{ kind: "add", text: { en: "Snapshot, then tracked edit", bn: "স্ন্যাপশট, তারপর ট্র্যাক করা এডিট" } }],
    },
    {
      title: { en: "More prompts, more saves", bn: "আরও prompt, আরও সেভ" },
      body: {
        en: "Each new prompt saves another checkpoint, and each edit is tracked. The harness keeps file snapshots for the 100 most recent checkpoints. This session has 5 prompts (example numbers).",
        bn: "প্রতিটা নতুন prompt আরেকটা checkpoint সেভ করে, আর প্রতিটা এডিট ট্র্যাক হয়। harness সবচেয়ে নতুন 100টা checkpoint-এর স্ন্যাপশট রাখে। এই সেশনে 5টা prompt (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Checkpoints 2 to 4", bn: "checkpoint 2 থেকে 4" } }, { kind: "change", text: { en: "Keeps up to 100", bn: "সর্বোচ্চ 100টা রাখে" } }],
    },
    {
      title: { en: "Bad edit lands", bn: "খারাপ এডিট বসে" },
      body: {
        en: "Prompt 5 makes a bad edit. In the same turn a Bash command creates a file and writes a row in a remote database. Only the edit is tracked (example session).",
        bn: "Prompt 5 একটা খারাপ এডিট করে। একই turn-এ একটা Bash কমান্ড ফাইল বানায় আর রিমোট ডেটাবেসে একটা সারি লেখে। শুধু এডিটটা ট্র্যাক হয় (নমুনা সেশন)।",
      },
      changed: [{ kind: "add", text: { en: "Bad edit in the files", bn: "ফাইলে খারাপ এডিট" } }, { kind: "add", text: { en: "Bash file and database row", bn: "Bash ফাইল ও ডেটাবেস সারি" } }],
    },
    {
      title: { en: "Open /rewind", bn: "/rewind খুলুন" },
      body: {
        en: "Run /rewind, or press Esc two times in an empty prompt. The menu offers three ways: code and conversation, only the conversation, or only the code. Use the slider to pick a checkpoint.",
        bn: "/rewind চালান, অথবা খালি prompt-এ দুবার Esc চাপুন। মেনুতে তিনটা উপায়: কোড ও কথোপকথন, শুধু কথোপকথন, বা শুধু কোড। স্লাইডারে একটা checkpoint বেছে নিন।",
      },
      changed: [{ kind: "add", text: { en: "Rewind menu, three choices", bn: "rewind মেনু, তিনটা বিকল্প" } }, { kind: "add", text: { en: "Slider: pick a checkpoint", bn: "স্লাইডার: checkpoint বাছুন" } }],
    },
    {
      title: { en: "Code restored", bn: "কোড ফিরে এল" },
      body: {
        en: "Rewind code and conversation. The tracked edits made from the picked checkpoint on are undone, and the conversation goes back to that point. Move the slider to try another point.",
        bn: "কোড ও কথোপকথন দুটোই rewind করুন। বাছাই করা checkpoint থেকে পরের ট্র্যাক করা এডিটগুলো undo হয়, আর কথোপকথন সেই বিন্দুতে ফেরে। স্লাইডার সরিয়ে অন্য বিন্দু দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "Files back to the picked point", bn: "ফাইল বাছাই করা বিন্দুতে" } }, { kind: "change", text: { en: "Conversation goes back too", bn: "কথোপকথনও ফেরে" } }],
    },
    {
      title: { en: "Bash file stays", bn: "Bash ফাইল থেকে যায়" },
      body: {
        en: "A file that only Bash commands changed is not tracked. The rewind did not touch it, so the file is still there. Check every file that the agent changed, also the ones a shell command changed.",
        bn: "যে ফাইল শুধু Bash কমান্ড বদলেছে, সেটা ট্র্যাক হয় না। rewind সেটা ছোঁয়নি, তাই ফাইলটা এখনো আছে। এজেন্টের বদলানো প্রতিটা ফাইল চেক করুন, শেল কমান্ডের বদলানোগুলোও।",
      },
      changed: [{ kind: "add", text: { en: "Bash file: not restored", bn: "Bash ফাইল: ফেরেনি" } }],
    },
    {
      title: { en: "Database row stays", bn: "ডেটাবেস সারি থাকে" },
      body: {
        en: "Actions on remote systems, such as databases, APIs and deployments, cannot be checkpointed. The row is still in the database. Keep using Git for permanent history, and check that the harness asks before such actions.",
        bn: "রিমোট সিস্টেমে করা কাজ, যেমন ডেটাবেস, API ও deployment, checkpoint করা যায় না। সারিটা ডেটাবেসে এখনো আছে। স্থায়ী ইতিহাসের জন্য Git ব্যবহার করুন, আর দেখুন harness আগে অনুমতি চায় কি না।",
      },
      changed: [{ kind: "add", text: { en: "Database row: not restored", bn: "ডেটাবেস সারি: ফেরেনি" } }, { kind: "change", text: { en: "Git keeps real history", bn: "Git আসল ইতিহাস রাখে" } }],
    },
  ],
  learn: [
    { text: { en: "When Claude Code saves a checkpoint", bn: "Claude Code কখন checkpoint সেভ করে" }, step: 0 },
    { text: { en: "How many checkpoints it keeps", bn: "কয়টা checkpoint সে রাখে" }, step: 2 },
    { text: { en: "What /rewind restores", bn: "/rewind কী ফিরিয়ে আনে" }, step: 5 },
    { text: { en: "Why a Bash-only file is not restored", bn: "Bash-এর ফাইল কেন ফেরে না" }, step: 6 },
    { text: { en: "Why a database change stays", bn: "ডেটাবেসের বদল কেন থেকে যায়" }, step: 7 },
  ],
  recap: {
    en: "A rewind restores the tracked files and the conversation to the picked checkpoint. It does not restore a Bash-only file or a remote database row. The 5 prompts are example numbers.",
    bn: "rewind ট্র্যাক করা ফাইল আর কথোপকথনকে বাছাই করা checkpoint-এ ফেরায়। Bash-এর একা বদলানো ফাইল বা রিমোট ডেটাবেসের সারি ফেরায় না। 5টা prompt নমুনা সংখ্যা।",
  },
};
