import type { VisualDef } from "./defs.ts";

/** The text of the "server HTML to a live button" visual. File sizes are example numbers. */
export const DEF: VisualDef = {
  id: "nextjs-server-client",
  title: { en: "From server HTML to a live button", bn: "সার্ভারের HTML থেকে চালু বাটন" },
  promise: {
    en: "Watch a page render on the server, arrive as HTML, then hydrate into a working button. Switch the counter between Server and use client.",
    bn: "দেখুন একটা পেজ সার্ভারে রেন্ডার হয়, HTML হয়ে আসে, তারপর hydrate হয়ে কাজ করা বাটন হয়। কাউন্টারটা Server আর use client-এর মধ্যে বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Server renders the page", bn: "সার্ভার পেজ রেন্ডার করে" },
      body: {
        en: "By default a page is a Server Component. It renders on the server, and it can use API keys and tokens without exposing them to the client.",
        bn: "ডিফল্টভাবে পেজ একটা Server Component। এটা সার্ভারে রেন্ডার হয়, আর API key ও টোকেন ক্লায়েন্টের কাছে প্রকাশ না করেই ব্যবহার করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Page renders on the server", bn: "পেজ সার্ভারে রেন্ডার হয়" } }],
    },
    {
      title: { en: "HTML streams out", bn: "HTML বেরিয়ে আসে" },
      body: {
        en: "The result of the render streams to the client. The first HTML is static: the button is in it, but no JavaScript is attached.",
        bn: "রেন্ডারের ফলাফল ক্লায়েন্টে stream হয়। প্রথম HTML স্থির: তাতে বাটন আছে, কিন্তু কোনো JavaScript জোড়া নেই।",
      },
      changed: [{ kind: "add", text: { en: "HTML reaches the browser", bn: "HTML ব্রাউজারে পৌঁছায়" } }],
    },
    {
      title: { en: "Page shows, button dead", bn: "পেজ দেখা যায়, বাটন মৃত" },
      body: {
        en: "The browser shows the page at once. The button is only HTML, so a click does nothing yet. Use the switch to choose whether the counter file has use client.",
        bn: "ব্রাউজার সাথে সাথে পেজ দেখায়। বাটন এখন শুধু HTML, তাই ক্লিকে কিছু হয় না। সুইচ দিয়ে ঠিক করুন কাউন্টার ফাইলে use client থাকবে কি না।",
      },
      changed: [{ kind: "add", text: { en: "Button visible but grey", bn: "বাটন দেখা যায় কিন্তু ধূসর" } }],
    },
    {
      title: { en: "JS bundle loads", bn: "JS বান্ডল লোড হয়" },
      body: {
        en: "A file with use client is a Client Component. It goes into the client bundle, and so does everything it imports. A Server Component adds nothing. Sizes here are example numbers.",
        bn: "use client থাকা ফাইল একটা Client Component। সেটা ক্লায়েন্ট বান্ডলে যায়, আর সে যা import করে তা-ও যায়। Server Component কিছুই যোগ করে না। সাইজগুলো নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Bundle: 40 + 15 KB (example)", bn: "বান্ডল: 40 + 15 KB (নমুনা)" } },
        { kind: "change", text: { en: "Server only: 0 KB", bn: "শুধু Server হলে: 0 KB" } },
      ],
    },
    {
      title: { en: "Hydration attaches onClick", bn: "Hydration-এ onClick জোড়ে" },
      body: {
        en: "JavaScript hydrates the Client Component: hydration attaches the event handlers to the HTML. Now the button is interactive. A Server Component has nothing to hydrate.",
        bn: "JavaScript Client Component-কে hydrate করে: hydration HTML-এর সাথে event handler জুড়ে দেয়। এখন বাটন interactive। Server Component-এ hydrate করার কিছু নেই।",
      },
      changed: [{ kind: "change", text: { en: "Button goes live: 1 / 1", bn: "বাটন চালু হলো: 1 / 1" } }],
    },
    {
      title: { en: "Click updates state", bn: "ক্লিকে state বদলায়" },
      body: {
        en: "A click runs the onClick handler. useState gives a setter that updates the value and renders the component again, so the count becomes 1. Without use client, nothing happens.",
        bn: "ক্লিকে onClick handler চলে। useState একটা setter দেয় যা মান বদলে component আবার render করায়, তাই সংখ্যা হয় 1। use client না থাকলে কিছুই হয় না।",
      },
      changed: [{ kind: "change", text: { en: "In cart: 0 to 1", bn: "কার্টে: 0 থেকে 1" } }],
    },
    {
      title: { en: "Secrets stay on server", bn: "Secret সার্ভারেই থাকে" },
      body: {
        en: "The API key is used only in the Server Component. It is not in the client bundle, so the browser holds 0 keys. Only code in the bundle reaches the browser.",
        bn: "API key শুধু Server Component-এ ব্যবহার হয়। সেটা ক্লায়েন্ট বান্ডলে নেই, তাই ব্রাউজারে key আছে 0টা। শুধু বান্ডলের কোডই ব্রাউজারে পৌঁছায়।",
      },
      changed: [{ kind: "add", text: { en: "Secrets exposed: 0", bn: "প্রকাশ পাওয়া secret: 0" } }],
    },
  ],
  learn: [
    { text: { en: "Pages render on the server by default", bn: "পেজ ডিফল্টভাবে সার্ভারে রেন্ডার হয়" }, step: 0 },
    { text: { en: "Why the first HTML is static", bn: "প্রথম HTML কেন স্থির" }, step: 2 },
    { text: { en: "What use client adds to the bundle", bn: "use client বান্ডলে কী যোগ করে" }, step: 3 },
    { text: { en: "What hydration does", bn: "Hydration কী করে" }, step: 4 },
    { text: { en: "Why secrets stay on the server", bn: "Secret কেন সার্ভারে থাকে" }, step: 6 },
  ],
  recap: {
    en: "A Server Component adds 0 KB to the bundle and keeps secrets on the server. A use client file adds itself plus its imports, and hydration makes its button work. File sizes are examples.",
    bn: "Server Component বান্ডলে 0 KB যোগ করে আর secret সার্ভারে রাখে। use client ফাইল নিজেকে ও তার import-গুলো যোগ করে, আর hydration তার বাটন চালু করে। ফাইলের সাইজ নমুনা।",
  },
};
