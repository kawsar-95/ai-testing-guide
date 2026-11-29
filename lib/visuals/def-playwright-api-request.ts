import type { VisualDef } from "./defs.ts";

/** The text of the Playwright API request visual. */
export const DEF: VisualDef = {
  id: "playwright-api-request",
  title: { en: "One request fixture, one response", bn: "একটা request fixture, একটা response" },
  promise: {
    en: "See a Playwright API test send a request and read status, ok and json. Then pick a status code and turn failOnStatusCode on or off.",
    bn: "দেখুন একটা Playwright API টেস্ট কীভাবে request পাঠায় আর status, ok ও json পড়ে। তারপর একটা status code বেছে failOnStatusCode চালু বা বন্ধ করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Test asks for request", bn: "টেস্ট request চায়" },
      body: {
        en: "A test names the fixtures it needs in its arguments. An API test takes { request }. No page opens: the test talks to the server directly.",
        bn: "টেস্ট তার argument-এ দরকারি fixture-এর নাম দেয়। API টেস্ট নেয় { request }। কোনো পেজ খোলে না: টেস্ট সরাসরি সার্ভারের সাথে কথা বলে।",
      },
      changed: [{ kind: "add", text: { en: "Fixture { request }, no page", bn: "fixture { request }, পেজ নেই" } }],
    },
    {
      title: { en: "Config adds baseURL", bn: "কনফিগ দেয় baseURL" },
      body: {
        en: "The fixture respects the config options baseURL and extraHTTPHeaders. The headers go with every request, so each request gives only a path.",
        bn: "fixture কনফিগের baseURL ও extraHTTPHeaders মেনে চলে। header প্রতিটা request-এর সাথে যায়, তাই প্রতিটা request শুধু path দেয়।",
      },
      changed: [{ kind: "add", text: { en: "baseURL and extraHTTPHeaders", bn: "baseURL ও extraHTTPHeaders" } }],
    },
    {
      title: { en: "post() sends JSON", bn: "post() পাঠায় JSON" },
      body: {
        en: "request.post() takes options. An object in data is serialized to JSON, and content-type becomes application/json unless you set it.",
        bn: "request.post() option নেয়। data-তে object দিলে সেটা JSON হয়ে যায়, আর আপনি না দিলে content-type হয় application/json।",
      },
      changed: [{ kind: "add", text: { en: "POST /post with a JSON body", bn: "JSON body সহ POST /post" } }],
    },
    {
      title: { en: "API returns response", bn: "API দেয় response" },
      body: {
        en: "By default the call returns a response for every status code. Pick a code below. With failOnStatusCode on, a code other than 2xx or 3xx throws (example codes).",
        bn: "ডিফল্টভাবে যেকোনো status code-এ response ফেরত আসে। নিচে একটা code বাছুন। failOnStatusCode চালু থাকলে 2xx বা 3xx ছাড়া code-এ error হয় (নমুনা code)।",
      },
      changed: [{ kind: "add", text: { en: "APIResponse, or a throw", bn: "APIResponse, অথবা error" } }],
    },
    {
      title: { en: "status and ok read", bn: "status ও ok পড়া" },
      body: {
        en: "status() is the status code. ok() is true when the status is in the range 200 to 299. A 404 gives ok() false, but the response is still here.",
        bn: "status() হলো status code। status 200 থেকে 299-এর মধ্যে হলে ok() হয় true। 404-এ ok() false, কিন্তু response তবু আছে।",
      },
      changed: [{ kind: "add", text: { en: "status() and ok() values", bn: "status() ও ok() এর মান" } }],
    },
    {
      title: { en: "json() gives body", bn: "json() দেয় body" },
      body: {
        en: "json() returns the body as JSON. It throws if the body is not valid JSON; text() returns the body as text, so log it to see what came back.",
        bn: "json() body-টা JSON হিসেবে দেয়। body ঠিক JSON না হলে error দেয়; text() দেয় text হিসেবে, তাই কী এল দেখতে সেটা log করুন।",
      },
      changed: [{ kind: "add", text: { en: "json() reads the body", bn: "json() body পড়ে" } }],
    },
    {
      title: { en: "toBeOK checks 2xx", bn: "toBeOK দেখে 2xx" },
      body: {
        en: "await expect(response).toBeOK() checks that the status is in the range 200..299. Write the await: the assertion returns a Promise.",
        bn: "await expect(response).toBeOK() দেখে status 200..299-এর মধ্যে কি না। await লিখুন: assertion একটা Promise ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "toBeOK passes or fails", bn: "toBeOK পাস বা ব্যর্থ" } }],
    },
    {
      title: { en: "404 is not an exception", bn: "404 exception নয়" },
      body: {
        en: "An error status does not throw by default: you get a response. Set failOnStatusCode and the same 404 throws. Try both, with 404.",
        bn: "Error status ডিফল্টে error ছোড়ে না: আপনি response পান। failOnStatusCode দিলে সেই 404-ই error ছোড়ে। 404 দিয়ে দুটোই চেষ্টা করুন।",
      },
      changed: [{ kind: "change", text: { en: "Throw only with failOnStatusCode", bn: "error শুধু failOnStatusCode-এ" } }],
    },
  ],
  learn: [
    { text: { en: "What the request fixture does", bn: "request fixture কী করে" }, step: 0 },
    { text: { en: "How baseURL keeps requests short", bn: "baseURL কীভাবে request ছোট রাখে" }, step: 1 },
    { text: { en: "What status(), ok() and json() give", bn: "status(), ok() ও json() কী দেয়" }, step: 5 },
    { text: { en: "Why a 404 does not throw by default", bn: "404 কেন ডিফল্টে error ছোড়ে না" }, step: 7 },
  ],
  recap: {
    en: "The request fixture sends a request and returns a response for every status code. ok() is true for 200 to 299. Only failOnStatusCode makes a 404 throw.",
    bn: "request fixture request পাঠায় আর যেকোনো status code-এ response ফেরত দেয়। 200 থেকে 299-এ ok() হয় true। শুধু failOnStatusCode দিলেই 404 error ছোড়ে।",
  },
};
