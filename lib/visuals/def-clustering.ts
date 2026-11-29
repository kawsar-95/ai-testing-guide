import type { VisualDef } from "./defs.ts";

/** The text of the Clustering visual. */
export const DEF: VisualDef = {
  id: "clustering",
  title: { en: "Quorum stops split brain", bn: "কোরাম স্প্লিট ব্রেইন থামায়" },
  promise: {
    en: "Cut the network and see which side keeps the service. Change the cluster size to see when no side does.",
    bn: "নেটওয়ার্ক কেটে দিন আর দেখুন কোন পক্ষ সার্ভিস রাখে। ক্লাস্টারের আকার বদলে দেখুন কখন কেউ রাখে না।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Nodes send heartbeats", bn: "নোড হার্টবিট পাঠায়" },
      body: {
        en: "A cluster is a group of nodes that give one service. Each node sends heartbeats, so the cluster knows which nodes are alive. Here one node runs the service.",
        bn: "ক্লাস্টার হলো একদল নোড, যারা একটি সার্ভিস দেয়। প্রতিটি নোড হার্টবিট পাঠায়, তাই ক্লাস্টার জানে কোন নোড জীবিত। এখানে একটি নোড সার্ভিস চালায়।",
      },
      changed: [{ kind: "add", text: { en: "Nodes A, B, C…, one service", bn: "নোড A, B, C…, একটি সার্ভিস" } }, { kind: "add", text: { en: "Heartbeats on the link", bn: "লিংকে হার্টবিট" } }],
    },
    {
      title: { en: "One node fails", bn: "একটি নোড ফেইল করে" },
      body: {
        en: "The working node fails and another node takes its job: failover. Recovery is not always instant: Kubernetes waits 5 minutes by default before it asks for the first Pod eviction.",
        bn: "কাজ করা নোড ফেইল করে, আর অন্য নোড তার কাজ নেয়: ফেইলওভার। রিকভারি সবসময় সাথে সাথে হয় না: Kubernetes ডিফল্ট হিসেবে প্রথম Pod এভিকশন চাওয়ার আগে 5 মিনিট অপেক্ষা করে।",
      },
      changed: [{ kind: "change", text: { en: "Node A down, service on B", bn: "নোড A বন্ধ, সার্ভিস B-তে" } }, { kind: "add", text: { en: "Eviction wait: 5 min", bn: "এভিকশন অপেক্ষা: 5 min" } }],
    },
    {
      title: { en: "The network splits", bn: "নেটওয়ার্ক ভেঙে যায়" },
      body: {
        en: "A harder case: the network between the nodes breaks. Every node is alive, but each side cannot talk to the other. Both sides can start the service. This is split brain: two copies.",
        bn: "আরও কঠিন অবস্থা: নোডগুলোর মাঝের নেটওয়ার্ক ভেঙে যায়। সব নোড জীবিত, কিন্তু দুই পক্ষ কথা বলতে পারে না। দুই পক্ষই সার্ভিস শুরু করতে পারে। এটা স্প্লিট ব্রেইন: দুটি কপি।",
      },
      changed: [{ kind: "change", text: { en: "Link cut: two groups", bn: "লিংক কাটা: দুটি গোষ্ঠী" } }, { kind: "add", text: { en: "Service runs on both sides", bn: "দুই পক্ষেই সার্ভিস চলছে" } }],
    },
    {
      title: { en: "Count the majority", bn: "মেজরিটি গুনুন" },
      body: {
        en: "A group has quorum when it holds a majority of the nodes: floor(N/2)+1. In the page's 5-node example, the split gives 3 and 2 nodes. Only the 3 have quorum.",
        bn: "কোনো গোষ্ঠীর হাতে নোডের মেজরিটি থাকলে তার কোরাম আছে: floor(N/2)+1। পেজের 5 নোডের উদাহরণে ভাগ হয় 3 আর 2। শুধু 3 নোডের কোরাম আছে।",
      },
      changed: [{ kind: "add", text: { en: "Count: nodes per side", bn: "গণনা: প্রতি পক্ষে নোড" } }, { kind: "add", text: { en: "Quorum: yes or no", bn: "কোরাম: আছে বা নেই" } }],
    },
    {
      title: { en: "The minority stops", bn: "সংখ্যালঘু থেমে যায়" },
      body: {
        en: "Quorum stops the service from starting on more nodes than wanted. The side with 2 of 5 does not start it. Slide to 6 nodes: a 3 and 3 split leaves no quorum, and Pacemaker stops all resources.",
        bn: "কোরাম সার্ভিসকে চাওয়ার চেয়ে বেশি নোডে শুরু হতে দেয় না। 5-এর মধ্যে 2 নোডের পক্ষ সার্ভিস শুরু করে না। 6 নোডে স্লাইড করুন: 3 আর 3 হলে কোরাম থাকে না, আর Pacemaker সব রিসোর্স বন্ধ করে।",
      },
      changed: [{ kind: "change", text: { en: "5 nodes: one copy runs", bn: "5 নোড: একটি কপি চলে" } }, { kind: "change", text: { en: "6 nodes, 3 and 3: none", bn: "6 নোড, 3 আর 3: কেউ না" } }],
    },
    {
      title: { en: "Fencing cuts power", bn: "ফেন্সিং পাওয়ার কাটে" },
      body: {
        en: "Fencing (STONITH) makes sure a node is really offline before another node uses the data. A common way is to cut the power of the host. Here the minority nodes are powered off.",
        bn: "ফেন্সিং (STONITH) নিশ্চিত করে যে অন্য নোড ডেটা ব্যবহার করার আগে ওই নোড সত্যিই অফলাইন। সাধারণ উপায় হলো হোস্টের পাওয়ার কেটে দেওয়া। এখানে সংখ্যালঘু নোডের পাওয়ার কাটা হয়।",
      },
      changed: [{ kind: "add", text: { en: "Fencing on: power cut", bn: "ফেন্সিং চালু: পাওয়ার কাটা" } }, { kind: "change", text: { en: "Other side confirmed off", bn: "অন্য পক্ষ বন্ধ নিশ্চিত" } }],
    },
    {
      title: { en: "Break it: fencing off", bn: "ভাঙুন: ফেন্সিং বন্ধ" },
      body: {
        en: "Fencing is on by default. Turn it off and the cluster pretends that failed nodes are safely off. Both sides may use the data, and the damage can be data corruption. These are teaching numbers, not measured.",
        bn: "ফেন্সিং ডিফল্ট হিসেবে চালু থাকে। বন্ধ করলে ক্লাস্টার ভান করে যেন ফেইল হওয়া নোড নিরাপদে বন্ধ। দুই পক্ষই ডেটা ব্যবহার করতে পারে, ক্ষতি হতে পারে ডেটা করাপশন। এগুলো শেখার সংখ্যা, মাপা নয়।",
      },
      changed: [{ kind: "change", text: { en: "Fencing off: two copies", bn: "ফেন্সিং বন্ধ: দুটি কপি" } }, { kind: "add", text: { en: "Risk: data corruption", bn: "ঝুঁকি: ডেটা করাপশন" } }],
    },
  ],
  learn: [
    { text: { en: "What a heartbeat tells the cluster", bn: "হার্টবিট ক্লাস্টারকে কী জানায়" }, step: 0 },
    { text: { en: "Why recovery is not instant", bn: "রিকভারি কেন সাথে সাথে হয় না" }, step: 1 },
    { text: { en: "What split brain is", bn: "স্প্লিট ব্রেইন কী" }, step: 2 },
    { text: { en: "How quorum picks one side", bn: "কোরাম কীভাবে এক পক্ষ বাছে" }, step: 4 },
    { text: { en: "What fencing adds to quorum", bn: "কোরামের সাথে ফেন্সিং কী যোগ করে" }, step: 5 },
  ],
  recap: {
    en: "Quorum is a majority of the nodes: 5 nodes split 3 and 2, so one side keeps the service; 6 nodes split 3 and 3, so none does. Fencing makes sure the other node is really off.",
    bn: "কোরাম হলো নোডের মেজরিটি: 5 নোড ভেঙে 3 আর 2 হলে এক পক্ষ সার্ভিস রাখে; 6 নোড ভেঙে 3 আর 3 হলে কেউ রাখে না। ফেন্সিং নিশ্চিত করে অন্য নোড সত্যিই বন্ধ।",
  },
};
