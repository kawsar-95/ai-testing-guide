import type { VisualDef } from "./defs.ts";

/** The text of the human-in-the-loop visual. Numbers marked as example are not on the page. */
export const DEF: VisualDef = {
  id: "ai-human-in-the-loop",
  title: { en: "Who decides on a refund", bn: "রিফান্ডের সিদ্ধান্ত কে নেয়" },
  promise: { en: "A refund request goes down a tree: auto, approve, escalate, or review later. Move the amount to see the route change.", bn: "একটা রিফান্ডের অনুরোধ একটা গাছের পথে যায়: অটো, অনুমোদন, এসকেলেট, বা পরে রিভিউ। পরিমাণ সরিয়ে দেখুন পথ কীভাবে বদলায়।" },
  minutes: 2,
  steps: [
    {
      title: { en: "Request enters the agent", bn: "এজেন্টে অনুরোধ ঢোকে" },
      body: { en: "A customer asks for a refund. The request goes to the support agent first. The agent will pick one of three routes by the rules.", bn: "একজন কাস্টমার রিফান্ড চায়। অনুরোধটা প্রথমে সাপোর্ট এজেন্টের কাছে যায়। নিয়ম অনুযায়ী এজেন্ট তিনটা পথের একটা বেছে নেয়।" },
      changed: [{ kind: "add", text: { en: "Customer request and the agent", bn: "কাস্টমারের অনুরোধ আর এজেন্ট" } }],
    },
    {
      title: { en: "Small refund: auto", bn: "ছোট রিফান্ড: অটো" },
      body: { en: "A refund of 20 USD or less goes through the agent alone. It refunds and writes a log. Move the amount to 20 or below to see it.", bn: "20 USD বা কম রিফান্ড এজেন্ট একাই করে। সে রিফান্ড দেয় আর লগ লেখে। দেখতে পরিমাণটা 20 বা কমে আনুন।" },
      changed: [{ kind: "add", text: { en: "Rule: 20 USD or less is auto", bn: "নিয়ম: 20 USD বা কম অটো" } }],
    },
    {
      title: { en: "Large refund: interrupt", bn: "বড় রিফান্ড: interrupt" },
      body: { en: "Over 20 USD the graph stops at an interrupt and waits for a support lead. It has no time limit. Move the amount above 20.", bn: "20 USD-এর বেশি হলে graph একটা interrupt-এ থামে আর সাপোর্ট লিডের জন্য অপেক্ষা করে। কোনো সময়সীমা নেই। পরিমাণটা 20-এর ওপরে নিন।" },
      changed: [{ kind: "add", text: { en: "Support lead, interrupt", bn: "সাপোর্ট লিড, interrupt" } }],
    },
    {
      title: { en: "Lead approves, resumes", bn: "লিড অনুমোদন দেন" },
      body: { en: "The lead approves. A Command resumes the graph with the same thread_id, and the refund runs. One note goes on the ticket, written after the interrupt.", bn: "লিড অনুমোদন দেন। একটা Command একই thread_id দিয়ে graph আবার চালু করে, আর রিফান্ড হয়। টিকিটে একটা নোট যায়, interrupt-এর পরে লেখা।" },
      changed: [{ kind: "add", text: { en: "Approved, graph resumes", bn: "অনুমোদিত, graph চালু" } }, { kind: "add", text: { en: "Ticket notes: 1", bn: "টিকিটে নোট: 1" } }],
    },
    {
      title: { en: "Anger words: escalate", bn: "রাগের শব্দ: এসকেলেট" },
      body: { en: "The customer writes “lawyer” or “complaint”. This is escalation: the agent hands the chat, with its history, to a human who takes it over.", bn: "কাস্টমার “lawyer” বা “complaint” লেখে। এটা এসকেলেশন: এজেন্ট ইতিহাসসহ চ্যাটটা একজন মানুষের হাতে দেয়, যিনি সেটা নেন।" },
      changed: [{ kind: "add", text: { en: "Human takes the chat", bn: "মানুষ চ্যাটটা নেন" } }],
    },
    {
      title: { en: "Daily 2% review", bn: "প্রতিদিন 2% রিভিউ" },
      body: { en: "After the fact, 2% of closed chats go to a review queue, and a person checks them. With 200 closed chats a day (example numbers), that is 4 chats.", bn: "ঘটনার পরে বন্ধ হওয়া চ্যাটের 2% একটা রিভিউ queue-তে যায়, আর একজন মানুষ দেখেন। দিনে 200টা বন্ধ চ্যাট হলে (নমুনা সংখ্যা) তা 4টা চ্যাট।" },
      changed: [{ kind: "add", text: { en: "Review queue: 2% of closed", bn: "রিভিউ queue: বন্ধ চ্যাটের 2%" } }, { kind: "add", text: { en: "Example: 4 of 200", bn: "উদাহরণ: 200-এর 4টা" } }],
    },
    {
      title: { en: "Bug: note written twice", bn: "বাগ: নোট দুবার" },
      body: { en: "The bug: the agent writes the note before the interrupt. On resume the node runs again from its start, so the ticket gets 2 notes. The fix is to write after it.", bn: "বাগ: এজেন্ট interrupt-এর আগে নোট লেখে। আবার চালু হলে node শুরু থেকে আবার চলে, তাই টিকিটে 2টা নোট হয়। সমাধান হলো লেখাটা পরে করা।" },
      changed: [{ kind: "change", text: { en: "Ticket notes: 2, not 1", bn: "টিকিটে নোট: 2, 1 নয়" } }],
    },
  ],
  learn: [
    { text: { en: "Which refunds the agent pays alone", bn: "কোন রিফান্ড এজেন্ট একাই দেয়" }, step: 1 },
    { text: { en: "What an interrupt does", bn: "interrupt কী করে" }, step: 2 },
    { text: { en: "When a human takes the chat", bn: "কখন মানুষ চ্যাট নেন" }, step: 4 },
    { text: { en: "How a review queue samples", bn: "রিভিউ queue কীভাবে নমুনা নেয়" }, step: 5 },
    { text: { en: "Why a write before an interrupt runs twice", bn: "interrupt-এর আগের লেখা কেন দুবার চলে" }, step: 6 },
  ],
  recap: { en: "20 USD or less is paid by the agent; more waits for a lead at an interrupt. Anger words go to a human, 2% of closed chats are reviewed, and a write before the interrupt runs twice. The 200 chats are example numbers.", bn: "20 USD বা কম রিফান্ড এজেন্ট দেয়; বেশি হলে interrupt-এ লিডের জন্য অপেক্ষা করে। রাগের শব্দে মানুষ আসেন, বন্ধ চ্যাটের 2% রিভিউ হয়, আর interrupt-এর আগের লেখা দুবার চলে। 200 চ্যাট নমুনা সংখ্যা।" },
};
