import type { VisualDef } from "./defs.ts";

/** The text of the Docker Basics visual. */
export const DEF: VisualDef = {
  id: "docker-basics",
  title: { en: "Image layers and the writable layer", bn: "ইমেজ লেয়ার আর writable লেয়ার" },
  promise: {
    en: "Run a container, write a file, remove it, and see what survives.",
    bn: "একটা কন্টেইনার চালান, একটা ফাইল লিখুন, কন্টেইনার মুছুন, আর দেখুন কী টিকে থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Run a container", bn: "কন্টেইনার চালান" },
      body: {
        en: "You type docker run. The Docker client sends the request to the Docker daemon, dockerd. The daemon creates and manages images and containers.",
        bn: "আপনি docker run লেখেন। Docker ক্লায়েন্ট অনুরোধটা Docker ডেমন dockerd-কে পাঠায়। ডেমন ইমেজ ও কন্টেইনার তৈরি ও পরিচালনা করে।",
      },
      changed: [{ kind: "add", text: { en: "docker run reaches the daemon", bn: "docker run ডেমনের কাছে পৌঁছায়" } }],
    },
    {
      title: { en: "Pull the image", bn: "ইমেজ pull করুন" },
      body: {
        en: "With --pull missing, the default, the daemon pulls the image from the registry if it is not in the image cache. Docker Hub is the default registry.",
        bn: "ডিফল্ট --pull missing হলে ইমেজ ক্যাশে না থাকলে ডেমন রেজিস্ট্রি থেকে ইমেজ pull করে। Docker Hub হলো ডিফল্ট রেজিস্ট্রি।",
      },
      changed: [{ kind: "add", text: { en: "Layers arrive from the registry", bn: "রেজিস্ট্রি থেকে লেয়ার আসে" } }],
    },
    {
      title: { en: "Stack read-only layers", bn: "শুধু পড়ার লেয়ার সাজান" },
      body: {
        en: "An image is an ordered stack of layers. Each layer is a set of file changes, and once made it never changes. Example numbers: 4 layers; only 1.65 MB is from the page.",
        bn: "ইমেজ হলো লেয়ারের একটা ক্রমবদ্ধ স্তূপ। প্রতিটা লেয়ার ফাইল বদলের একটা সেট, আর তৈরি হলে আর বদলায় না। উদাহরণ সংখ্যা: ৪টা লেয়ার; শুধু 1.65 MB পেজ থেকে।",
      },
      changed: [{ kind: "add", text: { en: "4 read-only image layers", bn: "৪টা শুধু পড়ার ইমেজ লেয়ার" } }],
    },
    {
      title: { en: "Add a writable layer", bn: "writable লেয়ার যোগ করুন" },
      body: {
        en: "The container uses the image layers as they are and adds one thin writable layer of its own on top. Use the control to mount a volume or not.",
        bn: "কন্টেইনার ইমেজের লেয়ার যেমন আছে তেমনই ব্যবহার করে, আর নিজের একটা পাতলা writable লেয়ার ওপরে যোগ করে। কন্টেইনারের জন্য ভলিউম আছে কি না, কন্ট্রোল দিয়ে বেছে নিন।",
      },
      changed: [{ kind: "add", text: { en: "One thin writable layer on top", bn: "ওপরে একটা পাতলা writable লেয়ার" } }, { kind: "add", text: { en: "Container running", bn: "কন্টেইনার চলছে" } }],
    },
    {
      title: { en: "Write a file", bn: "একটা ফাইল লিখুন" },
      body: {
        en: "Files created inside a container go to the writable layer on top. The image layers do not change. With a volume, the file goes to the volume. The 4 KB is an example number.",
        bn: "কন্টেইনারের ভেতরে তৈরি ফাইল ওপরের writable লেয়ারে যায়। ইমেজ লেয়ার বদলায় না। ভলিউম থাকলে ফাইল ভলিউমে যায়। 4 KB একটা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "File a.txt, 4 KB (example)", bn: "ফাইল a.txt, 4 KB (উদাহরণ)" } }],
    },
    {
      title: { en: "Stop: layer is kept", bn: "থামান: লেয়ার থাকে" },
      body: {
        en: "A stopped container is not gone. Its configuration and its writable layer are kept. docker start brings it back with all its changes.",
        bn: "থেমে যাওয়া কন্টেইনার হারিয়ে যায় না। তার configuration আর writable লেয়ার রাখা থাকে। docker start দিলে সব পরিবর্তনসহ সে ফিরে আসে।",
      },
      changed: [{ kind: "change", text: { en: "Container stopped, layer kept", bn: "কন্টেইনার থামল, লেয়ার আছে" } }],
    },
    {
      title: { en: "Remove the container", bn: "কন্টেইনার মুছুন" },
      body: {
        en: "docker rm deletes the container and its writable layer. Data in that layer does not persist. A volume keeps its data. The four image layers never changed.",
        bn: "docker rm কন্টেইনার আর তার writable লেয়ার মুছে ফেলে। সেই লেয়ারের ডেটা থাকে না। ভলিউম নিজের ডেটা রাখে। চারটা ইমেজ লেয়ার কখনো বদলায়নি।",
      },
      changed: [{ kind: "change", text: { en: "Writable layer deleted", bn: "writable লেয়ার মুছে গেল" } }, { kind: "change", text: { en: "Only a volume keeps the file", bn: "শুধু ভলিউম ফাইল রাখে" } }],
    },
    {
      title: { en: "Run again", bn: "আবার চালান" },
      body: {
        en: "A new docker run starts a new container from the same image, with a new empty writable layer. Without a volume the file is gone; with one, it is still there.",
        bn: "নতুন docker run একই ইমেজ থেকে নতুন কন্টেইনার শুরু করে, নতুন ফাঁকা writable লেয়ারসহ। ভলিউম ছাড়া ফাইল নেই; ভলিউম থাকলে ফাইল এখনও আছে।",
      },
      changed: [{ kind: "add", text: { en: "New container, new empty layer", bn: "নতুন কন্টেইনার, নতুন ফাঁকা লেয়ার" } }],
    },
  ],
  learn: [
    { text: { en: "Image layers are read-only", bn: "ইমেজ লেয়ার শুধু পড়ার" }, step: 2 },
    { text: { en: "Each container adds one thin writable layer", bn: "প্রতিটা কন্টেইনার একটা পাতলা writable লেয়ার যোগ করে" }, step: 3 },
    { text: { en: "A stopped container keeps its layer", bn: "থামা কন্টেইনার তার লেয়ার রাখে" }, step: 5 },
    { text: { en: "docker rm loses the file unless a volume holds it", bn: "ভলিউম না থাকলে docker rm ফাইল হারায়" }, step: 6 },
  ],
  recap: {
    en: "A container adds one thin writable layer on top of read-only image layers. Without a volume, docker rm deletes the file with that layer. The sizes are examples.",
    bn: "কন্টেইনার শুধু পড়ার ইমেজ লেয়ারের ওপর একটা পাতলা writable লেয়ার যোগ করে। ভলিউম ছাড়া docker rm সেই লেয়ারসহ ফাইল মুছে দেয়। আকারগুলো উদাহরণ।",
  },
};
