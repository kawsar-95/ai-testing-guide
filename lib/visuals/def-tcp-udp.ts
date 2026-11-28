import type { VisualDef } from "./defs.ts";

/** The text of the tcp-udp visual. */
export const DEF: VisualDef = {
  id: "tcp-udp",
  title: { en: "TCP and UDP", bn: "TCP আর UDP" },
  promise: {
    en: "Watch TCP shake hands and send lost data again, while UDP just sends. Then change the packet loss.",
    bn: "দেখুন TCP হ্যান্ডশেক করে আর হারানো ডেটা আবার পাঠায়, আর UDP শুধু পাঠায়। তারপর packet loss বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Letter or postcard", bn: "চিঠি নাকি পোস্টকার্ড" },
      body: {
        en: "TCP is the registered letter: it checks that the data arrives, in order. UDP is the postcard: cheap and quick, but nobody promises anything. Here, 10 packets are sent.",
        bn: "TCP হলো রেজিস্টার্ড চিঠি: সে দেখে ডেটা ক্রমানুসারে পৌঁছাল কিনা। UDP হলো পোস্টকার্ড: সস্তা আর দ্রুত, কিন্তু কোনো প্রতিশ্রুতি নেই। এখানে 10টি packet পাঠানো হয়।",
      },
      changed: [{ kind: "add", text: { en: "TCP and UDP, 10 packets", bn: "TCP আর UDP, 10টি packet" } }],
    },
    {
      title: { en: "TCP shakes hands", bn: "TCP হ্যান্ডশেক করে" },
      body: {
        en: "TCP first builds a connection with the three-way handshake: SYN, SYN+ACK, ACK. Each side picks a starting sequence number, and the other side confirms it.",
        bn: "TCP আগে থ্রি-ওয়ে হ্যান্ডশেক (three-way handshake) দিয়ে কানেকশন তৈরি করে: SYN, SYN+ACK, ACK। প্রতিটি পক্ষ একটি শুরুর সিকোয়েন্স নম্বর বেছে নেয়, আর অন্য পক্ষ সেটি নিশ্চিত করে।",
      },
      changed: [{ kind: "add", text: { en: "Three handshake messages", bn: "তিনটি হ্যান্ডশেক মেসেজ" } }, { kind: "change", text: { en: "UDP stays dim, no handshake", bn: "UDP ম্লান, হ্যান্ডশেক নেই" } }],
    },
    {
      title: { en: "TCP sends in order", bn: "TCP ক্রমানুসারে পাঠায়" },
      body: {
        en: "With the connection open, the data flows. TCP gives the program a reliable, in-order byte stream. Every packet has a sequence number.",
        bn: "কানেকশন খোলা হলে ডেটা চলে। TCP প্রোগ্রামকে একটি নির্ভরযোগ্য, ক্রমানুসারে চলা বাইট স্ট্রিম দেয়। প্রতিটি packet-এর একটি সিকোয়েন্স নম্বর থাকে।",
      },
      changed: [{ kind: "add", text: { en: "TCP lane: packets 1 to 10", bn: "TCP লেন: packet ১ থেকে ১০" } }],
    },
    {
      title: { en: "A packet is lost", bn: "একটি packet হারায়" },
      body: {
        en: "Some packets are lost on the way. Move the slider to change how many. TCP detects the loss with sequence numbers.",
        bn: "পথে কিছু packet হারায়। slider সরিয়ে কয়টা হারায় তা বদলান। TCP সিকোয়েন্স নম্বর দিয়ে হারানো packet ধরে।",
      },
      changed: [{ kind: "add", text: { en: "Slider: packet loss", bn: "স্লাইডার: প্যাকেট লস (packet loss)" } }, { kind: "change", text: { en: "Some TCP packets are lost", bn: "কিছু TCP packet হারায়" } }],
    },
    {
      title: { en: "TCP sends it again", bn: "TCP আবার পাঠায়" },
      body: {
        en: "TCP repairs a loss by sending the data again (retransmission). Every packet arrives, in order, at any loss you choose.",
        bn: "TCP ডেটা আবার পাঠিয়ে (retransmission) হারানো অংশ ঠিক করে। আপনি যে loss-ই বেছে নিন, প্রতিটি packet ক্রমানুসারে পৌঁছায়।",
      },
      changed: [{ kind: "change", text: { en: "Lost packets turn orange", bn: "হারানো packet কমলা হয়" } }, { kind: "add", text: { en: "TCP got all 10", bn: "TCP পেল সব 10টি" } }],
    },
    {
      title: { en: "UDP just sends", bn: "UDP শুধু পাঠায়" },
      body: {
        en: "UDP has no handshake and no window. A sender just sends a datagram. The same packets are lost on the way, and nothing sends them again.",
        bn: "UDP-তে কোনো হ্যান্ডশেক নেই, কোনো উইন্ডো নেই। সেন্ডার শুধু একটি ডেটাগ্রাম পাঠায়। একই packet পথে হারায়, আর কেউ সেগুলো আবার পাঠায় না।",
      },
      changed: [{ kind: "add", text: { en: "UDP lane, no handshake", bn: "UDP লেন, হ্যান্ডশেক নেই" } }, { kind: "change", text: { en: "Lost packets stay lost", bn: "হারানো packet হারানোই থাকে" } }],
    },
    {
      title: { en: "The gap stays", bn: "ফাঁক থেকে যায়" },
      body: {
        en: "UDP does not guarantee delivery, and that is its design. Move the slider: TCP always gets all 10, UDP gets fewer. A tester checks that the app copes with a lost message.",
        bn: "UDP ডেলিভারির নিশ্চয়তা দেয় না, এটাই এর নকশা। slider সরান: TCP সবসময় সব 10টি পায়, UDP কম পায়। টেস্টার দেখে অ্যাপ হারানো মেসেজ সামলাতে পারে কিনা।",
      },
      changed: [{ kind: "add", text: { en: "UDP gaps count", bn: "UDP ফাঁকের সংখ্যা" } }, { kind: "change", text: { en: "Both lanes react to the slider", bn: "দুটো লেনই slider-এ বদলায়" } }],
    },
  ],
  learn: [
    { text: { en: "How TCP and UDP differ", bn: "TCP আর UDP-এর তফাত" }, step: 0 },
    { text: { en: "What the three-way handshake does", bn: "থ্রি-ওয়ে হ্যান্ডশেক কী করে" }, step: 1 },
    { text: { en: "How TCP repairs a lost packet", bn: "TCP কীভাবে হারানো packet ঠিক করে" }, step: 4 },
    { text: { en: "Why UDP leaves a gap", bn: "UDP কেন ফাঁক রাখে" }, step: 6 },
  ],
  recap: {
    en: "TCP builds a connection and sends lost data again, so it is reliable and in order. UDP has no handshake and no repair, so a lost packet stays a gap.",
    bn: "TCP কানেকশন তৈরি করে আর হারানো ডেটা আবার পাঠায়, তাই সে নির্ভরযোগ্য ও ক্রমানুসারে। UDP-তে হ্যান্ডশেক নেই, মেরামত নেই, তাই হারানো packet ফাঁক হয়ে থাকে।",
  },
};
