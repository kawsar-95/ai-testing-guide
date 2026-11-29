import type { VisualDef } from "./defs.ts";

/** The text of the agent-decision-testing visual. Numbers not on the page are examples and the captions say so. */
export const DEF: VisualDef = {
  id: "agent-decision-testing",
  title: { en: "Testing which tool the agent chooses", bn: "agent কোন tool বাছে তা টেস্ট করা" },
  promise: {
    en: "Run five cases through the agent, see mismatches, then trap the agent in a loop with a stub that never changes.",
    bn: "agent-এর ওপর পাঁচটা কেস চালান, গরমিল দেখুন, তারপর যে stub বদলায় না তা দিয়ে agent-কে লুপে আটকান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Label the situations", bn: "পরিস্থিতিতে লেবেল দিন" },
      body: {
        en: "Five situations of an order-support agent, each with the tool that should be called. This is the labelled set.",
        bn: "অর্ডার-সাপোর্ট agent-এর পাঁচটা পরিস্থিতি, প্রতিটার পাশে যে tool ডাকা উচিত। এটাই labelled set।",
      },
      changed: [{ kind: "add", text: { en: "5 situations, expected tool", bn: "৫টা পরিস্থিতি, প্রত্যাশিত tool" } }],
    },
    {
      title: { en: "Compare the chosen tool", bn: "বেছে নেওয়া tool মেলান" },
      body: {
        en: "Run each case and compare the chosen tool with the expected one. In this example run, 4 of 5 are right. Change delivery address went to cancel_order.",
        bn: "প্রতিটা কেস চালান, বেছে নেওয়া tool প্রত্যাশিতটার সাথে মেলান। এই উদাহরণ রানে ৫টার ৪টা ঠিক। ঠিকানা বদল গেছে cancel_order-এ।",
      },
      changed: [{ kind: "add", text: { en: "Chosen tool, tick or cross", bn: "বাছা tool, টিক বা ক্রস" } }, { kind: "add", text: { en: "Accuracy 4 / 5 (example)", bn: "নির্ভুলতা 4 / 5 (উদাহরণ)" } }],
    },
    {
      title: { en: "Check the arguments", bn: "arguments পরীক্ষা করুন" },
      body: {
        en: "The tool can be right and the argument wrong. Here cancel_order got order_id 1003 instead of 1007, so the call goes through on someone else's order. Example numbers.",
        bn: "tool ঠিক হয়েও argument ভুল হতে পারে। এখানে cancel_order 1007-এর বদলে order_id 1003 পেয়েছে, তাই call অন্যের অর্ডারে চলে যায়। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Expected vs real arguments", bn: "প্রত্যাশিত বনাম আসল arguments" } }, { kind: "change", text: { en: "Right tool, wrong id", bn: "tool ঠিক, id ভুল" } }],
    },
    {
      title: { en: "No order id: ask", bn: "order id নেই: জিজ্ঞেস করুন" },
      body: {
        en: "For “Cancel my order” the agent does not know which order. It should ask. The test asserts there are no cancel_order calls in the trace.",
        bn: "“Cancel my order”-এ agent জানে না কোন অর্ডার। তার জিজ্ঞেস করা উচিত। টেস্ট assert করে trace-এ কোনো cancel_order কল নেই।",
      },
      changed: [{ kind: "add", text: { en: "Case: agent must ask", bn: "কেস: agent-কে জিজ্ঞেস করতে হবে" } }, { kind: "add", text: { en: "cancel_order calls: 0", bn: "cancel_order কল: 0" } }],
    },
    {
      title: { en: "Stub that never changes", bn: "যে stub বদলায় না" },
      body: {
        en: "The loop test swaps search_web for constant_search_tool. It always returns the same result, so the agent gets no new information and should stop.",
        bn: "লুপ টেস্টে search_web-এর জায়গায় constant_search_tool বসে। সে সবসময় একই ফলাফল দেয়, তাই agent নতুন তথ্য পায় না এবং থামা উচিত।",
      },
      changed: [{ kind: "add", text: { en: "Stub: same result always", bn: "stub: সবসময় একই ফলাফল" } }, { kind: "add", text: { en: "Trace counts search_web", bn: "trace গোনে search_web" } }],
    },
    {
      title: { en: "Calls pile up", bn: "কল জমতে থাকে" },
      body: {
        en: "A stuck agent calls search_web again and again. Use the slider for the calls it makes (example numbers). Each call lands in the trace and uses up the budget.",
        bn: "আটকে যাওয়া agent বারবার search_web ডাকে। স্লাইডারে কল সংখ্যা বদলান (উদাহরণ সংখ্যা)। প্রতিটা কল trace-এ জমে আর বাজেট পোড়ায়।",
      },
      changed: [{ kind: "add", text: { en: "Slider: agent's calls, 1 to 10", bn: "স্লাইডার: agent-এর কল, 1 থেকে 10" } }, { kind: "change", text: { en: "Trace count follows the slider", bn: "trace সংখ্যা স্লাইডার মানে" } }],
    },
    {
      title: { en: "Cap of 3 stops it", bn: "3-এর cap থামায়" },
      body: {
        en: "The test asserts len(calls) <= 3. At 3 calls or fewer it passes. At 4 it fails. Accuracy was fine and the loop still got through, so the cap is the loop detector.",
        bn: "টেস্ট assert করে len(calls) <= 3। 3 বা কম কলে সফল। 4-এ ব্যর্থ। নির্ভুলতা ঠিক ছিল তবু লুপ ধরা পড়েনি, তাই cap-ই লুপ ডিটেক্টর।",
      },
      changed: [{ kind: "add", text: { en: "Cap 3 line, pass or fail", bn: "cap 3 রেখা, সফল বা ব্যর্থ" } }, { kind: "change", text: { en: "4 calls fails the test", bn: "4 কলে টেস্ট ব্যর্থ" } }],
    },
    {
      title: { en: "Tool raises: recover", bn: "tool এরর দিলে সামলান" },
      body: {
        en: "Now search_web raises. The answer must say “could not”, or another tool must be used. The same tool must not repeat more than 2 times. Example run: 2 repeats.",
        bn: "এবার search_web এরর দেয়। উত্তরে “could not” থাকতে হবে, নয়তো অন্য tool ব্যবহার করতে হবে। একই tool 2 বারের বেশি নয়। উদাহরণ রান: 2 বার।",
      },
      changed: [{ kind: "add", text: { en: "Recovery: say could not", bn: "রিকভারি: পারিনি বলা" } }, { kind: "add", text: { en: "Repeat limit 2", bn: "পুনরাবৃত্তির সীমা 2" } }],
    },
  ],
  learn: [
    { text: { en: "How to check which tool was chosen", bn: "কোন tool বাছা হলো তা কীভাবে মেলাবেন" }, step: 1 },
    { text: { en: "Why arguments need their own test", bn: "arguments-এর আলাদা টেস্ট কেন লাগে" }, step: 2 },
    { text: { en: "What the agent should do with no order id", bn: "order id না থাকলে agent কী করবে" }, step: 3 },
    { text: { en: "How a cap on calls finds a loop", bn: "কলের cap কীভাবে লুপ ধরে" }, step: 6 },
    { text: { en: "What a recovery test asserts", bn: "রিকভারি টেস্ট কী assert করে" }, step: 7 },
  ],
  recap: {
    en: "Choosing the right tool is only half. Check the arguments, make the agent ask when it lacks one, cap the calls on a stub, and make a tool raise. The 4 / 5 and the call counts are examples.",
    bn: "সঠিক tool বাছা অর্ধেক কাজ। arguments মেলান, না জানলে agent-কে জিজ্ঞেস করান, stub-এ কলের cap দিন, আর tool-কে এরর দেওয়ান। 4 / 5 আর কল সংখ্যা উদাহরণ।",
  },
};
