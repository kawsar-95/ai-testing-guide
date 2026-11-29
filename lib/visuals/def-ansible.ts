import type { VisualDef } from "./defs.ts";

/** The text of the Ansible visual. */
export const DEF: VisualDef = {
  id: "ansible",
  title: { en: "Run twice, change once", bn: "দুবার চালান, একবারই বদলায়" },
  promise: {
    en: "Run one playbook twice: the first run changes things and fires a handler, the second changes nothing. Then try check mode.",
    bn: "একটা playbook দুবার চালান: প্রথম রানে জিনিস বদলায় আর handler চলে, দ্বিতীয় রানে কিছু বদলায় না। তারপর check mode দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Inventory lists the host", bn: "inventory হোস্ট দেখায়" },
      body: {
        en: "The control node has Ansible. The inventory is a list of managed nodes. Here it holds one group, app, with one host, localhost.",
        bn: "control node-এ Ansible আছে। inventory হলো managed node-এর তালিকা। এখানে একটা group app, আর তাতে একটা host localhost।",
      },
      changed: [
        { kind: "add", text: { en: "Inventory: group app", bn: "inventory-র group app" } },
        { kind: "add", text: { en: "Host: localhost", bn: "হোস্ট: localhost" } },
      ],
    },
    {
      title: { en: "The play picks tasks", bn: "play টাস্ক বেছে নেয়" },
      body: {
        en: "The play targets hosts: app. It lists two tasks, file and template, that run top to bottom. A handler waits until it is notified.",
        bn: "play লক্ষ্য করে hosts: app। সে দুটো task দেয়, file আর template, যা উপর থেকে নিচে চলে। handler নোটিফাই না হওয়া পর্যন্ত অপেক্ষা করে।",
      },
      changed: [
        { kind: "add", text: { en: "Tasks: file, template", bn: "টাস্ক: file, template" } },
        { kind: "add", text: { en: "A handler, waiting", bn: "একটা handler, অপেক্ষায়" } },
      ],
    },
    {
      title: { en: "First run: tasks change", bn: "প্রথম রান: টাস্ক বদলায়" },
      body: {
        en: "Each task calls a module. The module checks the desired state. Nothing exists yet, so both tasks report changed. The template task notifies the handler. Check mode reports it but writes nothing.",
        bn: "প্রতিটা task একটা module ডাকে। module কাঙ্ক্ষিত অবস্থা দেখে। কিছুই নেই, তাই দুটো task-ই changed জানায়। template task handler-কে notify করে। check mode জানায়, কিন্তু কিছু লেখে না।",
      },
      changed: [
        { kind: "add", text: { en: "file and template: changed", bn: "file ও template: changed" } },
        { kind: "change", text: { en: "Handler notified", bn: "handler নোটিফাই হয়েছে" } },
      ],
    },
    {
      title: { en: "Handler runs once", bn: "handler একবার চলে" },
      body: {
        en: "Handlers run after the tasks of the play. Notifying a handler many times still runs it once. The recap of a real run says ok=3 changed=3.",
        bn: "handler চলে play-এর task শেষ হওয়ার পর। বহুবার notify করলেও সে একবারই চলে। আসল রানের recap বলে ok=3 changed=3।",
      },
      changed: [
        { kind: "change", text: { en: "Handler ran: once", bn: "handler চলেছে: একবার" } },
        { kind: "add", text: { en: "Recap: ok=3 changed=3", bn: "সারাংশ: ok=3 changed=3" } },
      ],
    },
    {
      title: { en: "Second run: all ok", bn: "দ্বিতীয় রান: সব ok" },
      body: {
        en: "Same playbook, same state. Both modules find the desired state and do nothing: ok=2 changed=0. No task changed, so the handler stays silent. In check mode nothing was written, so it still reports changes.",
        bn: "একই playbook, একই অবস্থা। দুটো module কাঙ্ক্ষিত অবস্থা পেয়ে কিছু করে না: ok=2 changed=0। কোনো task বদলায়নি, তাই handler চুপ থাকে। check mode-এ কিছু লেখা হয়নি, তাই সে এখনও পরিবর্তন জানায়।",
      },
      changed: [
        { kind: "change", text: { en: "Tasks: ok, changed=0", bn: "টাস্ক: ok, changed=0" } },
        { kind: "change", text: { en: "Handler: not run", bn: "handler: চলেনি" } },
      ],
    },
    {
      title: { en: "Edit by hand", bn: "হাতে বদলান" },
      body: {
        en: "Someone edits out/qa.env by hand. It no longer matches the playbook. This is drift. Ansible has not run yet, so nothing has noticed.",
        bn: "কেউ out/qa.env হাতে বদলায়। এটা আর playbook-এর সঙ্গে মেলে না। একে বলে drift। Ansible এখনও চলেনি, তাই কেউ টের পায়নি।",
      },
      changed: [{ kind: "change", text: { en: "qa.env edited by hand", bn: "qa.env হাতে বদলানো" } }],
    },
    {
      title: { en: "Run finds the drift", bn: "রান drift ধরে" },
      body: {
        en: "The template task sees the difference and reports changed. A real run rewrites the file and runs the handler. Check mode only reports the drift and leaves the file edited.",
        bn: "template task পার্থক্য দেখে changed জানায়। আসল রান ফাইল আবার লেখে আর handler চালায়। check mode শুধু drift জানায়, ফাইল বদলানোই থাকে।",
      },
      changed: [
        { kind: "change", text: { en: "template: changed", bn: "template বদলেছে" } },
        { kind: "change", text: { en: "Real run: file repaired", bn: "আসল রান: ফাইল ঠিক হলো" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What an inventory and a play are", bn: "inventory আর play কী" }, step: 1 },
    { text: { en: "Why a second run changes nothing", bn: "দ্বিতীয় রানে কেন কিছু বদলায় না" }, step: 4 },
    { text: { en: "How a handler runs once, after a change", bn: "পরিবর্তনের পর handler কীভাবে একবার চলে" }, step: 3 },
    { text: { en: "How check mode finds drift", bn: "check mode কীভাবে drift ধরে" }, step: 6 },
  ],
  recap: {
    en: "A playbook states the desired state. The first run changes the host and fires the handler once. The second run reports ok=2 changed=0. Check mode reports changes and writes nothing.",
    bn: "playbook কাঙ্ক্ষিত অবস্থা বলে। প্রথম রান হোস্ট বদলায় আর handler একবার চালায়। দ্বিতীয় রান জানায় ok=2 changed=0। check mode পরিবর্তন জানায়, কিছু লেখে না।",
  },
};
