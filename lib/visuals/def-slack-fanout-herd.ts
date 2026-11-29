import type { VisualDef } from "./defs.ts";

/** The text of the Slack fan-out visual. Member and client counts are example numbers. */
export const DEF: VisualDef = {
  id: "slack-fanout-herd",
  title: { en: "One message, many sockets", bn: "একটা মেসেজ, অনেক সকেট" },
  promise: {
    en: "A message fans out through the channel server to gateway sockets, then an outage shows a thundering herd.",
    bn: "একটা মেসেজ channel server হয়ে gateway সকেটে ছড়ায়, তারপর একটা outage-এ thundering herd দেখা যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Send over HTTP", bn: "HTTP দিয়ে পাঠান" },
      body: {
        en: "You type a line in a channel. The app sends it to the chat service over normal HTTP. This is the web API, the letter.",
        bn: "আপনি চ্যানেলে একটা লাইন লেখেন। অ্যাপ সাধারণ HTTP দিয়ে সেটা chat service-এ পাঠায়। এটা web API, মানে চিঠি।",
      },
      changed: [{ kind: "add", text: { en: "HTTP call to the chat service", bn: "chat service-এ HTTP কল" } }],
    },
    {
      title: { en: "Save in database first", bn: "আগে ডেটাবেসে সেভ" },
      body: {
        en: "The chat service saves the message in the database first, then passes it on. One message makes one write, however many readers there are.",
        bn: "chat service আগে মেসেজটা ডেটাবেসে সেভ করে, তারপর সামনে পাঠায়। কতজন পাঠক আছে তাতে কিছু আসে যায় না: একটা মেসেজে একটাই লেখা।",
      },
      changed: [{ kind: "add", text: { en: "Database writes: 1", bn: "ডেটাবেসে লেখা: 1" } }],
    },
    {
      title: { en: "Channel server forwards", bn: "Channel server পাঠায়" },
      body: {
        en: "A channel server knows which gateways follow this channel. It forwards the message to each of those gateways.",
        bn: "channel server জানে কোন gateway এই চ্যানেল অনুসরণ করে। সে মেসেজটা প্রতিটি gateway-তে পাঠিয়ে দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Channel server to gateways", bn: "channel server থেকে gateway-তে" } }],
    },
    {
      title: { en: "Gateways push by WebSocket", bn: "Gateway WebSocket-এ পুশ করে" },
      body: {
        en: "Each gateway pushes the message down open WebSocket lines to the other members. Drag the slider: pushes follow the member count, the write stays 1. Example numbers.",
        bn: "প্রতিটি gateway খোলা WebSocket লাইনে বাকি সদস্যদের মেসেজ পুশ করে। স্লাইডার টানুন: পুশ সদস্য-সংখ্যার সাথে বাড়ে, লেখা থাকে 1। উদাহরণের সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Pushes: members − 1", bn: "পুশ: সদস্য − 1" } },
        { kind: "change", text: { en: "Database writes still 1", bn: "ডেটাবেসে লেখা এখনও 1" } },
      ],
    },
    {
      title: { en: "Typing signal skips database", bn: "টাইপিং সিগন্যাল ডেটাবেস এড়ায়" },
      body: {
        en: "A typing signal is a transient event. The system passes it to the online members but never saves it, so database writes stay at 1.",
        bn: "টাইপিং সিগন্যাল একটা transient event। সিস্টেম সেটা অনলাইন সদস্যদের কাছে পাঠায়, কিন্তু কখনো সেভ করে না, তাই ডেটাবেসে লেখা 1-ই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Typing: 0 database writes", bn: "টাইপিং: ডেটাবেসে 0 লেখা" } }],
    },
    {
      title: { en: "Outage drops sockets", bn: "Outage-এ সকেট ছিঁড়ে" },
      body: {
        en: "Now an outage cuts the gateways. Every open WebSocket drops at once. Example numbers: 10000 clients are offline.",
        bn: "এবার একটা outage gateway-গুলো কেটে দেয়। প্রতিটি খোলা WebSocket একসাথে ছিঁড়ে যায়। উদাহরণের সংখ্যা: 10000 ক্লায়েন্ট অফলাইন।",
      },
      changed: [{ kind: "change", text: { en: "Clients offline: 10000", bn: "অফলাইন ক্লায়েন্ট: 10000" } }],
    },
    {
      title: { en: "Everyone reconnects at once", bn: "সবাই একসাথে ফেরে" },
      body: {
        en: "All clients reconnect together: a thundering herd. Without jitter, 10000 clients in 1 s is 10000 per second. Jitter spreads them over 60 s: 167 per second. Example numbers.",
        bn: "সব ক্লায়েন্ট একসাথে আবার যুক্ত হয়: এটাই thundering herd। জিটার ছাড়া 1 s-এ 10000 ক্লায়েন্ট মানে প্রতি সেকেন্ডে 10000। জিটার 60 s-এ ছড়ালে 167। উদাহরণের সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Reconnects per second", bn: "প্রতি সেকেন্ডে পুনরায় যুক্ত" } },
        { kind: "change", text: { en: "Jitter flattens the spike", bn: "জিটার স্পাইক সমান করে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "One database write, many pushes", bn: "একটা ডেটাবেস লেখা, অনেক পুশ" }, step: 3 },
    { text: { en: "Typing signals are not saved", bn: "টাইপিং সিগন্যাল সেভ হয় না" }, step: 4 },
    { text: { en: "What a thundering herd is", bn: "thundering herd কী" }, step: 6 },
    { text: { en: "How jitter flattens the reconnect spike", bn: "জিটার কীভাবে reconnect স্পাইক সমান করে" }, step: 6 },
  ],
  recap: {
    en: "One message makes one database write and one push for each other member. A typing signal makes none. After an outage, jitter spreads the reconnects. The counts are example numbers.",
    bn: "একটা মেসেজে ডেটাবেসে একটাই লেখা হয়, আর বাকি প্রতিটি সদস্যের জন্য একটা পুশ। টাইপিং সিগন্যালে কোনো লেখা নেই। outage-এর পর জিটার reconnect-গুলো ছড়িয়ে দেয়। সংখ্যাগুলো উদাহরণ।",
  },
};
