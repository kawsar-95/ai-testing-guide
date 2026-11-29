import type { VisualDef } from "./defs.ts";

/** The text of the Kafka consumer-group visual. Offsets, the key's partition and the slider start are example numbers. */
export const DEF: VisualDef = {
  id: "kafka-consumer-group",
  title: { en: "Partitions split the reading", bn: "পার্টিশন পড়ার কাজ ভাগ করে" },
  promise: {
    en: "A topic with partitions is shared by a consumer group. Add consumers, see the limit, then lose a broker.",
    bn: "পার্টিশনসহ একটা topic একটা কনজিউমার গ্রুপ ভাগ করে নেয়। কনজিউমার যোগ করুন, সীমা দেখুন, তারপর একটা broker হারান।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Producer appends", bn: "প্রোডিউসার শেষে যোগ করে" },
      body: {
        en: "A producer writes a record at the end of a log. Nothing is changed or deleted. The record gets the next offset. Example numbers: each log holds 5 records, so the next offset is 5.",
        bn: "প্রোডিউসার একটা log-এর শেষে একটা record লেখে। কিছু বদলায় না, মোছেও না। record পায় পরের offset। উদাহরণ সংখ্যা: প্রতিটা log-এ 5টা record, তাই পরের offset 5।",
      },
      changed: [{ kind: "add", text: { en: "New record at offset 5", bn: "offset 5-এ নতুন record" } }],
    },
    {
      title: { en: "One partition gets it", bn: "একটা পার্টিশন পায়" },
      body: {
        en: "Kafka puts the event in one partition. Each partition is a separate log. Here, as an example, it lands in P1. The topic has 3 partitions, as in the page.",
        bn: "Kafka event-টা একটা partition-এ রাখে। প্রতিটা partition আলাদা log। উদাহরণ হিসেবে এখানে সেটা P1-এ যায়। পেজের মতো topic-এ 3টা partition।",
      },
      changed: [{ kind: "change", text: { en: "Record goes to P1", bn: "record যায় P1-এ" } }],
    },
    {
      title: { en: "Copies on brokers", bn: "ব্রোকারে কপি" },
      body: {
        en: "Each partition has copies on three brokers. Only the leader takes writes. Broker 1 leads P0, broker 2 leads P1, broker 3 leads P2. The followers copy from the leader.",
        bn: "প্রতিটা partition-এর কপি তিনটা broker-এ থাকে। শুধু leader লেখা নেয়। broker 1 P0-র, broker 2 P1-এর, broker 3 P2-এর leader। follower-রা leader থেকে কপি করে।",
      },
      changed: [{ kind: "add", text: { en: "Followers hold copies", bn: "follower-দের কাছে কপি" } }],
    },
    {
      title: { en: "Group splits partitions", bn: "গ্রুপ পার্টিশন ভাগ করে" },
      body: {
        en: "A consumer group is a team. Inside it, only one consumer reads a partition at a time. Use the slider (example start: 2 consumers) to see who reads which partition.",
        bn: "কনজিউমার গ্রুপ একটা দল। এর ভেতরে একসময়ে একটাই কনজিউমার একটা partition পড়ে। স্লাইডারে (উদাহরণ শুরু: 2 কনজিউমার) দেখুন কে কোনটা পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Consumer group, 2 consumers", bn: "কনজিউমার গ্রুপ, 2 জন" } }],
    },
    {
      title: { en: "Add consumers", bn: "কনজিউমার যোগ করুন" },
      body: {
        en: "To read faster, add consumers to the group. Slide up to 3: each consumer reads one partition, so three read at the same time.",
        bn: "দ্রুত পড়তে গ্রুপে কনজিউমার যোগ করুন। স্লাইডার 3-এ তুলুন: প্রতিটা কনজিউমার একটা partition পড়ে, তাই তিনজন একসাথে পড়ে।",
      },
      changed: [{ kind: "change", text: { en: "3 consumers: 1 partition each", bn: "3 জন: প্রত্যেকে 1টা partition" } }],
    },
    {
      title: { en: "Extra consumers idle", bn: "বাড়তি কনজিউমার অলস" },
      body: {
        en: "Only one consumer reads a partition, and there are 3 partitions. Slide to 4 or more: the extra consumers have nothing to read and sit idle. More consumers do not read faster.",
        bn: "একটা partition একটাই কনজিউমার পড়ে, আর partition 3টা। স্লাইডার 4 বা বেশি করুন: বাড়তি কনজিউমারদের পড়ার কিছু নেই, তারা অলস বসে থাকে। বেশি কনজিউমারে গতি বাড়ে না।",
      },
      changed: [{ kind: "add", text: { en: "Idle consumers, limit 3", bn: "অলস কনজিউমার, সীমা 3" } }],
    },
    {
      title: { en: "A broker stops", bn: "একটা ব্রোকার থামে" },
      body: {
        en: "Broker 2 sends no heartbeat for the session timeout (9 seconds by default). The controller fences it. P1 has no leader for a moment, but its followers still hold copies.",
        bn: "broker 2 session timeout (ডিফল্ট 9 সেকেন্ড) পর্যন্ত heartbeat পাঠায় না। controller সেটাকে fence করে। P1-এর কিছুক্ষণ leader নেই, কিন্তু follower-দের কাছে কপি আছে।",
      },
      changed: [{ kind: "change", text: { en: "Broker 2 fenced, P1 no leader", bn: "broker 2 fenced, P1-এর leader নেই" } }],
    },
    {
      title: { en: "New leader chosen", bn: "নতুন লিডার বাছাই" },
      body: {
        en: "The controller gives P1 a new leader. Here, as an example, it is broker 1. The group reads P1 again. With three copies, one lost broker loses no data.",
        bn: "controller P1-কে নতুন leader দেয়। উদাহরণ হিসেবে এখানে broker 1। গ্রুপ আবার P1 পড়ে। তিনটা কপি থাকায় একটা broker হারালে data হারায় না।",
      },
      changed: [{ kind: "change", text: { en: "Broker 1 leads P0 and P1", bn: "broker 1 P0 ও P1-এর leader" } }],
    },
  ],
  learn: [
    { text: { en: "Each partition is its own log", bn: "প্রতিটা partition নিজের আলাদা log" }, step: 1 },
    { text: { en: "Who leads and who copies", bn: "কে leader আর কে কপি করে" }, step: 2 },
    { text: { en: "One consumer per partition in a group", bn: "গ্রুপে একটা partition-এ একটা কনজিউমার" }, step: 3 },
    { text: { en: "Why extra consumers sit idle", bn: "বাড়তি কনজিউমার কেন অলস" }, step: 5 },
    { text: { en: "How a new leader takes over", bn: "নতুন leader কীভাবে দায়িত্ব নেয়" }, step: 7 },
  ],
  recap: {
    en: "A group reads faster with more consumers only up to the number of partitions. Here 3 partitions means the 4th consumer is idle. If a broker stops, the controller gives its partitions new leaders.",
    bn: "কনজিউমার বাড়ালে গ্রুপ শুধু partition-এর সংখ্যা পর্যন্ত দ্রুত পড়ে। এখানে 3টা partition, তাই চতুর্থ কনজিউমার অলস। broker থামলে controller তার partition-গুলোকে নতুন leader দেয়।",
  },
};
