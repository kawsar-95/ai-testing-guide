import type { VisualDef } from "./defs.ts";

/** The text of the Terraform plan / apply / state visual. */
export const DEF: VisualDef = {
  id: "terraform-plan-apply-state",
  title: { en: "Plan before you apply", bn: "apply-এর আগে plan দেখুন" },
  promise: {
    en: "Follow write, plan and apply, then edit the config and see the same plan command show different counts.",
    bn: "write, plan আর apply অনুসরণ করুন, তারপর config বদলান আর দেখুন একই plan command আলাদা সংখ্যা দেখায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Write the config", bn: "কনফিগ লিখুন" },
      body: {
        en: "The core workflow is write, plan, apply. You write a configuration that declares one resource, local_file.settings. The language is declarative: it describes the goal, not the steps.",
        bn: "মূল workflow হলো write, plan, apply। আপনি একটা configuration লেখেন, যা একটা resource ঘোষণা করে: local_file.settings। language-টা declarative: লক্ষ্য বলে, ধাপ নয়।",
      },
      changed: [{ kind: "add", text: { en: "Config: 1 resource block", bn: "কনফিগ: 1টা resource block" } }],
    },
    {
      title: { en: "Run terraform init", bn: "terraform init চালান" },
      body: {
        en: "terraform init prepares the working directory. It installs the provider hashicorp/local (v2.9.1 in the tutorial) and writes the lock file .terraform.lock.hcl. It is safe to run many times.",
        bn: "terraform init working directory প্রস্তুত করে। এটা provider hashicorp/local (টিউটোরিয়ালে v2.9.1) install করে আর lock file .terraform.lock.hcl লেখে। বারবার চালানো নিরাপদ।",
      },
      changed: [
        { kind: "add", text: { en: "Provider hashicorp/local installed", bn: "provider hashicorp/local ইনস্টল" } },
        { kind: "add", text: { en: "Lock file written", bn: "lock file লেখা হলো" } },
      ],
    },
    {
      title: { en: "Plan reads state", bn: "প্ল্যান স্টেট পড়ে" },
      body: {
        en: "terraform plan does a refresh: it updates the state from the real infrastructure. Then it compares the configuration to the state. Here the state is still empty, because nothing was created.",
        bn: "terraform plan একটা refresh করে: বাস্তব infrastructure থেকে state হালনাগাদ করে। তারপর configuration-কে state-এর সঙ্গে তুলনা করে। এখানে state এখনও ফাঁকা, কারণ কিছু তৈরি হয়নি।",
      },
      changed: [{ kind: "add", text: { en: "Refresh, then compare", bn: "refresh, তারপর তুলনা" } }],
    },
    {
      title: { en: "Plan lists changes", bn: "প্ল্যান পরিবর্তন দেখায়" },
      body: {
        en: "The plan proposes actions that make the real objects match the config. Config has 1 resource, state has 0. So the plan ends: 1 to add, 0 to change, 0 to destroy.",
        bn: "plan এমন কাজ প্রস্তাব করে, যাতে বাস্তব object config-এর সঙ্গে মেলে। config-এ 1টা resource, state-এ 0। তাই plan শেষ হয়: 1 to add, 0 to change, 0 to destroy।",
      },
      changed: [{ kind: "add", text: { en: "Plan: 1 to add", bn: "প্ল্যান: 1টা যোগ হবে" } }],
    },
    {
      title: { en: "Apply the plan", bn: "প্ল্যান প্রয়োগ করুন" },
      body: {
        en: "terraform apply runs the actions of the plan. Terraform creates the file out/qa.env and records the resource in the state. With a saved plan file it does not ask for approval.",
        bn: "terraform apply plan-এর কাজগুলো চালায়। Terraform out/qa.env ফাইল তৈরি করে আর resource-টা state-এ লিখে রাখে। saved plan file থাকলে সে অনুমোদন চায় না।",
      },
      changed: [
        { kind: "add", text: { en: "File out/qa.env created", bn: "ফাইল out/qa.env তৈরি" } },
        { kind: "add", text: { en: "State records the resource", bn: "state-এ resource লেখা হলো" } },
      ],
    },
    {
      title: { en: "Plan again", bn: "আবার প্ল্যান" },
      body: {
        en: "Run plan again. It refreshes and compares. No edit: No changes, nothing to do. Remove the block from the config with the switch: the state still has it, so the plan says 1 to destroy.",
        bn: "আবার plan চালান। সে refresh করে তুলনা করে। কোনো বদল না থাকলে: No changes, কিছু করার নেই। সুইচ দিয়ে config থেকে block সরান: state-এ এখনও আছে, তাই plan বলে 1 to destroy।",
      },
      changed: [{ kind: "change", text: { en: "Same command, new counts", bn: "একই command, নতুন সংখ্যা" } }],
    },
    {
      title: { en: "State is plain text", bn: "স্টেট সাধারণ টেক্সট" },
      body: {
        en: "By default the state is a local JSON file, terraform.tfstate. The tutorial found the file's content inside it in plain text. State and plan files can hold secrets: treat them as sensitive and keep them out of Git.",
        bn: "by default state একটা স্থানীয় JSON file, terraform.tfstate। টিউটোরিয়ালে ফাইলের content এর ভেতরে সাধারণ text-এ পাওয়া গেছে। state আর plan file-এ গোপন তথ্য থাকতে পারে: এগুলো সংবেদনশীল ধরুন, Git-এর বাইরে রাখুন।",
      },
      changed: [{ kind: "add", text: { en: "State holds content in plain text", bn: "state-এ content সাধারণ text-এ" } }],
    },
  ],
  learn: [
    { text: { en: "Plan compares the config to the state", bn: "plan config-কে state-এর সঙ্গে তুলনা করে" }, step: 2 },
    { text: { en: "What 1 to add, 0 to change, 0 to destroy means", bn: "1 to add, 0 to change, 0 to destroy-এর মানে" }, step: 3 },
    { text: { en: "Apply changes the real world and the state", bn: "apply বাস্তব জগৎ আর state বদলায়" }, step: 4 },
    { text: { en: "The same plan command gives different counts", bn: "একই plan command আলাদা সংখ্যা দেয়" }, step: 5 },
    { text: { en: "Why the state file is sensitive", bn: "state file কেন সংবেদনশীল" }, step: 6 },
  ],
  recap: {
    en: "Plan = the config compared to the refreshed state. First plan: 1 to add. After apply: No changes. Remove the block and the same command says 1 to destroy. The state is plain text, so keep it safe.",
    bn: "plan হলো config আর refresh করা state-এর তুলনা। প্রথম plan: 1 to add। apply-এর পর: No changes। block সরালে একই command বলে 1 to destroy। state সাধারণ text, তাই নিরাপদে রাখুন।",
  },
};
