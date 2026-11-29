import type { VisualDef } from "./defs.ts";

/** The text of the "Four ways to start a run" visual. */
export const DEF: VisualDef = {
  id: "ai-agents-trigger",
  title: { en: "Four ways to start a run", bn: "একটা run শুরুর চারটা উপায়" },
  promise: { en: "See a person, an event, a schedule, and another agent each start the agent, and watch the paths filter skip a docs-only PR.", bn: "একজন ব্যক্তি, একটা event, একটা schedule আর আরেকটা agent কীভাবে agent চালু করে দেখুন, আর দেখুন paths filter কীভাবে শুধু docs-এর PR বাদ দেয়।" },
  minutes: 2,
  steps: [
    {
      title: { en: "Person: @claude comment", bn: "ব্যক্তি: @claude comment" },
      body: {
        en: "A person writes @claude in an issue or pull request comment. With no prompt in the workflow, the action is in interactive mode and waits for this phrase. The first input is the request.",
        bn: "একজন ব্যক্তি issue বা pull request comment-এ @claude লেখেন। workflow-এ prompt না থাকলে action interactive mode-এ থাকে আর এই phrase-এর অপেক্ষা করে। প্রথম input হলো অনুরোধ (request)।",
      },
      changed: [{ kind: "add", text: { en: "Trigger: a person", bn: "Trigger: একজন ব্যক্তি" } }, { kind: "add", text: { en: "First input: the request", bn: "প্রথম input: অনুরোধ" } }],
    },
    {
      title: { en: "Write access checked", bn: "write access যাচাই" },
      body: {
        en: "On issue and pull request events, the action runs only if the person has write access. This person has it, so the run starts. Comment from an account without write access and no run starts.",
        bn: "issue ও pull request event-এ action শুধু তখনই চলে, যখন ব্যক্তির write access আছে। এই ব্যক্তির আছে, তাই run শুরু হয়। write access ছাড়া account থেকে comment করলে run শুরু হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Write access: yes", bn: "write access: আছে" } }, { kind: "change", text: { en: "Runs started: 1", bn: "চালু run: 1" } }],
    },
    {
      title: { en: "Event: pull request", bn: "ইভেন্ট: pull request" },
      body: {
        en: "In automation mode the workflow has a prompt and runs on a GitHub event, with no mention. A pull request opens. Nobody is watching. The first input is facts about what happened.",
        bn: "automation mode-এ workflow-এ prompt থাকে আর কোনো mention ছাড়াই GitHub event-এ চলে। একটা pull request খোলা হয়। কেউ দেখছে না। প্রথম input হলো কী ঘটেছে তার তথ্য।",
      },
      changed: [{ kind: "add", text: { en: "Trigger: an event", bn: "Trigger: একটা event" } }, { kind: "add", text: { en: "First input: event facts", bn: "প্রথম input: event-এর তথ্য" } }],
    },
    {
      title: { en: "The paths filter decides", bn: "paths filter সিদ্ধান্ত নেয়" },
      body: {
        en: "The paths filter is tests/**. The workflow runs only if at least one changed file matches. Use the switch: a pull request that changes tests/ starts the agent, a docs-only pull request does not. Example file counts.",
        bn: "paths filter হলো tests/**। অন্তত একটা বদলানো file মিললে তবেই workflow চলে। সুইচ দিয়ে দেখুন: tests/ বদলানো pull request agent চালু করে, শুধু docs বদলানো করে না। file সংখ্যা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Filter: tests/**", bn: "ফিল্টার: tests/**" } }, { kind: "change", text: { en: "Docs-only PR: no run", bn: "শুধু docs-এর PR: run নেই" } }],
    },
    {
      title: { en: "Schedule: weekday 06:00 UTC", bn: "Schedule: কর্মদিবস 06:00 UTC" },
      body: {
        en: "A cron expression, 0 6 * * 1-5, starts the agent every weekday at 06:00 UTC. Nobody is watching, and a schedule has no author, so there is no write access check. The first input is the saved prompt.",
        bn: "cron expression 0 6 * * 1-5 প্রতি কর্মদিবসে 06:00 UTC-তে agent চালু করে। কেউ দেখছে না, আর schedule-এর কোনো লেখক নেই, তাই write access যাচাই হয় না। প্রথম input হলো সেভ করা prompt।",
      },
      changed: [{ kind: "add", text: { en: "Trigger: a schedule", bn: "Trigger: একটা schedule" } }, { kind: "add", text: { en: "First input: saved prompt", bn: "প্রথম input: সেভ করা prompt" } }],
    },
    {
      title: { en: "Starts a few minutes late", bn: "কয়েক মিনিট দেরিতে শুরু" },
      body: {
        en: "GitHub can delay scheduled runs when it is busy. Here the run starts at about 06:05 UTC. These are example numbers. Do not depend on an exact start time, and write the time in UTC.",
        bn: "GitHub ব্যস্ত থাকলে scheduled run দেরি করাতে পারে। এখানে run প্রায় 06:05 UTC-তে শুরু হয়। এগুলো নমুনা সংখ্যা। ঠিক শুরুর সময়ের ওপর নির্ভর করবেন না, আর সময় UTC-তে লিখুন।",
      },
      changed: [{ kind: "change", text: { en: "Start time: about 06:05 UTC", bn: "শুরু: প্রায় 06:05 UTC" } }],
    },
    {
      title: { en: "Another agent hands off", bn: "আরেকটা agent কাজ দেয়" },
      body: {
        en: "A parent agent gives a task to a subagent, or hands off to another agent. The first input is that task. A subagent works in its own context and returns only a summary.",
        bn: "একটা parent agent একটা subagent-কে কাজ দেয়, বা আরেকটা agent-কে handoff করে। প্রথম input হলো সেই কাজ (task)। subagent নিজের context-এ কাজ করে আর শুধু একটা সারাংশ ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Trigger: another agent", bn: "Trigger: আরেকটা agent" } }, { kind: "add", text: { en: "First input: a task", bn: "প্রথম input: একটা task" } }],
    },
    {
      title: { en: "Break: bot comment refused", bn: "ভাঙা: bot-এর comment বাতিল" },
      body: {
        en: "A bot comments @claude. The action rejects bot actors unless they are in allowed_bots. This stops bots from starting Claude again and again in a loop. No run starts.",
        bn: "একটা bot @claude লিখে comment করে। bot allowed_bots-এ না থাকলে action bot actor-কে বাতিল করে। এতে bot বারবার loop-এ Claude-কে চালু করতে পারে না। কোনো run শুরু হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Bot actor: refused", bn: "bot actor: বাতিল" } }, { kind: "change", text: { en: "Runs started: no change", bn: "চালু run: বদলায়নি" } }],
    },
  ],
  learn: [
    { text: { en: "The four kinds of trigger", bn: "trigger-এর চার রকম" }, step: 6 },
    { text: { en: "Each trigger gives a different first input", bn: "প্রতিটা trigger আলাদা প্রথম input দেয়" }, step: 2 },
    { text: { en: "How the paths filter skips a run", bn: "paths filter কীভাবে run বাদ দেয়" }, step: 3 },
    { text: { en: "Who may start a run: write access and bots", bn: "কে run শুরু করতে পারে: write access ও bot" }, step: 7 },
    { text: { en: "Scheduled runs use UTC and can start late", bn: "scheduled run UTC-তে চলে আর দেরি হতে পারে" }, step: 5 },
  ],
  recap: { en: "A person, an event, a schedule, or another agent starts a run. The same pull request starts the agent or not, depending on the paths filter. Bots are refused unless allowed. File counts and the 5-minute delay are examples.", bn: "একজন ব্যক্তি, একটা event, একটা schedule বা আরেকটা agent run শুরু করে। একই pull request agent চালু করে কি না, তা paths filter ঠিক করে। bot অনুমতি না থাকলে বাতিল হয়। file সংখ্যা আর ৫ মিনিটের দেরি নমুনা।" },
};
