import type { VisualDef } from "./defs.ts";

/** The text of the uber-eta-partitions visual. The small city on the stage uses example numbers. */
export const DEF: VisualDef = {
  id: "uber-eta-partitions",
  title: { en: "Cutting the map to speed up routes", bn: "রুট দ্রুত করতে ম্যাপ কেটে ভাগ করা" },
  promise: {
    en: "Dijkstra over a whole city graph visits every node. Partitions shrink the search to the borders.",
    bn: "পুরো শহরের গ্রাফে Dijkstra প্রতিটা নোডে যায়। পার্টিশন খোঁজাকে শুধু সীমানায় নামিয়ে আনে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Map becomes a graph", bn: "ম্যাপ হয় গ্রাফ" },
      body: {
        en: "Uber turns the street map into a graph. Each road intersection is a node. The Bay Area alone has about 500,000. The small city here is an example.",
        bn: "Uber রাস্তার ম্যাপকে গ্রাফ বানায়। প্রতিটা মোড় একটা নোড। শুধু Bay Area-তেই প্রায় 500,000টা আছে। এখানের ছোট শহরটা একটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Nodes: intersections", bn: "নোড: রাস্তার মোড়" } }],
    },
    {
      title: { en: "Edge weight is time", bn: "এজের ওজন হলো সময়" },
      body: {
        en: "Each road segment is a directed edge. Its weight is the time to drive it. The marked road takes 10 minutes at midnight.",
        bn: "প্রতিটা রাস্তার অংশ একটা directed edge। এর ওজন (weight) হলো গাড়িতে যাওয়ার সময়। চিহ্ন দেওয়া রাস্তা মাঝরাতে 10 মিনিট নেয়।",
      },
      changed: [{ kind: "add", text: { en: "Edge weight: 10 min", bn: "এজের ওজন: 10 min" } }],
    },
    {
      title: { en: "Search spreads out", bn: "খোঁজা ছড়িয়ে পড়ে" },
      body: {
        en: "Dijkstra's algorithm looks for the cheapest path from the start node. With no cuts, it may visit every node inside the circle.",
        bn: "Dijkstra's algorithm শুরুর নোড থেকে সবচেয়ে কম খরচের path খোঁজে। কাটা না থাকলে সে বৃত্তের ভেতরের প্রতিটা নোডে যেতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Search from the start node", bn: "শুরুর নোড থেকে খোঁজা" } }],
    },
    {
      title: { en: "Count visited nodes", bn: "ঘোরা নোড গুনুন" },
      body: {
        en: "Visiting every node makes the work grow with the area of the circle, pi times r squared. Dijkstra's work grows as n log n. Move the slider (example numbers).",
        bn: "প্রতিটা নোডে গেলে কাজ বৃত্তের ক্ষেত্রফলের সাথে বাড়ে, pi গুণ r-এর বর্গ। Dijkstra-র কাজ n log n হারে বাড়ে। স্লাইডার সরান (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "Visited: every node", bn: "ঘোরা: প্রতিটা নোড" } }],
    },
    {
      title: { en: "Cut into partitions", bn: "পার্টিশনে কাটুন" },
      body: {
        en: "Uber splits the graph into partitions, called pieces here. The nodes on the borders of the pieces are the ones a search will need.",
        bn: "Uber গ্রাফকে পার্টিশনে ভাগ করে, এখানে যাদের টুকরো বলা হয়েছে। টুকরোগুলোর সীমানার নোডগুলোই খোঁজার দরকারে লাগবে।",
      },
      changed: [{ kind: "add", text: { en: "Partition borders", bn: "পার্টিশনের সীমানা" } }],
    },
    {
      title: { en: "Precompute inside", bn: "ভেতরটা আগেই হিসাব" },
      body: {
        en: "Before anyone asks, Uber works out the best path inside each piece. This is called precompute. The inner nodes are now done.",
        bn: "কেউ জিজ্ঞেস করার আগেই Uber প্রতিটা টুকরোর ভেতরের সবচেয়ে ভালো path হিসাব করে রাখে। একে precompute বলে। ভেতরের নোডগুলোর কাজ শেষ।",
      },
      changed: [{ kind: "add", text: { en: "Inner paths precomputed", bn: "ভেতরের path আগেই হিসাব" } }],
    },
    {
      title: { en: "Search only borders", bn: "শুধু সীমানায় খোঁজা" },
      body: {
        en: "At request time the search visits only border nodes. The work grows with the perimeter, 2 times pi times r. For the Bay Area: about 500,000 down to about 700.",
        bn: "অনুরোধের সময় খোঁজা শুধু সীমানার নোডে যায়। কাজ পরিধির সাথে বাড়ে, 2 গুণ pi গুণ r। Bay Area-তে প্রায় 500,000 থেকে কমে প্রায় 700।",
      },
      changed: [{ kind: "change", text: { en: "Visited: border nodes only", bn: "ঘোরা: শুধু সীমানার নোড" } }],
    },
    {
      title: { en: "Rush hour weights", bn: "রাশ আওয়ারের ওজন" },
      body: {
        en: "Traffic goes into the edge weights. The same road takes 10 minutes at midnight and 40 at rush hour. The routing engine sends its first ETA to DeepETA.",
        bn: "ট্রাফিক এজের ওজনে বসে। একই রাস্তা মাঝরাতে 10 মিনিট আর rush hour-এ 40 মিনিট নেয়। routing engine প্রথম ETA DeepETA-তে পাঠায়।",
      },
      changed: [{ kind: "change", text: { en: "Same road: 40 min", bn: "একই রাস্তা: 40 min" } }, { kind: "add", text: { en: "First ETA goes to DeepETA", bn: "প্রথম ETA যায় DeepETA-তে" } }],
    },
  ],
  learn: [
    { text: { en: "What a node and an edge weight are", bn: "নোড আর এজের ওজন কী" }, step: 1 },
    { text: { en: "Why plain Dijkstra is slow on a big city", bn: "বড় শহরে সাধারণ Dijkstra কেন ধীর" }, step: 3 },
    { text: { en: "What partitions and precompute do", bn: "পার্টিশন আর precompute কী করে" }, step: 5 },
    { text: { en: "Why searching borders cuts the work", bn: "সীমানায় খুঁজলে কেন কাজ কমে" }, step: 6 },
    { text: { en: "How traffic changes edge weights", bn: "ট্রাফিক কীভাবে এজের ওজন বদলায়" }, step: 7 },
  ],
  recap: {
    en: "Without partitions the search may visit every node, so work grows with the area. With partitions it visits only the borders, so work grows with the perimeter. The small city uses example numbers.",
    bn: "পার্টিশন ছাড়া খোঁজা প্রতিটা নোডে যেতে পারে, তাই কাজ ক্ষেত্রফলের সাথে বাড়ে। পার্টিশনে শুধু সীমানায় যায়, তাই কাজ পরিধির সাথে বাড়ে। ছোট শহরের সংখ্যাগুলো উদাহরণ।",
  },
};
