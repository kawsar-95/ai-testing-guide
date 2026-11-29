import type { VisualDef } from "./defs.ts";

/** The text of the AWS compute and storage visual. The rates and hours are example numbers. */
export const DEF: VisualDef = {
  id: "aws-compute-storage",
  title: { en: "The instance states that cost money", bn: "যে ইনস্ট্যান্স state-এ খরচ হয়" },
  promise: {
    en: "Move an EC2 instance through its states and watch the compute meter and the disk meter start and stop.",
    bn: "একটা EC2 ইনস্ট্যান্সকে তার state-গুলোর ভেতর দিয়ে নিন আর দেখুন কম্পিউট মিটার ও ডিস্ক মিটার কখন চলে, কখন থামে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Launch: pending", bn: "চালু: pending" },
      body: {
        en: "You launch an instance. Its first state is pending: the instance is preparing to run, and it is not billed. The EBS root volume is attached.",
        bn: "আপনি একটা ইনস্ট্যান্স চালু করেন। তার প্রথম state pending: ইনস্ট্যান্স চলার প্রস্তুতি নিচ্ছে, আর এর জন্য বিল হয় না। EBS root volume লাগানো থাকে।",
      },
      changed: [
        { kind: "add", text: { en: "State pending, not billed", bn: "state pending, বিল নেই" } },
        { kind: "add", text: { en: "EBS root volume attached", bn: "EBS root volume লাগানো" } },
      ],
    },
    {
      title: { en: "Running: compute billed", bn: "running: কম্পিউটের বিল" },
      body: {
        en: "In running, the instance is billed for each second, even if it sits idle. Example numbers: 10 hours at $0.02 an hour is $0.20.",
        bn: "running state-এ ইনস্ট্যান্সের বিল হয় প্রতি সেকেন্ডের জন্য, বসে থাকলেও। নমুনা সংখ্যা: ঘণ্টায় $0.02 হারে 10 ঘণ্টায় $0.20।",
      },
      changed: [
        { kind: "add", text: { en: "Compute meter on", bn: "কম্পিউট মিটার চালু" } },
        { kind: "change", text: { en: "Compute: $0.20 (example)", bn: "কম্পিউট: $0.20 (নমুনা)" } },
      ],
    },
    {
      title: { en: "Stop it", bn: "বন্ধ করুন" },
      body: {
        en: "You stop the instance. It passes through stopping, which is not billed. The compute meter halts at $0.20.",
        bn: "আপনি ইনস্ট্যান্স stop করেন। সে stopping state-এর ভেতর দিয়ে যায়, যার জন্য বিল হয় না। কম্পিউট মিটার $0.20-তে থেমে যায়।",
      },
      changed: [{ kind: "change", text: { en: "stopping: not billed", bn: "stopping: বিল নেই" } }],
    },
    {
      title: { en: "Stopped: disk still billed", bn: "stopped: ডিস্কের বিল চলে" },
      body: {
        en: "A stopped instance is not billed for usage, but charges are incurred for the storage of any EBS volumes. Move the slider: the disk meter climbs, compute stays flat. Example rate: 50 GB at $0.08 per GB-month.",
        bn: "stopped ইনস্ট্যান্সের ব্যবহারের বিল হয় না, কিন্তু যেকোনো EBS volume-এর storage-এর জন্য খরচ হয়। স্লাইডার সরান: ডিস্ক মিটার বাড়ে, কম্পিউট একই থাকে। নমুনা হার: 50 GB, প্রতি GB-মাসে $0.08।",
      },
      changed: [
        { kind: "add", text: { en: "Slider: hours stopped", bn: "স্লাইডার: বন্ধ থাকার ঘণ্টা" } },
        { kind: "change", text: { en: "Disk meter keeps climbing", bn: "ডিস্ক মিটার বাড়তেই থাকে" } },
      ],
    },
    {
      title: { en: "Start again", bn: "আবার চালু" },
      body: {
        en: "You start the instance and it is running again, so compute is billed again. The volume never stopped billing. Example numbers: 10 more hours add $0.20.",
        bn: "আপনি ইনস্ট্যান্স start করেন, সে আবার running, তাই কম্পিউটের বিল আবার চলে। volume-এর বিল কখনো থামেনি। নমুনা সংখ্যা: আরও 10 ঘণ্টায় $0.20 যোগ হয়।",
      },
      changed: [
        { kind: "change", text: { en: "Compute meter on again", bn: "কম্পিউট মিটার আবার চালু" } },
        { kind: "change", text: { en: "Compute: $0.40 (example)", bn: "কম্পিউট: $0.40 (নমুনা)" } },
      ],
    },
    {
      title: { en: "Hibernate keeps RAM", bn: "হাইবারনেট: RAM থাকে" },
      body: {
        en: "Hibernate saves the contents of memory (RAM) to the EBS root volume. If you hibernate an instance, you are billed while it is in the stopping state.",
        bn: "হাইবারনেট করলে মেমরির (RAM) বিষয়বস্তু EBS root volume-এ সেভ হয়। আপনি ইনস্ট্যান্স hibernate করলে stopping state-এ থাকার সময় বিল হয়।",
      },
      changed: [
        { kind: "add", text: { en: "RAM saved to root volume", bn: "RAM root volume-এ সেভ" } },
        { kind: "change", text: { en: "stopping billed (hibernate)", bn: "stopping-এ বিল (hibernate)" } },
      ],
    },
    {
      title: { en: "Terminate: instance gone", bn: "terminate: ইনস্ট্যান্স শেষ" },
      body: {
        en: "Terminating is permanent: you cannot recover the instance, and it is not billed. By default the root volume is deleted (DeleteOnTermination), so the disk meter stops too.",
        bn: "terminate স্থায়ী: ইনস্ট্যান্স ফিরে পাওয়া যায় না, আর এর বিল হয় না। by default root volume মুছে যায় (DeleteOnTermination), তাই ডিস্ক মিটারও থামে।",
      },
      changed: [
        { kind: "change", text: { en: "State terminated, not billed", bn: "state terminated, বিল নেই" } },
        { kind: "change", text: { en: "Root volume deleted", bn: "root volume মুছে গেছে" } },
      ],
    },
    {
      title: { en: "Break it: kept volume", bn: "ভুল: রাখা volume" },
      body: {
        en: "Other EBS volumes are preserved by default. A volume kept after the terminate keeps billing with no instance at all, until you delete it. Example: the same hours again.",
        bn: "অন্য EBS volume by default থেকে যায়। terminate-এর পর রাখা volume কোনো ইনস্ট্যান্স ছাড়াই বিল ঘটাতে থাকে, যতক্ষণ না আপনি মোছেন। নমুনা: আবার একই ঘণ্টা।",
      },
      changed: [
        { kind: "add", text: { en: "Volume kept, no instance", bn: "volume আছে, ইনস্ট্যান্স নেই" } },
        { kind: "change", text: { en: "Disk meter still climbing", bn: "ডিস্ক মিটার এখনো বাড়ছে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Which instance states are billed", bn: "কোন ইনস্ট্যান্স state-এ বিল হয়" }, step: 1 },
    { text: { en: "Why a stop does not end all cost", bn: "stop করলে কেন সব খরচ থামে না" }, step: 3 },
    { text: { en: "What hibernate saves", bn: "হাইবারনেট কী সেভ করে" }, step: 5 },
    { text: { en: "What a terminate deletes by default", bn: "terminate by default কী মোছে" }, step: 6 },
    { text: { en: "How a forgotten volume keeps costing", bn: "ভুলে যাওয়া volume কীভাবে খরচ ঘটায়" }, step: 7 },
  ],
  recap: {
    en: "Only running is billed (and stopping, if you hibernate). EBS volumes cost money in every state, until the volume is deleted. The rates and hours are example numbers.",
    bn: "শুধু running state-এ বিল হয় (আর hibernate করলে stopping-এও)। volume মুছে না ফেলা পর্যন্ত প্রতিটা state-এ EBS volume-এর খরচ হয়। হার আর ঘণ্টাগুলো নমুনা সংখ্যা।",
  },
};
