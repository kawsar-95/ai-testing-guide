import type { VisualDef } from "./defs.ts";

/** The text of the REST / GraphQL / gRPC visual. Field counts are example numbers. */
export const DEF: VisualDef = {
  id: "rest-graphql-grpc",
  title: { en: "One screen, three API styles", bn: "একটা স্ক্রিন, তিন রকম API স্টাইল" },
  promise: {
    en: "Load an exam, its teacher and a score through REST, GraphQL and gRPC, then compare the calls and the fields that come back.",
    bn: "REST, GraphQL ও gRPC দিয়ে একটা পরীক্ষা, তার শিক্ষক ও একটা স্কোর আনুন, তারপর কল আর ফেরত আসা ফিল্ড মিলিয়ে দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "The app's job", bn: "অ্যাপের কাজ" },
      body: {
        en: "An exam platform app shows an exam, its teacher, and the score of a student. The slider sets how many fields the screen needs. Field counts are example numbers.",
        bn: "একটা পরীক্ষা প্ল্যাটফর্মের অ্যাপ একটা পরীক্ষা, তার শিক্ষক ও একজন শিক্ষার্থীর স্কোর দেখায়। স্লাইডার ঠিক করে স্ক্রিনের কতগুলো ফিল্ড লাগে। ফিল্ডের সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Exam, teacher, score", bn: "পরীক্ষা, শিক্ষক, স্কোর" } }, { kind: "add", text: { en: "Slider: fields needed", bn: "স্লাইডার: ফিল্ড দরকার" } }],
    },
    {
      title: { en: "REST: first call", bn: "REST: প্রথম কল" },
      body: {
        en: "With a REST design the app asks for the exam first. Each resource has its own address. The addresses here are example names; the page gives none.",
        bn: "REST ডিজাইনে অ্যাপ আগে পরীক্ষাটা চায়। প্রতিটা রিসোর্সের নিজস্ব অ্যাড্রেস আছে। এখানকার অ্যাড্রেসগুলো উদাহরণ নাম, পেজ কোনো নাম দেয়নি।",
      },
      changed: [{ kind: "add", text: { en: "Call 1: the exam", bn: "কল ১: পরীক্ষা" } }, { kind: "add", text: { en: "10 fields back (example)", bn: "১০ ফিল্ড ফেরত (উদাহরণ)" } }],
    },
    {
      title: { en: "REST: three calls", bn: "REST: তিনটা কল" },
      body: {
        en: "Then the teacher, then the score: three calls. A cache can keep the exam and the teacher. Each reply holds a whole resource, so 30 fields come back (example numbers).",
        bn: "তারপর শিক্ষক, তারপর স্কোর: মোট তিনটা কল। একটা ক্যাশ পরীক্ষা ও শিক্ষককে রাখতে পারে। প্রতিটা উত্তরে পুরো রিসোর্স থাকে, তাই ৩০টা ফিল্ড ফেরত আসে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "3 calls, 30 fields back", bn: "৩ কল, ৩০ ফিল্ড ফেরত" } }, { kind: "add", text: { en: "Cache may keep two", bn: "ক্যাশ দুটো রাখতে পারে" } }],
    },
    {
      title: { en: "GraphQL: one query", bn: "GraphQL: একটা কোয়েরি" },
      body: {
        en: "The app sends one query that names the fields it needs from all three. The answer has the same shape as the query. There is one endpoint, often /graphql, and no URL for each entity.",
        bn: "অ্যাপ একটা কোয়েরি পাঠায়, যাতে তিনটি থেকেই দরকারি ফিল্ডের নাম থাকে। উত্তরের আকার কোয়েরির মতোই। এন্ডপয়েন্ট একটা, প্রায়ই /graphql, আর প্রতিটা এন্টিটির আলাদা URL নেই।",
      },
      changed: [{ kind: "change", text: { en: "3 calls become 1", bn: "৩ কল হলো ১" } }, { kind: "change", text: { en: "Only needed fields return", bn: "শুধু দরকারি ফিল্ড ফেরত" } }],
    },
    {
      title: { en: "gRPC: call a method", bn: "gRPC: মেথড কল" },
      body: {
        en: "A grading service calls GetScore on a scoring service through a stub, with typed messages. The app does not call it directly. A Protocol Buffers message holds 10 fields (example).",
        bn: "একটা গ্রেডিং সার্ভিস স্টাবের মাধ্যমে স্কোরিং সার্ভিসের GetScore কল করে, টাইপযুক্ত মেসেজ দিয়ে। অ্যাপ সরাসরি এটি কল করে না। একটা Protocol Buffers মেসেজে ১০টা ফিল্ড (উদাহরণ)।",
      },
      changed: [{ kind: "add", text: { en: "Stub calls GetScore", bn: "স্টাব GetScore কল করে" } }, { kind: "add", text: { en: "Protobuf on the wire", bn: "তারে Protobuf" } }],
    },
    {
      title: { en: "Errors compared", bn: "এরর মিলিয়ে দেখা" },
      body: {
        en: "REST errors depend on the protocol, often HTTP status codes. GraphQL can send data and errors together under a 2xx status. gRPC ends each call with a status code, such as DEADLINE_EXCEEDED.",
        bn: "REST-এর এরর প্রোটোকলের ওপর নির্ভর করে, প্রায়ই HTTP স্ট্যাটাস কোড। GraphQL 2xx স্ট্যাটাসের নিচে ডেটা ও এরর একসাথে পাঠাতে পারে। gRPC প্রতিটা কল স্ট্যাটাস কোড দিয়ে শেষ করে, যেমন DEADLINE_EXCEEDED।",
      },
      changed: [{ kind: "add", text: { en: "Three error shapes", bn: "তিন রকম এররের রূপ" } }],
    },
    {
      title: { en: "Compare, then over-fetch", bn: "মিলিয়ে দেখুন" },
      body: {
        en: "Move the slider. REST sends 30 fields however few you need; GraphQL sends what you ask for; gRPC sends its message. Fewer calls versus URL caching: the best style depends on the client.",
        bn: "স্লাইডার সরান। কম ফিল্ড লাগলেও REST ৩০টা পাঠায়; GraphQL যা চান তা-ই পাঠায়; gRPC তার মেসেজ পাঠায়। কম কল বনাম URL ক্যাশিং: সেরা স্টাইল ক্লায়েন্টের ওপর নির্ভর করে।",
      },
      changed: [{ kind: "change", text: { en: "Fields back follow the slider", bn: "ফিল্ড ফেরত স্লাইডার মানে" } }, { kind: "add", text: { en: "No style is best", bn: "কোনোটাই সেরা নয়" } }],
    },
  ],
  learn: [
    { text: { en: "Why REST can need three calls", bn: "REST-এ কেন তিনটা কল লাগতে পারে" }, step: 2 },
    { text: { en: "How one GraphQL query saves calls", bn: "একটা GraphQL কোয়েরি কীভাবে কল বাঁচায়" }, step: 3 },
    { text: { en: "What a gRPC call through a stub is", bn: "স্টাবের মাধ্যমে gRPC কল কী" }, step: 4 },
    { text: { en: "How the three report errors", bn: "তিনটি এরর কীভাবে জানায়" }, step: 5 },
  ],
  recap: {
    en: "REST needed 3 calls and sent whole resources; GraphQL used 1 query and sent only the asked fields; gRPC called one method with typed messages. None is best. Sizes are example numbers.",
    bn: "REST-এ ৩টা কল লাগল আর পুরো রিসোর্স এল; GraphQL ১টা কোয়েরিতে শুধু চাওয়া ফিল্ড পাঠাল; gRPC টাইপযুক্ত মেসেজে একটা মেথড কল করল। কোনোটাই সেরা নয়। মাপগুলো উদাহরণ।",
  },
};
