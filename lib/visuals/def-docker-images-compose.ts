import type { VisualDef } from "./defs.ts";

/** The text of the Docker image and build cache visual. The seconds and MB are example numbers. */
export const DEF: VisualDef = {
  id: "docker-images-compose",
  title: { en: "Why one edit rebuilds so much", bn: "একটা এডিটে এত রিবিল্ড কেন" },
  promise: {
    en: "Edit one file and see which Dockerfile layers are rebuilt and which come from the build cache.",
    bn: "একটা ফাইল বদলান আর দেখুন Dockerfile-এর কোন লেয়ারগুলো আবার তৈরি হয়, কোনগুলো বিল্ড ক্যাশ থেকে আসে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Build once", bn: "একবার বিল্ড করুন" },
      body: {
        en: "Docker runs the instructions of a Dockerfile in order, and each one makes a layer. The first build runs them all. Here the source is copied before the install. Seconds are example numbers.",
        bn: "Docker Dockerfile-এর ইনস্ট্রাকশন ক্রমে চালায়, প্রতিটা একটা লেয়ার বানায়। প্রথম বিল্ডে সবগুলো চলে। এখানে ইনস্টলের আগে সোর্স কপি হয়। সেকেন্ডগুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "4 layers, all run: 94 s", bn: "৪টা লেয়ার, সব চলেছে: 94 s" } }],
    },
    {
      title: { en: "Build again", bn: "আবার বিল্ড করুন" },
      body: {
        en: "Nothing changed, so every layer comes from the build cache. A cached layer costs no time.",
        bn: "কিছু বদলায়নি, তাই প্রতিটা লেয়ার বিল্ড ক্যাশ থেকে আসে। ক্যাশের লেয়ারে কোনো সময় লাগে না।",
      },
      changed: [{ kind: "change", text: { en: "All 4 layers cached: 0 s", bn: "৪টা লেয়ারই ক্যাশে: 0 s" } }],
    },
    {
      title: { en: "Edit one file", bn: "একটা ফাইল বদলান" },
      body: {
        en: "You edit app.py. The COPY . . layer sees a change. If a layer changes, all layers after it are affected too, so the install layer goes stale as well.",
        bn: "আপনি app.py বদলান। COPY . . লেয়ার পরিবর্তন দেখে। একটা লেয়ার বদলালে তার পরের সব লেয়ার প্রভাবিত হয়, তাই install লেয়ারও পুরনো হয়ে যায়।",
      },
      changed: [{ kind: "add", text: { en: "The edited file app.py", bn: "বদলানো ফাইল app.py" } }, { kind: "change", text: { en: "3 layers stale", bn: "৩টা লেয়ার পুরনো" } }],
    },
    {
      title: { en: "Install runs again", bn: "ইনস্টল আবার চলে" },
      body: {
        en: "The stale layers run again, and that includes the slow pip install. One small edit costs 90 s, because the install comes after the copied source. Example numbers.",
        bn: "পুরনো লেয়ারগুলো আবার চলে, ধীর pip install-ও। একটা ছোট এডিটে 90 s লাগে, কারণ কপি করা সোর্সের পরে install আসে। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "3 layers run: 90 s", bn: "৩টা লেয়ার চলেছে: 90 s" } }],
    },
    {
      title: { en: "Packages first", bn: "আগে প্যাকেজ ফাইল" },
      body: {
        en: "Docker's advice: copy the package files first, then install, and only then copy the source, which changes often. The new order builds once from scratch: 95 s.",
        bn: "Docker-এর পরামর্শ: আগে package ফাইল কপি করুন, তারপর install, আর শেষে সোর্স কপি করুন, যেটা ঘনঘন বদলায়। নতুন ক্রমে প্রথমবার শুরু থেকে বিল্ড হয়: 95 s।",
      },
      changed: [{ kind: "change", text: { en: "Order: packages first", bn: "ক্রম: প্যাকেজ আগে" } }, { kind: "add", text: { en: "5 layers, all run: 95 s", bn: "৫টা লেয়ার, সব চলেছে: 95 s" } }],
    },
    {
      title: { en: "Edit again", bn: "আবার বদলান" },
      body: {
        en: "Edit app.py again. Only COPY . . and the layer after it run. The install layer comes from the cache, so the rebuild takes 2 s instead of 90 s. Try the other file with the buttons.",
        bn: "আবার app.py বদলান। শুধু COPY . . আর তার পরের লেয়ার চলে। install লেয়ার ক্যাশ থেকে আসে, তাই রিবিল্ডে 90 s-এর জায়গায় 2 s লাগে। বোতাম দিয়ে অন্য ফাইলটাও দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "2 layers run: 2 s", bn: "২টা লেয়ার চলেছে: 2 s" } }, { kind: "add", text: { en: "3 layers from the cache", bn: "৩টা লেয়ার ক্যাশ থেকে" } }],
    },
    {
      title: { en: "Multi-stage trims", bn: "মাল্টি-স্টেজ ছাঁটে" },
      body: {
        en: "A multi-stage build has more than one FROM. You copy only the artifacts you pick into the final image, and leave the rest behind. The sizes are example numbers.",
        bn: "মাল্টি-স্টেজ বিল্ডে একাধিক FROM থাকে। আপনার বাছা artifact শুধু ফাইনাল ইমেজে কপি হয়, বাকি সব পেছনে থাকে। সাইজগুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Final image: 60 MB", bn: "ফাইনাল ইমেজ: 60 MB" } }, { kind: "add", text: { en: "Build stage left behind", bn: "বিল্ড স্টেজ পেছনে রইল" } }],
    },
  ],
  learn: [
    { text: { en: "A cached layer costs no time", bn: "ক্যাশের লেয়ারে সময় লাগে না" }, step: 1 },
    { text: { en: "A changed layer affects every layer after it", bn: "বদলানো লেয়ার তার পরের সব লেয়ারকে প্রভাবিত করে" }, step: 3 },
    { text: { en: "Why the package files are copied first", bn: "কেন package ফাইল আগে কপি হয়" }, step: 5 },
    { text: { en: "A multi-stage build keeps only the final stage", bn: "মাল্টি-স্টেজ বিল্ড শুধু ফাইনাল স্টেজ রাখে" }, step: 6 },
  ],
  recap: {
    en: "A changed layer rebuilds every layer after it. Put slow, stable steps first and fast, changing steps last. The seconds and sizes are example numbers.",
    bn: "একটা বদলানো লেয়ার তার পরের সব লেয়ার আবার তৈরি করে। ধীর ও স্থির ধাপ আগে, দ্রুত ও বদলানো ধাপ শেষে রাখুন। সেকেন্ড আর সাইজ উদাহরণ সংখ্যা।",
  },
};
