import type { VisualDef } from "./defs.ts";

/** The text of the order-book visual. The prices, sizes and ticket numbers are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "stock-order-book-match",
  title: { en: "An order meets the order book", bn: "একটা অর্ডার অর্ডার বুকের সঙ্গে মেলে" },
  promise: {
    en: "Follow one buy order to a ticket number and the order book, then move its price to see it rest or trade.",
    bn: "একটা কেনার অর্ডারকে টিকিট নম্বর আর অর্ডার বুক পর্যন্ত অনুসরণ করুন, তারপর দাম বদলে দেখুন সেটা অপেক্ষা করে নাকি ট্রেড হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Broker sends order", bn: "ব্রোকার অর্ডার পাঠায়" },
      body: {
        en: "You tap buy. The broker sends the exchange a buy limit order: 10 shares at the price you pick. Sizes and prices here are example numbers.",
        bn: "আপনি কেনা চাপেন। ব্রোকার এক্সচেঞ্জে একটা buy limit অর্ডার পাঠায়: আপনার বাছা দামে 10টা শেয়ার। এখানকার দাম আর সংখ্যা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Buy limit order, 10 shares", bn: "buy limit অর্ডার, 10 শেয়ার" } }],
    },
    {
      title: { en: "Gateway checks it", bn: "গেটওয়ে যাচাই করে" },
      body: {
        en: "The gateway is the front door. Its risk manager checks that the user has enough funds before the order gets a place in line.",
        bn: "গেটওয়ে হলো সামনের দরজা। এর risk manager দেখে ব্যবহারকারীর যথেষ্ট ফান্ড আছে কি না, তারপর অর্ডার লাইনে জায়গা পায়।",
      },
      changed: [{ kind: "add", text: { en: "Funds checked by risk manager", bn: "risk manager ফান্ড দেখেছে" } }],
    },
    {
      title: { en: "Ticket number stamped", bn: "টিকিট নম্বর বসে" },
      body: {
        en: "The order manager gives the order a sequence number that always goes up, like a bakery ticket. Earlier tickets are served first. Ticket 1042 is an example number.",
        bn: "order manager অর্ডারকে একটা sequence number দেয় যা শুধু বাড়ে, বেকারির টিকিটের মতো। আগের টিকিট আগে সেবা পায়। 1042 নমুনা নম্বর।",
      },
      changed: [{ kind: "add", text: { en: "Sequence number 1042", bn: "সিকোয়েন্স নম্বর 1042" } }],
    },
    {
      title: { en: "Price meets the book", bn: "দাম বইয়ের সঙ্গে মেলে" },
      body: {
        en: "The matching engine keeps the book in memory: buys from the highest price down, sells from the lowest up. It compares the buy price with the best sell price.",
        bn: "matching engine বুকটা মেমরিতে রাখে: কেনা সবচেয়ে বেশি দাম থেকে নিচে, বেচা সবচেয়ে কম দাম থেকে ওপরে। সে কেনার দামকে সেরা বেচার দামের সঙ্গে তুলনা করে।",
      },
      changed: [{ kind: "add", text: { en: "Book: buys 99, 98; sells 101, 102", bn: "বুক: কেনা 99, 98; বেচা 101, 102" } }, { kind: "add", text: { en: "Spread 2", bn: "স্প্রেড 2" } }],
    },
    {
      title: { en: "Trade or rest", bn: "ট্রেড বা অপেক্ষা" },
      body: {
        en: "If the buy price is equal to or higher than the sell price, the engine trades at once, cheapest sell first. If not, the order waits in the book behind older orders at its price.",
        bn: "কেনার দাম বেচার দামের সমান বা বেশি হলে engine সঙ্গে সঙ্গে ট্রেড করে, সবচেয়ে সস্তা বেচা আগে। না হলে অর্ডার নিজের দামে পুরোনো অর্ডারের পেছনে বুকে অপেক্ষা করে।",
      },
      changed: [{ kind: "change", text: { en: "Price at or above best sell: trade", bn: "সেরা বেচার সমান বা ওপরে: ট্রেড" } }, { kind: "change", text: { en: "Below best sell: rests", bn: "সেরা বেচার নিচে: অপেক্ষা" } }],
    },
    {
      title: { en: "Spread moves", bn: "স্প্রেড সরে যায়" },
      body: {
        en: "The spread is the gap between the best buy and the best sell. A resting order can narrow it. A trade that clears a price level can widen it. Closed orders go to the trade history.",
        bn: "স্প্রেড হলো সেরা কেনা আর সেরা বেচার মধ্যে ফাঁক। অপেক্ষারত অর্ডার ফাঁক কমাতে পারে। একটা দামের স্তর খালি করা ট্রেড ফাঁক বাড়াতে পারে। শেষ হওয়া অর্ডার ট্রেড ইতিহাসে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Best buy and best sell move", bn: "সেরা কেনা ও বেচা সরে" } }, { kind: "add", text: { en: "Filled shares in trade history", bn: "ট্রেড ইতিহাসে ফিল হওয়া শেয়ার" } }],
    },
    {
      title: { en: "Cancel gets a ticket", bn: "ক্যানসেলও টিকিট পায়" },
      body: {
        en: "A cancel is one more event with its own ticket number. The engine finds the order by its ID in one lookup. The order fills or cancels, never both. About 40% of messages are cancels.",
        bn: "ক্যানসেল আরেকটা ঘটনা, নিজের টিকিট নম্বর সহ। engine order ID দিয়ে এক লুকআপে অর্ডার খুঁজে পায়। অর্ডার ফিল হয় বা ক্যানসেল হয়, দুটোই নয়। প্রায় 40% মেসেজ ক্যানসেল।",
      },
      changed: [{ kind: "add", text: { en: "Cancel ticket 1043", bn: "ক্যানসেল টিকিট 1043" } }, { kind: "change", text: { en: "Waiting part leaves the book", bn: "অপেক্ষারত অংশ বুক ছাড়ে" } }],
    },
  ],
  learn: [
    { text: { en: "What the gateway and ticket number do", bn: "গেটওয়ে আর টিকিট নম্বর কী করে" }, step: 2 },
    { text: { en: "How the book sorts buys and sells", bn: "বুক কীভাবে কেনা ও বেচা সাজায়" }, step: 3 },
    { text: { en: "When an order trades and when it rests", bn: "কখন অর্ডার ট্রেড হয়, কখন অপেক্ষা করে" }, step: 4 },
    { text: { en: "How the spread changes", bn: "স্প্রেড কীভাবে বদলায়" }, step: 5 },
    { text: { en: "Why cancels must be fast", bn: "ক্যানসেল কেন দ্রুত হতে হবে" }, step: 6 },
  ],
  recap: {
    en: "Every order gets a ticket, then meets the book. At or above the best sell it trades at once; below it, it waits in line. The prices and sizes are example numbers.",
    bn: "প্রতিটা অর্ডার টিকিট পায়, তারপর বুকের সঙ্গে মেলে। সেরা বেচার সমান বা ওপরে হলে সঙ্গে সঙ্গে ট্রেড; নিচে হলে লাইনে অপেক্ষা। দাম আর সংখ্যা নমুনা।",
  },
};
