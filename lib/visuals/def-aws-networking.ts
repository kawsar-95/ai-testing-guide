import type { VisualDef } from "./defs.ts";

/** The text of the AWS networking visual. Numbers: /16 = 65,536 and /28 = 16 (page); 251 = 256 - 5 reserved. */
export const DEF: VisualDef = {
  id: "aws-networking",
  title: { en: "Why this packet reaches the instance", bn: "এই প্যাকেট কেন ইনস্ট্যান্সে পৌঁছায়" },
  promise: {
    en: "Trace a packet from the internet to an instance, then close one gate and see where it stops.",
    bn: "ইন্টারনেট থেকে একটা ইনস্ট্যান্স পর্যন্ত প্যাকেটের পথ অনুসরণ করুন, তারপর একটা গেট বন্ধ করে দেখুন সে কোথায় থামে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A packet from the internet", bn: "ইন্টারনেট থেকে একটা প্যাকেট" },
      body: {
        en: "A client on the internet sends a packet to an instance in your VPC. Four settings decide if it arrives: the route, the public IP address, the network ACL and the security group.",
        bn: "ইন্টারনেটের একটা ক্লায়েন্ট আপনার VPC-র একটা ইনস্ট্যান্সে প্যাকেট পাঠায়। চারটা সেটিং ঠিক করে সে পৌঁছাবে কি না: রুট, পাবলিক IP অ্যাড্রেস, network ACL আর security group।",
      },
      changed: [{ kind: "add", text: { en: "A packet leaves the internet", bn: "ইন্টারনেট থেকে প্যাকেট বেরোয়" } }],
    },
    {
      title: { en: "The subnet and its addresses", bn: "সাবনেট আর তার অ্যাড্রেস" },
      body: {
        en: "The instance sits in a subnet, a range of IP addresses in the VPC. The subnet 10.0.0.0/24 has 256 addresses. AWS reserves 5, so 251 are usable. A /16 block has 65,536, a /28 has 16.",
        bn: "ইনস্ট্যান্স থাকে একটা সাবনেটে, যা VPC-র ভেতরের IP অ্যাড্রেসের একটা পরিসর। 10.0.0.0/24 সাবনেটে 256টা অ্যাড্রেস আছে। AWS 5টা রিজার্ভ রাখে, তাই 251টা ব্যবহার করা যায়। /16 ব্লকে 65,536, /28-এ 16।",
      },
      changed: [
        { kind: "add", text: { en: "Subnet 10.0.0.0/24: 256 addresses", bn: "সাবনেট 10.0.0.0/24: 256 অ্যাড্রেস" } },
        { kind: "change", text: { en: "Usable: 256 − 5 = 251", bn: "ব্যবহারযোগ্য: 256 − 5 = 251" } },
      ],
    },
    {
      title: { en: "The internet gateway", bn: "ইন্টারনেট গেটওয়ে" },
      body: {
        en: "An internet gateway connects the VPC to the internet. Attaching it does not make instances reachable by itself. The packet gets to the gateway, but three more things must be right.",
        bn: "ইন্টারনেট গেটওয়ে VPC-কে ইন্টারনেটের সঙ্গে যুক্ত করে। শুধু attach করলেই ইনস্ট্যান্স পৌঁছানোর যোগ্য হয় না। প্যাকেট গেটওয়ে পর্যন্ত আসে, কিন্তু আরও তিনটা জিনিস ঠিক থাকতে হবে।",
      },
      changed: [{ kind: "add", text: { en: "Internet gateway attached", bn: "ইন্টারনেট গেটওয়ে attach করা" } }],
    },
    {
      title: { en: "Gate 1: route table", bn: "গেট 1: রুট টেবিল" },
      body: {
        en: "The subnet's route table needs a route to the internet gateway, such as 0.0.0.0/0. With it the subnet is public. Without it the subnet is private and the packet stops. Try it.",
        bn: "সাবনেটের রুট টেবিলে internet gateway-এর একটা রুট লাগে, যেমন 0.0.0.0/0। থাকলে সাবনেট পাবলিক। না থাকলে সাবনেট প্রাইভেট, আর প্যাকেট থেমে যায়। চেষ্টা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Route to the gateway: public subnet", bn: "গেটওয়ের রুট: পাবলিক সাবনেট" } }],
    },
    {
      title: { en: "Gate 2: public IP", bn: "গেট 2: পাবলিক IP" },
      body: {
        en: "The instance needs a public IP address. By default an instance in a nondefault subnet has a private IPv4 address and no public one, so the internet cannot reach it.",
        bn: "ইনস্ট্যান্সের একটা পাবলিক IP অ্যাড্রেস লাগে। by default nondefault সাবনেটের ইনস্ট্যান্সের শুধু প্রাইভেট IPv4 অ্যাড্রেস থাকে, পাবলিক থাকে না, তাই ইন্টারনেট তাকে পায় না।",
      },
      changed: [{ kind: "add", text: { en: "Instance needs a public IP", bn: "ইনস্ট্যান্সের পাবলিক IP লাগে" } }],
    },
    {
      title: { en: "Gate 3: network ACL", bn: "গেট 3: network ACL" },
      body: {
        en: "A network ACL allows or denies traffic at the subnet edge. It checks rules from the lowest number, and the first match wins. It is stateless: replies are not allowed automatically.",
        bn: "network ACL সাবনেটের কিনারায় traffic অনুমতি দেয় বা আটকায়। সে সবচেয়ে কম নম্বরের নিয়ম থেকে যাচাই করে, প্রথম মিলই প্রয়োগ হয়। সে stateless: response নিজে থেকে অনুমতি পায় না।",
      },
      changed: [{ kind: "add", text: { en: "Network ACL at the subnet edge", bn: "সাবনেটের কিনারায় network ACL" } }],
    },
    {
      title: { en: "Gate 4: security group", bn: "গেট 4: security group" },
      body: {
        en: "The security group is the last check, on the instance. Only traffic its rules allow arrives. It is stateful, so the reply to an allowed request goes back. All four open: the packet arrives.",
        bn: "security group শেষ পরীক্ষা, ইনস্ট্যান্সের ওপর। তার নিয়ম যা অনুমতি দেয় শুধু সেই traffic পৌঁছায়। সে stateful, তাই অনুমতি পাওয়া অনুরোধের response ফিরে যায়। চারটা গেট খোলা থাকলে প্যাকেট পৌঁছায়।",
      },
      changed: [
        { kind: "add", text: { en: "Security group on the instance", bn: "ইনস্ট্যান্সে security group" } },
        { kind: "change", text: { en: "All 4 gates open: delivered", bn: "চারটা গেট খোলা: পৌঁছেছে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "An internet gateway alone is not enough", bn: "শুধু ইন্টারনেট গেটওয়ে যথেষ্ট নয়" }, step: 2 },
    { text: { en: "The 5 reserved addresses of a subnet", bn: "সাবনেটের 5টা রিজার্ভ অ্যাড্রেস" }, step: 1 },
    { text: { en: "A route to the gateway makes a subnet public", bn: "গেটওয়ের রুট সাবনেটকে পাবলিক করে" }, step: 3 },
    { text: { en: "Network ACL is stateless, security group is stateful", bn: "network ACL stateless, আর security group stateful" }, step: 5 },
    { text: { en: "Each gate is a separate switch", bn: "প্রতিটা গেট আলাদা একটা সুইচ" }, step: 6 },
  ],
  recap: {
    en: "A packet must pass the route, the public IP address, the network ACL and the security group, and it stops at the first closed gate. Each subnet loses 5 addresses. Block sizes run from 65,536 (/16) to 16 (/28).",
    bn: "প্যাকেটকে রুট, পাবলিক IP অ্যাড্রেস, network ACL আর security group পার হতে হয়, আর সে প্রথম বন্ধ গেটে থামে। প্রতিটা সাবনেট 5টা অ্যাড্রেস হারায়। ব্লকের আকার 65,536 (/16) থেকে 16 (/28) পর্যন্ত।",
  },
};
