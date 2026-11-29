import type { VisualDef } from "./defs.ts";

/** The text of the long polling, SSE and WebSocket visual. */
export const DEF: VisualDef = {
  id: "long-polling-ws-sse",
  title: { en: "Three ways to push events", bn: "ইভেন্ট পুশ করার তিনটি উপায়" },
  promise: {
    en: "Run the same events through long polling, SSE and a WebSocket, and count the requests each one needs.",
    bn: "একই ইভেন্টগুলো long polling, SSE আর WebSocket দিয়ে চালান, আর প্রতিটির অনুরোধ গুনুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Long polling: held request", bn: "Long polling: ধরে রাখা অনুরোধ" },
      body: {
        en: "The client sends a request. The server holds it open. It answers only when there is an event, a status change, or a timeout.",
        bn: "ক্লায়েন্ট একটি অনুরোধ পাঠায়। সার্ভার সেটি খোলা ধরে রাখে। ইভেন্ট, স্ট্যাটাসের পরিবর্তন বা টাইমআউট হলেই সে উত্তর দেয়।",
      },
      changed: [{ kind: "add", text: { en: "One request held open", bn: "একটি অনুরোধ খোলা আছে" } }],
    },
    {
      title: { en: "Event answers, re-ask", bn: "ইভেন্টে উত্তর, আবার অনুরোধ" },
      body: {
        en: "An event arrives and the server answers. The client sends a new request at once. Each request and each response is a complete HTTP message. Move the slider: example numbers.",
        bn: "ইভেন্ট আসে আর সার্ভার উত্তর দেয়। ক্লায়েন্ট সাথে সাথে নতুন অনুরোধ পাঠায়। প্রতিটি অনুরোধ ও উত্তর একটি সম্পূর্ণ HTTP মেসেজ। স্লাইডার সরান: নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "A new request after each event", bn: "প্রতি ইভেন্টের পর নতুন অনুরোধ" } },
        { kind: "change", text: { en: "Requests: events + 1", bn: "অনুরোধ: ইভেন্ট + 1" } },
      ],
    },
    {
      title: { en: "SSE: one open stream", bn: "SSE: একটি খোলা স্ট্রিম" },
      body: {
        en: "The page opens an EventSource. The server answers with text/event-stream and keeps the response open. Each event is a few lines of text. Data flows from server to client only.",
        bn: "পেজ একটি EventSource খোলে। সার্ভার text/event-stream দিয়ে উত্তর দেয় আর রেসপন্স খোলা রাখে। প্রতিটি ইভেন্ট কয়েক লাইনের টেক্সট। ডেটা শুধু সার্ভার থেকে ক্লায়েন্টের দিকে যায়।",
      },
      changed: [
        { kind: "add", text: { en: "One request, one open stream", bn: "একটি অনুরোধ, একটি খোলা স্ট্রিম" } },
        { kind: "add", text: { en: "One-way: server to client", bn: "একমুখী: সার্ভার থেকে ক্লায়েন্ট" } },
      ],
    },
    {
      title: { en: "SSE drops, retries", bn: "SSE ছাড়ে, আবার চেষ্টা" },
      body: {
        en: "The connection closes. By default the browser reconnects after the reconnection time. It sends Last-Event-ID. What the server sends then is up to the server.",
        bn: "কানেকশন বন্ধ হয়। ডিফল্ট হিসেবে ব্রাউজার রিকানেকশন টাইমের পর আবার কানেক্ট করে। সে Last-Event-ID পাঠায়। তখন সার্ভার কী পাঠাবে তা সার্ভারের ওপর নির্ভর করে।",
      },
      changed: [
        { kind: "add", text: { en: "The browser reconnects by itself", bn: "ব্রাউজার নিজেই রিকানেক্ট করে" } },
        { kind: "change", text: { en: "Reconnecting is a new request", bn: "রিকানেক্ট মানে নতুন অনুরোধ" } },
      ],
    },
    {
      title: { en: "WebSocket: 101 upgrade", bn: "WebSocket: 101 আপগ্রেড" },
      body: {
        en: "It starts as an HTTP request with an Upgrade: websocket header. The server agrees with 101 Switching Protocols. The same connection then carries frames.",
        bn: "এটি শুরু হয় Upgrade: websocket হেডার সহ একটি HTTP অনুরোধ হিসেবে। সার্ভার 101 Switching Protocols দিয়ে রাজি হয়। এরপর একই কানেকশনে ফ্রেম চলে।",
      },
      changed: [{ kind: "add", text: { en: "One Upgrade request, then 101", bn: "একটি Upgrade অনুরোধ, তারপর 101" } }],
    },
    {
      title: { en: "Both sides send", bn: "দুই পক্ষই পাঠায়" },
      body: {
        en: "Client and server can send at any time on one connection. An SSE client cannot send events. Long polling sends upstream data as separate HTTP calls.",
        bn: "ক্লায়েন্ট ও সার্ভার একই কানেকশনে যেকোনো সময় পাঠাতে পারে। SSE ক্লায়েন্ট ইভেন্ট পাঠাতে পারে না। Long polling উল্টো দিকের ডেটা আলাদা HTTP কলে পাঠায়।",
      },
      changed: [
        { kind: "add", text: { en: "Two-way frames, one connection", bn: "দুই দিকে ফ্রেম, একটি কানেকশন" } },
        { kind: "change", text: { en: "5 events: polling 6, WebSocket 1", bn: "5 ইভেন্ট: পোলিং 6, WebSocket 1" } },
      ],
    },
    {
      title: { en: "Break it: mass reconnect", bn: "ভাঙুন: একসাথে রিকানেক্ট" },
      body: {
        en: "After an abnormal closure, many clients reconnecting at once may act like a denial-of-service attack. The RFC says wait a random delay, 0 to 5 seconds as a start, then longer each time. Client numbers are example numbers.",
        bn: "অস্বাভাবিক বন্ধ হওয়ার পর অনেক ক্লায়েন্ট একসাথে রিকানেক্ট করলে তা denial-of-service অ্যাটাকের মতো হতে পারে। RFC বলে র‍্যান্ডম বিরতি দিন, শুরুতে 0 থেকে 5 সেকেন্ড, তারপর প্রতিবার বেশি। ক্লায়েন্টের সংখ্যা নমুনা।",
      },
      changed: [
        { kind: "add", text: { en: "10,000 clients at once (example)", bn: "একসাথে 10,000 ক্লায়েন্ট (নমুনা)" } },
        { kind: "add", text: { en: "Random delay, 0 to 5 s", bn: "র‍্যান্ডম বিরতি, 0 থেকে 5 s" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why long polling sends a new request per event", bn: "Long polling কেন প্রতি ইভেন্টে নতুন অনুরোধ পাঠায়" }, step: 1 },
    { text: { en: "How SSE keeps one open, one-way stream", bn: "SSE কীভাবে একটি খোলা একমুখী স্ট্রিম রাখে" }, step: 2 },
    { text: { en: "How a WebSocket upgrades and sends both ways", bn: "WebSocket কীভাবে আপগ্রেড হয় আর দুই দিকে পাঠায়" }, step: 5 },
    { text: { en: "Why reconnects need a random, growing delay", bn: "রিকানেক্টে কেন র‍্যান্ডম, বাড়তে থাকা বিরতি লাগে" }, step: 6 },
  ],
  recap: {
    en: "Long polling needs a new request for each event. SSE and a WebSocket keep one connection, but only a WebSocket lets the client send back. After a break, clients should wait a random delay before they reconnect. Event and client counts are example numbers.",
    bn: "Long polling-এ প্রতি ইভেন্টে নতুন অনুরোধ লাগে। SSE ও WebSocket একটি কানেকশন রাখে, কিন্তু শুধু WebSocket-এ ক্লায়েন্ট উল্টো পাঠাতে পারে। ভাঙার পর ক্লায়েন্টের রিকানেক্টের আগে র‍্যান্ডম বিরতি দেওয়া উচিত। ইভেন্ট ও ক্লায়েন্টের সংখ্যা নমুনা।",
  },
};
