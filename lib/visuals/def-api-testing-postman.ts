import type { VisualDef } from "./defs.ts";

/** The text of the API testing visual. */
export const DEF: VisualDef = {
  id: "api-testing-postman",
  title: { en: "Retry a request: safe or not?", bn: "রিকোয়েস্ট আবার পাঠানো: নিরাপদ কি না?" },
  promise: {
    en: "Send the same request twice and see which methods leave the server unchanged.",
    bn: "একই রিকোয়েস্ট দুবার পাঠান আর দেখুন কোন method সার্ভারকে অপরিবর্তিত রাখে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Read with GET", bn: "GET দিয়ে পড়ুন" },
      body: {
        en: "Postman sends GET. A GET should only retrieve data. The API answers 200 and nothing changes. Example numbers: the server starts with 1 order.",
        bn: "Postman একটা GET পাঠায়। GET শুধু ডেটা আনবে। API 200 দিয়ে উত্তর দেয় আর কিছু বদলায় না। উদাহরণ সংখ্যা: সার্ভারে শুরুতে ১টা অর্ডার আছে।",
      },
      changed: [{ kind: "add", text: { en: "GET answers 200", bn: "GET-এর উত্তর 200" } }, { kind: "add", text: { en: "Server: 1 order", bn: "সার্ভার: ১টা অর্ডার" } }],
    },
    {
      title: { en: "Send your method", bn: "আপনার method পাঠান" },
      body: {
        en: "Pick a method with the buttons. The request goes out once. A POST often changes the server state and answers 201 Created, so the orders count grows.",
        bn: "বোতাম দিয়ে একটা method বেছে নিন। রিকোয়েস্ট একবার যায়। POST প্রায়ই সার্ভারের অবস্থা বদলায় আর 201 Created দেয়, তাই অর্ডারের সংখ্যা বাড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Method buttons", bn: "method বোতাম" } }, { kind: "change", text: { en: "Orders follow the method", bn: "অর্ডার method অনুযায়ী" } }],
    },
    {
      title: { en: "The reply is lost", bn: "উত্তর হারিয়ে গেল" },
      body: {
        en: "The request arrived and the server did its work, but the reply never comes back. The client cannot tell what happened. Should it send the request again?",
        bn: "রিকোয়েস্ট পৌঁছেছে আর সার্ভার কাজ করেছে, কিন্তু উত্তর ফেরেনি। ক্লায়েন্ট বুঝতে পারে না কী হলো। সে কি রিকোয়েস্ট আবার পাঠাবে?",
      },
      changed: [{ kind: "add", text: { en: "Reply lost", bn: "উত্তর হারাল" } }, { kind: "change", text: { en: "Status: none", bn: "স্ট্যাটাস: নেই" } }],
    },
    {
      title: { en: "Retry the same request", bn: "একই রিকোয়েস্ট আবার" },
      body: {
        en: "The client sends the identical request a second time. Watch the orders count for your method. Example numbers: a repeated DELETE answers 404, and PATCH is drawn as adding data.",
        bn: "ক্লায়েন্ট একই রিকোয়েস্ট দ্বিতীয়বার পাঠায়। আপনার method-এ অর্ডারের সংখ্যা দেখুন। উদাহরণ সংখ্যা: দ্বিতীয় DELETE-এ 404 আসে, আর PATCH ডেটা যোগ করে ধরা হয়েছে।",
      },
      changed: [{ kind: "change", text: { en: "Sends: 2", bn: "পাঠানো: ২" } }, { kind: "change", text: { en: "Orders: same or more", bn: "অর্ডার: একই বা বেশি" } }],
    },
    {
      title: { en: "Idempotent or not", bn: "Idempotent কি না" },
      body: {
        en: "One request has the same intended effect as several identical ones: that is idempotent. Safe methods, PUT and DELETE are. POST and PATCH are not guaranteed to be. Only the first group is safe to retry.",
        bn: "একটা রিকোয়েস্টের উদ্দেশ্যমূলক ফল অনেকগুলো একই রিকোয়েস্টের সমান হলে তা idempotent। Safe method, PUT আর DELETE তা। POST আর PATCH-এর নিশ্চয়তা নেই। শুধু প্রথম দল আবার পাঠানো নিরাপদ।",
      },
      changed: [{ kind: "add", text: { en: "Idempotent badge", bn: "idempotent ব্যাজ" } }],
    },
    {
      title: { en: "Test the repeat", bn: "পুনরাবৃত্তি টেস্ট করুন" },
      body: {
        en: "A tester sends a POST twice and checks what the API does. Check the exact status code, such as 201, not only that it is a success. Switch methods to compare.",
        bn: "টেস্টার একই POST দুবার পাঠিয়ে দেখে API কী করে। শুধু সফল হলো কি না নয়, 201-এর মতো ঠিক status code চেক করুন। method বদলে তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Check: orders after retry", bn: "চেক: আবার পাঠানোর পর অর্ডার" } }],
    },
  ],
  learn: [
    { text: { en: "What each method is for", bn: "প্রতিটা method কীসের জন্য" }, step: 1 },
    { text: { en: "What idempotent means", bn: "idempotent মানে কী" }, step: 4 },
    { text: { en: "Why a POST retry can duplicate", bn: "POST আবার পাঠালে কেন দুবার হয়" }, step: 3 },
    { text: { en: "Which retries are safe", bn: "কোন retry নিরাপদ" }, step: 4 },
    { text: { en: "How to test a repeated POST", bn: "একই POST দুবার কীভাবে টেস্ট করবেন" }, step: 5 },
  ],
  recap: {
    en: "GET, PUT and DELETE are idempotent, so a retry leaves the server in the same state. POST and PATCH are not guaranteed to be, so test what a repeat does. The server numbers here are examples.",
    bn: "GET, PUT আর DELETE idempotent, তাই আবার পাঠালে সার্ভারের অবস্থা একই থাকে। POST আর PATCH-এর নিশ্চয়তা নেই, তাই আবার পাঠালে কী হয় তা টেস্ট করুন। সার্ভারের সংখ্যাগুলো উদাহরণ।",
  },
};
