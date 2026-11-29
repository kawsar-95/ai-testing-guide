import type { VisualDef } from "./defs.ts";

/** The text of the Express request visual. */
export const DEF: VisualDef = {
  id: "node-express-request",
  title: { en: "A request walks the middleware", bn: "একটা অনুরোধ মিডলওয়্যারের ভেতর দিয়ে হাঁটে" },
  promise: {
    en: "See a request pass middleware, reach a route, and hang when next() is missing.",
    bn: "একটা অনুরোধ মিডলওয়্যার পার হয়ে রুটে পৌঁছায়, আর next() না থাকলে ঝুলে যায়: তা দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Request enters", bn: "অনুরোধ ঢোকে" },
      body: {
        en: "A POST /orders request reaches the Express app. It will meet three functions in a row: express.json(), requireLogin, and the route handler. Example numbers: the total 500 is from the page's test.",
        bn: "একটা POST /orders অনুরোধ Express অ্যাপে পৌঁছায়। সে পরপর তিনটা ফাংশন পাবে: express.json(), requireLogin আর রুট হ্যান্ডলার। উদাহরণ সংখ্যা: total 500 পেজের টেস্ট থেকে।",
      },
      changed: [{ kind: "add", text: { en: "Request: POST /orders", bn: "অনুরোধ: POST /orders" } }],
    },
    {
      title: { en: "Parse the body", bn: "বডি পার্স করুন" },
      body: {
        en: "express.json() parses JSON payloads, but only when the Content-Type header matches. The result goes into req.body. Use the second switch: with the wrong Content-Type, req.body is undefined.",
        bn: "express.json() JSON পার্স করে, কিন্তু শুধু যখন Content-Type header মেলে। ফল যায় req.body-তে। দ্বিতীয় সুইচ দিন: ভুল Content-Type হলে req.body হয় undefined।",
      },
      changed: [
        { kind: "add", text: { en: "req.body filled by express.json()", bn: "express.json() ভরে req.body" } },
        { kind: "change", text: { en: "Wrong Content-Type: undefined", bn: "ভুল Content-Type: undefined" } },
      ],
    },
    {
      title: { en: "Read the header", bn: "হেডার পড়ুন" },
      body: {
        en: "requireLogin reads the Authorization header with req.get(). The header carries the credentials for protected resources. A middleware gets req, res, and next.",
        bn: "requireLogin req.get() দিয়ে Authorization header পড়ে। এই header সুরক্ষিত রিসোর্সের পরিচয় বহন করে। মিডলওয়্যার পায় req, res আর next।",
      },
      changed: [{ kind: "add", text: { en: "Authorization header read", bn: "Authorization header পড়া হলো" } }],
    },
    {
      title: { en: "next() passes it on", bn: "next() এগিয়ে দেয়" },
      body: {
        en: "The login is fine, so requireLogin calls next(). The request moves to the route handler. Use the first switch to forget next() and watch the request stop here.",
        bn: "লগইন ঠিক, তাই requireLogin next() ডাকে। অনুরোধ রুট হ্যান্ডলারে যায়। প্রথম সুইচ দিয়ে next() ভুলে গেলে অনুরোধ এখানেই থেমে যায়।",
      },
      changed: [
        { kind: "add", text: { en: "next() called, route reached", bn: "next() ডাকা হলো, রুটে পৌঁছাল" } },
        { kind: "change", text: { en: "Forgotten next(): stops here", bn: "next() ভুললে এখানেই থামে" } },
      ],
    },
    {
      title: { en: "Route answers", bn: "রুট উত্তর দেয়" },
      body: {
        en: "The handler checks req.body.total, then res.status(201).json(order) sends the answer back. If req.body was undefined, total is not a number, so the answer is 400.",
        bn: "হ্যান্ডলার req.body.total যাচাই করে, তারপর res.status(201).json(order) উত্তর ফেরত পাঠায়। req.body undefined হলে total সংখ্যা নয়, তাই উত্তর 400।",
      },
      changed: [
        { kind: "add", text: { en: "Answer: 201", bn: "উত্তর: 201" } },
        { kind: "change", text: { en: "Undefined body: 400", bn: "undefined বডি: 400" } },
      ],
    },
    {
      title: { en: "Unknown path: 404", bn: "অজানা path: 404" },
      body: {
        en: "A request to a path no route matches gets 404 Not Found, as in the Express guide and in the lab. Example numbers: /nope is an example path.",
        bn: "যে path-এর কোনো রুট নেই, সেখানে অনুরোধ গেলে 404 Not Found আসে, Express গাইড ও ল্যাবের মতো। উদাহরণ সংখ্যা: /nope একটা উদাহরণ path।",
      },
      changed: [{ kind: "add", text: { en: "No route matches: 404", bn: "কোনো রুট মেলে না: 404" } }],
    },
    {
      title: { en: "Forget next(): hang", bn: "next() ভুলুন: ঝুলে থাকা" },
      body: {
        en: "A middleware that neither answers nor calls next() leaves the request hanging. The client waits and gets no status. This step always shows it, whatever the first switch says.",
        bn: "যে মিডলওয়্যার উত্তরও দেয় না, next()-ও ডাকে না, সে অনুরোধ ঝুলিয়ে রাখে। ক্লায়েন্ট অপেক্ষা করে, কোনো স্ট্যাটাস পায় না। প্রথম সুইচ যা-ই হোক, এই ধাপে সবসময় এটা দেখা যায়।",
      },
      changed: [
        { kind: "add", text: { en: "No next(), no answer", bn: "next() নেই, উত্তরও নেই" } },
        { kind: "change", text: { en: "Client waits, no status", bn: "ক্লায়েন্ট অপেক্ষা করে" } },
      ],
    },
    {
      title: { en: "Throw: error handler", bn: "throw: এরর হ্যান্ডলার" },
      body: {
        en: "If the route throws, Express catches it and passes it to the error handler, a middleware with four arguments (err, req, res, next). With no status on the error, it answers 500.",
        bn: "রুট throw করলে Express তা ধরে এরর হ্যান্ডলারে দেয়, যেটা চারটা argument-এর মিডলওয়্যার (err, req, res, next)। error-এ status না থাকলে সে 500 দেয়।",
      },
      changed: [
        { kind: "add", text: { en: "Error handler answers", bn: "এরর হ্যান্ডলার উত্তর দেয়" } },
        { kind: "change", text: { en: "Answer: 500", bn: "উত্তর: 500" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What a middleware gets: req, res, next", bn: "মিডলওয়্যার কী পায়: req, res, next" }, step: 2 },
    { text: { en: "Why a wrong Content-Type leaves req.body undefined", bn: "ভুল Content-Type-এ কেন req.body undefined" }, step: 1 },
    { text: { en: "Why a missing next() hangs the request", bn: "next() না থাকলে কেন অনুরোধ ঝুলে যায়" }, step: 6 },
    { text: { en: "Which handler answers an unknown path or a throw", bn: "অজানা path বা throw-এ কোন হ্যান্ডলার উত্তর দেয়" }, step: 7 },
  ],
  recap: {
    en: "Each middleware must answer or call next(). If it does neither, the request hangs. A wrong Content-Type leaves req.body undefined. An unknown path gets 404, and a throw reaches the error handler.",
    bn: "প্রতিটা মিডলওয়্যারকে উত্তর দিতে হবে, নয়তো next() ডাকতে হবে। দুটোর কোনোটা না হলে অনুরোধ ঝুলে যায়। ভুল Content-Type-এ req.body undefined। অজানা path-এ 404, আর throw গেলে এরর হ্যান্ডলার।",
  },
};
