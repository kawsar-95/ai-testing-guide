import type { VisualDef } from "./defs.ts";

/** The text of the stateless-service visual. */
export const DEF: VisualDef = {
  id: "stateless-service",
  title: { en: "Why the second server forgets you", bn: "দ্বিতীয় সার্ভার কেন আপনাকে ভুলে যায়" },
  promise: {
    en: "Move the session out of one server and the “logged out” bug disappears. Switch between memory, Redis and a JWT.",
    bn: "সেশন একটা সার্ভারের বাইরে সরিয়ে নিন, তাহলে “লগ-আউট” বাগ চলে যায়। মেমরি, Redis আর JWT-র মধ্যে বদলে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Log in on Server 1", bn: "সার্ভার 1-এ লগ-ইন" },
      body: {
        en: "A student logs in to the LMS. The load balancer sends the request to App Server 1. Use the switch to choose where the state will live: local memory, Redis, or a JWT.",
        bn: "একজন শিক্ষার্থী LMS-এ লগ-ইন করে। লোড ব্যালান্সার অনুরোধটা App Server 1-এ পাঠায়। সুইচ দিয়ে বেছে নিন স্টেট কোথায় থাকবে: লোকাল মেমরি, Redis, বা JWT।",
      },
      changed: [{ kind: "add", text: { en: "Login request on Server 1", bn: "সার্ভার 1-এ লগ-ইন অনুরোধ" } }],
    },
    {
      title: { en: "Keep the state", bn: "স্টেট রাখুন" },
      body: {
        en: "Server 1 must remember the login. Memory: it keeps the session itself. Redis: it writes the session to Redis. JWT: it signs a token that the browser carries. The browser keeps a cookie or the token.",
        bn: "সার্ভার 1-কে লগ-ইন মনে রাখতে হবে। মেমরি: সে নিজেই সেশন রাখে। Redis: সে সেশন Redis-এ লেখে। JWT: সে একটা টোকেন সই করে, যা ব্রাউজার বহন করে। ব্রাউজার একটা cookie বা টোকেন রাখে।",
      },
      changed: [
        { kind: "add", text: { en: "Session: user 42, in one place", bn: "সেশন: ব্যবহারকারী 42, এক জায়গায়" } },
        { kind: "add", text: { en: "Browser holds a cookie or JWT", bn: "ব্রাউজারে cookie বা JWT" } },
      ],
    },
    {
      title: { en: "Next request: Server 2", bn: "পরের অনুরোধ: সার্ভার 2" },
      body: {
        en: "The next request goes to App Server 2. The browser sends the cookie or the token again. With two servers and an even spread (example numbers), half the requests land on Server 2.",
        bn: "পরের অনুরোধ যায় App Server 2-এ। ব্রাউজার আবার cookie বা টোকেন পাঠায়। দুটো সার্ভার আর সমান ভাগ ধরলে (উদাহরণ সংখ্যা), অর্ধেক অনুরোধ সার্ভার 2-এ পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Request lands on Server 2", bn: "অনুরোধ সার্ভার 2-এ পড়ে" } }],
    },
    {
      title: { en: "Server 2 decides", bn: "সার্ভার 2 সিদ্ধান্ত নেয়" },
      body: {
        en: "With the session only in the memory of Server 1, Server 2 does not know the student: logged out. With Redis it reads the same session. With a JWT it checks the signature. Both accept.",
        bn: "সেশন শুধু সার্ভার 1-এর মেমরিতে থাকলে সার্ভার 2 শিক্ষার্থীকে চেনে না: লগ-আউট। Redis হলে সে একই সেশন পড়ে। JWT হলে সে সিগনেচার দেখে। দুটোতেই অনুরোধ গ্রহণ হয়।",
      },
      changed: [
        { kind: "add", text: { en: "Memory: logged out", bn: "মেমরি: লগ-আউট" } },
        { kind: "add", text: { en: "Redis or JWT: logged in", bn: "Redis বা JWT: লগ-ইন আছে" } },
      ],
    },
    {
      title: { en: "Replace Server 1", bn: "সার্ভার 1 বদলান" },
      body: {
        en: "Remove App Server 1, as in a rolling deployment. With Redis or a JWT nothing is lost, and users do not notice. With memory, the session left with the server.",
        bn: "App Server 1 সরিয়ে দিন, যেমন rolling deployment-এ হয়। Redis বা JWT হলে কিছু হারায় না, ব্যবহারকারী টেরও পান না। মেমরি হলে সেশন সার্ভারের সঙ্গেই চলে গেছে।",
      },
      changed: [
        { kind: "change", text: { en: "Server 1 is gone", bn: "সার্ভার 1 নেই" } },
        { kind: "change", text: { en: "Servers that answer: 1 of 1", bn: "যে সার্ভার উত্তর দেয়: 1 / 1" } },
      ],
    },
    {
      title: { en: "Bad token, 401", bn: "ভুল টোকেন, 401" },
      body: {
        en: "A tester also sends bad input: an old cookie after logout, a JWT past its exp time, or a JWT with one changed character. Each must fail with 401. The 15 min life is an example number.",
        bn: "টেস্টার খারাপ ইনপুটও পাঠায়: লগ-আউটের পরে পুরনো cookie, exp সময় পার হওয়া JWT, বা এক অক্ষর বদলানো JWT। প্রতিটা 401 দিয়ে ব্যর্থ হতে হবে। 15 min মেয়াদ একটা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Bad cookie or JWT: 401", bn: "ভুল cookie বা JWT: 401" } }],
    },
  ],
  learn: [
    { text: { en: "Why a second server can forget you", bn: "দ্বিতীয় সার্ভার কেন ভুলে যেতে পারে" }, step: 3 },
    { text: { en: "Where state can live instead: Redis or a JWT", bn: "স্টেট কোথায় থাকতে পারে: Redis বা JWT" }, step: 1 },
    { text: { en: "Why you can replace a server safely", bn: "কেন সার্ভার নিরাপদে বদলানো যায়" }, step: 4 },
    { text: { en: "What a tester checks: bad tokens fail with 401", bn: "টেস্টার কী দেখে: ভুল টোকেন 401 দেয়" }, step: 5 },
  ],
  recap: {
    en: "A stateless service keeps the session out of the app server, in Redis or in a signed JWT. Then any server can answer any request. The counts here are example numbers.",
    bn: "স্টেটলেস সার্ভিস সেশনটা অ্যাপ সার্ভারের বাইরে রাখে, Redis-এ বা সই করা JWT-তে। তখন যেকোনো সার্ভার যেকোনো অনুরোধের উত্তর দিতে পারে। এখানকার সংখ্যাগুলো উদাহরণ।",
  },
};
