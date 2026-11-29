import type { VisualDef } from "./defs.ts";

/** The text of the stop-check visual. Run numbers are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "ai-agents-stop-check",
  title: { en: "Done, limit, or error", bn: "কাজ শেষ, সীমা, নাকি error" },
  promise: {
    en: "Run three agents under turn and budget caps and see which way each one leaves the loop.",
    bn: "তিনটা agent-কে turn আর budget-এর সীমায় চালান আর দেখুন প্রতিটা কোন পথে loop থেকে বের হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The turn counter starts", bn: "টার্ন গোনা শুরু" },
      body: {
        en: "After each step the loop asks one question: answer now, or keep going? A turn is one round trip. The cap is max_turns, here 20, as in the page's example. Move the slider to change it.",
        bn: "প্রতিটা ধাপের পরে loop একটা প্রশ্ন করে: এখনই উত্তর, নাকি চলতে থাকবে? একটা turn হলো একটা round trip। সীমা max_turns, এখানে 20, পেজের উদাহরণের মতো। স্লাইডার সরিয়ে বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Turn counter and three exits", bn: "টার্ন গোনা আর তিন পথ" } }],
    },
    {
      title: { en: "Run 1: no tool call", bn: "রান 1: tool call নেই" },
      body: {
        en: "Run 1 runs the tests, fixes a file, runs the tests again. Then it answers with no tool call. That is the final result: success. Example numbers: 3 tool turns plus 1 answer turn.",
        bn: "রান 1 টেস্ট চালায়, একটা file ঠিক করে, আবার টেস্ট চালায়। তারপর কোনো tool call ছাড়া উত্তর দেয়। সেটাই চূড়ান্ত result: success। নমুনা সংখ্যা: 3টা tool turn আর 1টা উত্তরের turn।",
      },
      changed: [{ kind: "add", text: { en: "Exit: success", bn: "বের হওয়া: success" } }, { kind: "change", text: { en: "Needs 4 turns", bn: "লাগে 4 turn" } }],
    },
    {
      title: { en: "Run 2: never passes", bn: "রান 2: কখনো pass করে না" },
      body: {
        en: "In run 2 a test needs a service that is down, so it can never pass. The agent tries again and again. Each try is a turn, and the counter climbs. Cost per turn is an example number.",
        bn: "রান 2-এ একটা টেস্ট এমন service-এর ওপর নির্ভর করে যেটা বন্ধ, তাই সেটা কখনো pass করবে না। Agent বারবার চেষ্টা করে। প্রতিটা চেষ্টা একটা turn, গোনা বাড়তে থাকে। প্রতি turn-এর খরচ নমুনা সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Counter climbs each turn", bn: "প্রতি turn-এ গোনা বাড়ে" } }],
    },
    {
      title: { en: "The turn limit hits", bn: "turn-এর সীমা লাগে" },
      body: {
        en: "At the cap the run ends with error_max_turns and no result text. It still reports num_turns, the cost, and the session ID. The CLI exits with a nonzero code. Try the slider at 3, then 4, on run 1.",
        bn: "সীমায় পৌঁছালে run error_max_turns দিয়ে শেষ হয়, কোনো result text থাকে না। তবু num_turns, খরচ আর session ID থাকে। CLI nonzero code দিয়ে বের হয়। স্লাইডার 3, তারপর 4 করে রান 1 দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Exit: error_max_turns", bn: "বের হওয়া: error_max_turns" } }, { kind: "change", text: { en: "No final answer", bn: "চূড়ান্ত উত্তর নেই" } }],
    },
    {
      title: { en: "Budget check after reply", bn: "উত্তরের পরে budget যাচাই" },
      body: {
        en: "Run 3 is a big refactor. The budget is checked after each response arrives, so spend can pass the cap by up to one response. Here the cap is 3.00 and the last response ends at 3.20. Example numbers.",
        bn: "রান 3 একটা বড় refactor। প্রতিটা response আসার পরে budget যাচাই হয়, তাই খরচ একটা response পর্যন্ত সীমা পার হতে পারে। এখানে সীমা 3.00, আর শেষ response-এ খরচ 3.20। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Exit: error_max_budget_usd", bn: "বের হওয়া: error_max_budget_usd" } }, { kind: "change", text: { en: "Spend passes the cap", bn: "খরচ সীমা পার করে" } }],
    },
    {
      title: { en: "Stop hook blocks the stop", bn: "Stop hook থামা আটকায়" },
      body: {
        en: "Back to run 1. A Stop hook runs when the agent finishes. It runs the tests. They fail, so it blocks the stop and Claude keeps working. That is one hook continue.",
        bn: "আবার রান 1। Agent কাজ শেষ করলে একটা Stop hook চলে। সে টেস্ট চালায়। টেস্ট fail করে, তাই সে থামা আটকায় আর Claude কাজ চালায়। এটা একটা hook continue।",
      },
      changed: [{ kind: "add", text: { en: "Stop hook on the done path", bn: "done পথে Stop hook" } }, { kind: "change", text: { en: "Hook continues: 1", bn: "হুক continue: 1" } }],
    },
    {
      title: { en: "stop_hook_active is true", bn: "stop_hook_active হলো true" },
      body: {
        en: "Claude now continues because of a stop hook, so stop_hook_active is true. A good hook checks this field. Otherwise it blocks forever on a test that cannot pass.",
        bn: "Claude এখন stop hook-এর কারণে চলছে, তাই stop_hook_active হলো true। ভালো hook এই field দেখে। না দেখলে যে টেস্ট pass করতে পারে না তার জন্য চিরকাল আটকে রাখে।",
      },
      changed: [{ kind: "change", text: { en: "stop_hook_active = true", bn: "stop_hook_active এখন true" } }],
    },
    {
      title: { en: "8 continues, turn ends", bn: "8 বার পরে turn শেষ" },
      body: {
        en: "The hook also has a cap. After 8 stop-hook continuations in a row, Claude Code ends the turn. The stop check always lets go, even when the hook never agrees.",
        bn: "Hook-এরও একটা সীমা আছে। পরপর 8 বার stop-hook continue করার পরে Claude Code turn শেষ করে দেয়। হুক কখনো রাজি না হলেও stop check শেষে ছেড়ে দেয়।",
      },
      changed: [{ kind: "change", text: { en: "Hook continues: 8 / 8", bn: "হুক continue: 8 / 8" } }, { kind: "add", text: { en: "The turn ends", bn: "turn শেষ হয়" } }],
    },
  ],
  learn: [
    { text: { en: "Three exits: done, limit, error", bn: "তিন পথ: কাজ শেষ, সীমা, error" }, step: 3 },
    { text: { en: "Why max_turns needs one extra turn", bn: "কেন max_turns-এ একটা বাড়তি turn লাগে" }, step: 3 },
    { text: { en: "Spend can pass the budget by one response", bn: "খরচ একটা response পর্যন্ত budget পার করতে পারে" }, step: 4 },
    { text: { en: "A Stop hook is capped at 8 continues", bn: "Stop hook 8 বার পর্যন্ত চালু রাখতে পারে" }, step: 7 },
  ],
  recap: {
    en: "A run ends in one of three ways: done, limit hit, or error. A cap one turn too small ends the run with no final answer. The stop hook is capped too, at 8 continues. Run numbers are examples.",
    bn: "একটা run তিন পথে শেষ হয়: কাজ শেষ, সীমা পার, বা error। এক turn কম সীমা দিলে run কোনো চূড়ান্ত উত্তর ছাড়াই শেষ হয়। Stop hook-এরও সীমা 8 বার। run-এর সংখ্যাগুলো নমুনা।",
  },
};
