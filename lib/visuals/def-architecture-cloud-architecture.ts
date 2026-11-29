import type { VisualDef } from "./defs.ts";

/** The text of the cloud-architecture visual. */
export const DEF: VisualDef = {
  id: "architecture-cloud-architecture",
  title: { en: "Cloud building blocks, exposed or not", bn: "ক্লাউডের বিল্ডিং ব্লক, খোলা না বন্ধ" },
  promise: {
    en: "Stack the building blocks of an LMS and see which parts the internet can reach.",
    bn: "একটা LMS-এর বিল্ডিং ব্লক সাজান আর দেখুন ইন্টারনেট কোন অংশগুলোতে পৌঁছাতে পারে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Draw a private network", bn: "প্রাইভেট নেটওয়ার্ক আঁকুন" },
      body: {
        en: "Start with a VPC: your own isolated network in the cloud. It has a public subnet with a direct route to the internet, and a private subnet without one.",
        bn: "শুরু করুন একটা VPC দিয়ে: ক্লাউডে আপনার নিজের আলাদা নেটওয়ার্ক। তাতে আছে ইন্টারনেটে সরাসরি রুটওয়ালা পাবলিক সাবনেট, আর রুট ছাড়া প্রাইভেট সাবনেট।",
      },
      changed: [{ kind: "add", text: { en: "VPC: public and private subnet", bn: "VPC: পাবলিক ও প্রাইভেট সাবনেট" } }],
    },
    {
      title: { en: "Load balancer in public", bn: "পাবলিক সাবনেটে লোড ব্যালান্সার" },
      body: {
        en: "Put the load balancer in the public subnet. It is the only part that faces the internet. The tester reaches it, and it answers.",
        bn: "লোড ব্যালান্সারকে পাবলিক সাবনেটে রাখুন। ইন্টারনেটের মুখোমুখি শুধু এটাই। টেস্টার এতে পৌঁছায়, আর এটা সাড়া দেয়।",
      },
      changed: [
        { kind: "add", text: { en: "Load balancer, public subnet", bn: "লোড ব্যালান্সার, পাবলিক সাবনেট" } },
        { kind: "change", text: { en: "Reachable hosts: 1", bn: "পৌঁছানো হোস্ট: 1" } },
      ],
    },
    {
      title: { en: "App servers in private", bn: "প্রাইভেট সাবনেটে অ্যাপ সার্ভার" },
      body: {
        en: "App servers sit in the private subnet. The internet has no direct route to them. Requests arrive only through the load balancer. Two servers is an example number.",
        bn: "অ্যাপ সার্ভার থাকে প্রাইভেট সাবনেটে। ইন্টারনেট থেকে সরাসরি রুট নেই। অনুরোধ আসে শুধু লোড ব্যালান্সার দিয়ে। দুটো সার্ভার একটা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "2 app servers (example)", bn: "2টা অ্যাপ সার্ভার (উদাহরণ)" } }],
    },
    {
      title: { en: "Add a managed database", bn: "ম্যানেজড ডেটাবেস যোগ করুন" },
      body: {
        en: "A managed database, such as Amazon RDS, handles backups, patching, failure detection and recovery for you. It goes in the private subnet. Use the switch to move it.",
        bn: "Amazon RDS-এর মতো ম্যানেজড ডেটাবেস আপনার হয়ে ব্যাকআপ, প্যাচিং, ব্যর্থতা ধরা আর রিকভারি করে। এটা যায় প্রাইভেট সাবনেটে। সুইচ দিয়ে সরিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Managed database, private subnet", bn: "ম্যানেজড ডেটাবেস, প্রাইভেট সাবনেট" } }],
    },
    {
      title: { en: "Secrets and monitoring", bn: "সিক্রেট আর মনিটরিং" },
      body: {
        en: "A secrets store gives credentials to the app at run time, so none are in the code. Monitoring watches the parts and sends an alarm when a metric crosses a limit.",
        bn: "সিক্রেট স্টোর রান করার সময় অ্যাপকে ক্রেডেনশিয়াল দেয়, তাই কোডে কিছু থাকে না। মনিটরিং অংশগুলো দেখে, আর কোনো মেট্রিক সীমা পার করলে অ্যালার্ম পাঠায়।",
      },
      changed: [
        { kind: "add", text: { en: "Secrets store and monitoring", bn: "সিক্রেট স্টোর ও মনিটরিং" } },
        { kind: "change", text: { en: "Secrets in repo: 0", bn: "রিপোতে সিক্রেট: 0" } },
      ],
    },
    {
      title: { en: "Load test, servers scale", bn: "লোড টেস্ট, সার্ভার বাড়ে" },
      body: {
        en: "Run a load test. Auto scaling starts new servers when demand goes up. Example numbers: 2 servers at idle, plus 1 for each 500 req/s above 1000. At 2000 req/s that is 4.",
        bn: "একটা লোড টেস্ট চালান। চাহিদা বাড়লে অটো স্কেলিং নতুন সার্ভার চালু করে। উদাহরণ সংখ্যা: নিষ্ক্রিয় অবস্থায় 2টা, 1000 req/s-এর ওপরে প্রতি 500 req/s-এ আরও 1টা। 2000 req/s-এ হয় 4টা।",
      },
      changed: [
        { kind: "change", text: { en: "Servers: 2 to 4 (example)", bn: "সার্ভার: 2 থেকে 4 (উদাহরণ)" } },
        { kind: "add", text: { en: "Alarm on high load", bn: "বেশি লোডে অ্যালার্ম" } },
      ],
    },
    {
      title: { en: "Probe from outside", bn: "বাইরে থেকে পরীক্ষা করুন" },
      body: {
        en: "The tester tries to connect straight to the database from the internet. In the private subnet there is no route, so it fails. Switch the database to public and it connects.",
        bn: "টেস্টার ইন্টারনেট থেকে সরাসরি ডেটাবেসে কানেক্ট করার চেষ্টা করে। প্রাইভেট সাবনেটে রুট নেই, তাই ব্যর্থ হয়। ডেটাবেস পাবলিক করলে কানেক্ট হয়ে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Direct connection attempt", bn: "সরাসরি কানেকশনের চেষ্টা" } }, { kind: "change", text: { en: "Works only if public", bn: "শুধু পাবলিক হলে চলে" } }],
    },
  ],
  learn: [
    { text: { en: "Public vs private subnet", bn: "পাবলিক বনাম প্রাইভেট সাবনেট" }, step: 0 },
    { text: { en: "Only the load balancer faces the internet", bn: "ইন্টারনেটের মুখোমুখি শুধু লোড ব্যালান্সার" }, step: 2 },
    { text: { en: "What a managed database does for you", bn: "ম্যানেজড ডেটাবেস আপনার জন্য কী করে" }, step: 3 },
    { text: { en: "Why secrets stay out of the repo", bn: "রিপো থেকে সিক্রেট কেন দূরে রাখি" }, step: 4 },
    { text: { en: "How to test network exposure", bn: "নেটওয়ার্ক এক্সপোজার কীভাবে পরীক্ষা করবেন" }, step: 6 },
  ],
  recap: {
    en: "Keep the database and app servers in private subnets and expose only the load balancer. A direct connection to the database must fail from the internet. Server counts here are example numbers.",
    bn: "ডেটাবেস আর অ্যাপ সার্ভার প্রাইভেট সাবনেটে রাখুন, বাইরে খোলা রাখুন শুধু লোড ব্যালান্সার। ইন্টারনেট থেকে ডেটাবেসে সরাসরি কানেকশন ব্যর্থ হওয়া উচিত। সার্ভারের সংখ্যা এখানে উদাহরণ।",
  },
};
