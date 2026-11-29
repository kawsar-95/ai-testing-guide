import type { VisualDef } from "./defs.ts";

/** The text of the k6, InfluxDB and Grafana visual. */
export const DEF: VisualDef = {
  id: "k6-influxdb-and-grafana",
  title: { en: "Metrics flow from k6 to a live graph", bn: "k6 থেকে লাইভ গ্রাফে মেট্রিকের প্রবাহ" },
  promise: {
    en: "Watch k6 write points into InfluxDB while Grafana reads them and draws lines, then switch the data source URL and see what breaks.",
    bn: "k6 কীভাবে InfluxDB-তে পয়েন্ট লেখে আর Grafana তা পড়ে লাইন আঁকে দেখুন, তারপর ডেটা সোর্স URL বদলে দেখুন কী ভাঙে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Summary only", bn: "শুধু সারসংক্ষেপ" },
      body: {
        en: "Without a database, k6 shows its result in a summary after the test stops. You cannot watch the numbers move while the test runs.",
        bn: "ডেটাবেস ছাড়া k6 টেস্ট থামার পর একটা সারসংক্ষেপে ফল দেখায়। টেস্ট চলার সময় আপনি সংখ্যা নড়তে দেখতে পারেন না।",
      },
      changed: [{ kind: "add", text: { en: "End-of-run summary only", bn: "শুধু শেষে সারসংক্ষেপ" } }],
    },
    {
      title: { en: "Start InfluxDB", bn: "InfluxDB চালু করুন" },
      body: {
        en: "Create the Docker network k6net, then run InfluxDB 1.x as a container named influxdb. Port 8086 opens on your machine. Pin the tag, for example influxdb:1.13.",
        bn: "Docker network k6net বানান, তারপর influxdb নামের container-এ InfluxDB 1.x চালান। আপনার machine-এ port 8086 খোলে। tag ঠিক করে দিন, যেমন influxdb:1.13।",
      },
      changed: [
        { kind: "add", text: { en: "InfluxDB on port 8086", bn: "port 8086-এ InfluxDB" } },
        { kind: "add", text: { en: "Docker network k6net", bn: "Docker নেটওয়ার্ক k6net" } },
      ],
    },
    {
      title: { en: "k6 writes points", bn: "k6 পয়েন্ট লেখে" },
      body: {
        en: "k6 run --out influxdb=http://localhost:8086/k6 sends every metric to the database k6. The point counts are example numbers: 9 metrics for each second of a 25 s run.",
        bn: "k6 run --out influxdb=http://localhost:8086/k6 প্রতিটা মেট্রিক k6 ডেটাবেসে পাঠায়। পয়েন্টের সংখ্যা উদাহরণ: ২৫ s রানের প্রতি সেকেন্ডে 9টা মেট্রিক।",
      },
      changed: [
        { kind: "add", text: { en: "Points written live", bn: "লাইভ লেখা পয়েন্ট" } },
        { kind: "add", text: { en: "Database k6 (example numbers)", bn: "ডেটাবেস k6 (উদাহরণ সংখ্যা)" } },
      ],
    },
    {
      title: { en: "Grafana joins k6net", bn: "Grafana k6net-এ যোগ দেয়" },
      body: {
        en: "Grafana runs in Docker on port 3000 with --network k6net. Containers on one user-defined network find each other by name. You open Grafana at localhost:3000.",
        bn: "Grafana Docker-এ port 3000-এ --network k6net দিয়ে চলে। একই user-defined network-এর container-গুলো নাম ধরে একে অপরকে খুঁজে পায়। আপনি localhost:3000-এ Grafana খোলেন।",
      },
      changed: [
        { kind: "add", text: { en: "Grafana on port 3000", bn: "port 3000-এ Grafana" } },
        { kind: "add", text: { en: "Same network as InfluxDB", bn: "InfluxDB-র একই নেটওয়ার্ক" } },
      ],
    },
    {
      title: { en: "Add data source", bn: "ডেটা সোর্স যোগ করুন" },
      body: {
        en: "Add an InfluxDB data source with InfluxQL and the database k6. The URL decides the result. Use the switch: Save & test works only with influxdb:8086.",
        bn: "InfluxQL আর k6 ডেটাবেস দিয়ে একটা InfluxDB ডেটা সোর্স যোগ করুন। URL-ই ফল ঠিক করে। সুইচ দিন: Save & test শুধু influxdb:8086-এ কাজ করে।",
      },
      changed: [
        { kind: "add", text: { en: "Data source URL", bn: "ডেটা সোর্সের URL" } },
        { kind: "change", text: { en: "Save & test: OK or error", bn: "Save & test: ঠিক বা ত্রুটি" } },
      ],
    },
    {
      title: { en: "Build a dashboard", bn: "ড্যাশবোর্ড বানান" },
      body: {
        en: "Add a visualization from the measurement http_reqs. Pick Last 5 minutes and auto refresh 5s, then run k6 again. The lines move. With the wrong URL the panel stays empty.",
        bn: "http_reqs measurement থেকে একটা visualization যোগ করুন। Last 5 minutes আর auto refresh 5s বেছে k6 আবার চালান। লাইন নড়ে। ভুল URL হলে panel ফাঁকা থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Lines drawn every 5 s", bn: "প্রতি 5 s-এ লাইন আঁকা" } }],
    },
    {
      title: { en: "Import dashboard 2587", bn: "ড্যাশবোর্ড 2587 ইমপোর্ট" },
      body: {
        en: "Grafana can import a ready dashboard by its ID. Dashboard 2587, k6 Load Testing Results, was made for the InfluxDB output. It dates from 2017, so test it with your k6 version.",
        bn: "Grafana ID দিয়ে তৈরি ড্যাশবোর্ড import করতে পারে। ড্যাশবোর্ড 2587, k6 Load Testing Results, InfluxDB output-এর জন্য বানানো। এটা ২০১৭ সালের, তাই আপনার k6 version-এ পরীক্ষা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Ready-made panels", bn: "তৈরি করা panel" } }],
    },
    {
      title: { en: "localhost is Grafana", bn: "localhost মানে Grafana" },
      body: {
        en: "Inside the Grafana container, localhost means Grafana itself, not your machine. So localhost:8086 fails. Use the container name: http://influxdb:8086. The k6 command runs on your machine and keeps localhost.",
        bn: "Grafana container-এর ভেতরে localhost মানে Grafana নিজেই, আপনার machine নয়। তাই localhost:8086 ব্যর্থ হয়। container-এর নাম দিন: http://influxdb:8086। k6 আপনার machine-এ চলে, তাই সেখানে localhost থাকে।",
      },
      changed: [
        { kind: "change", text: { en: "localhost → container name", bn: "localhost → container-এর নাম" } },
        { kind: "add", text: { en: "Loop: Grafana asks itself", bn: "লুপ: Grafana নিজেকে জিজ্ঞেস করে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why a summary is not live", bn: "সারসংক্ষেপ কেন লাইভ নয়" }, step: 0 },
    { text: { en: "How k6 writes into InfluxDB", bn: "k6 কীভাবে InfluxDB-তে লেখে" }, step: 2 },
    { text: { en: "Why containers share a network", bn: "container-গুলো কেন একই নেটওয়ার্কে থাকে" }, step: 3 },
    { text: { en: "What the data source URL must be", bn: "ডেটা সোর্সের URL কী হতে হবে" }, step: 4 },
    { text: { en: "Why localhost fails in Grafana", bn: "Grafana-তে localhost কেন ব্যর্থ" }, step: 7 },
  ],
  recap: {
    en: "k6 writes points into InfluxDB on port 8086, and Grafana reads them on request. Grafana draws lines only if its data source URL is the container name on k6net. Point counts are example numbers.",
    bn: "k6 port 8086-এ InfluxDB-তে পয়েন্ট লেখে, আর Grafana অনুরোধ করে তা পড়ে। ডেটা সোর্স URL k6net-এর container-এর নাম হলেই Grafana লাইন আঁকে। পয়েন্টের সংখ্যা উদাহরণ।",
  },
};
