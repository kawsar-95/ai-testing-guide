import type { VisualDef } from "./defs.ts";

/** The text of the money order visual. The 3-dollar price fix and the fee slider range are example numbers. */
export const DEF: VisualDef = {
  id: "payment-zero-sum-ledger",
  title: { en: "A money order must add to zero", bn: "একটা মানি অর্ডারের যোগফল শূন্য হতেই হবে" },
  promise: {
    en: "A 20-dollar trip becomes four ledger lines that add up to zero, and a price fix is a new order, not an edit.",
    bn: "২০ ডলারের একটা ট্রিপ চারটা লেজার লাইন হয়, যাদের যোগফল শূন্য। আর দাম ঠিক করা মানে নতুন অর্ডার, এডিট নয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Card goes to provider", bn: "কার্ড যায় প্রোভাইডারে" },
      body: {
        en: "The rider app uses an SDK from the payment provider. The card details go straight to the provider, not to Uber's servers.",
        bn: "রাইডার অ্যাপ পেমেন্ট প্রোভাইডারের SDK ব্যবহার করে। কার্ডের তথ্য সরাসরি প্রোভাইডারের কাছে যায়, Uber-এর সার্ভারে নয়।",
      },
      changed: [{ kind: "add", text: { en: "Card details to the provider", bn: "কার্ডের তথ্য প্রোভাইডারে" } }],
    },
    {
      title: { en: "Token returned", bn: "টোকেন ফেরত আসে" },
      body: {
        en: "The provider sends back a token, a stand-in that lets Uber charge the card. From now on the app uses the token, not the card.",
        bn: "প্রোভাইডার একটা টোকেন ফেরত দেয়, যা কার্ডের বদলে কাজ করে এবং যা দিয়ে Uber কার্ড চার্জ করতে পারে। এখন থেকে অ্যাপ কার্ড নয়, টোকেন ব্যবহার করে।",
      },
      changed: [{ kind: "add", text: { en: "A token for the app", bn: "অ্যাপের জন্য একটা টোকেন" } }],
    },
    {
      title: { en: "Trip ends: new order", bn: "ট্রিপ শেষ: নতুন অর্ডার" },
      body: {
        en: "When the trip ends, Uber writes a money order. It lists every debit and credit between the parties of this one deal. Move the slider to change the service fee (example range).",
        bn: "ট্রিপ শেষ হলে Uber একটা মানি অর্ডার লেখে। এতে এই একটা লেনদেনের পক্ষগুলোর সব ডেবিট ও ক্রেডিট থাকে। স্লাইডার সরিয়ে সার্ভিস ফি বদলান (নমুনা সীমা)।",
      },
      changed: [{ kind: "add", text: { en: "Order 1, still empty", bn: "অর্ডার 1, এখনো খালি" } }],
    },
    {
      title: { en: "Four lines written", bn: "চারটা লাইন লেখা হয়" },
      body: {
        en: "A 20-dollar trip gives four lines. The payer escrow pays out 18 for the fare and 2 for the fee. The payee escrow gets 18. The Uber escrow gets 2.",
        bn: "২০ ডলারের ট্রিপে চারটা লাইন হয়। Payer escrow থেকে ভাড়ার ১৮ আর ফি-র ২ বের হয়। Payee escrow পায় ১৮। Uber escrow পায় ২।",
      },
      changed: [{ kind: "add", text: { en: "4 lines: out 18, out 2, in 18, in 2", bn: "৪ লাইন: বের 18, বের 2, জমা 18, জমা 2" } }],
    },
    {
      title: { en: "The sum must be zero", bn: "যোগফল শূন্য হতেই হবে" },
      body: {
        en: "Before it saves, Uber runs pre-commit validations. One check adds all lines: minus 20, plus 18, plus 2 is zero. So the system never creates or destroys money.",
        bn: "সেভ করার আগে Uber pre-commit validation চালায়। একটা চেক সব লাইন যোগ করে: মাইনাস 20, প্লাস 18, প্লাস 2 হলো শূন্য। তাই সিস্টেম কখনো টাকা তৈরি বা নষ্ট করে না।",
      },
      changed: [{ kind: "add", text: { en: "Check: sum = 0", bn: "চেক: যোগফল = 0" } }],
    },
    {
      title: { en: "Order saved, locked", bn: "অর্ডার সেভ, লক করা" },
      body: {
        en: "The order passes and is saved. A money order never changes after Uber writes it. Uber says this immutability keeps the audit trail clean.",
        bn: "অর্ডার চেকে পাস করে সেভ হয়। Uber একবার লেখার পর মানি অর্ডার আর কখনো বদলায় না। Uber বলে, এই immutability অডিট ট্রেইল পরিষ্কার রাখে।",
      },
      changed: [{ kind: "change", text: { en: "Order 1 is saved and locked", bn: "অর্ডার 1 সেভ ও লক" } }],
    },
    {
      title: { en: "Fare adjusted", bn: "ভাড়া ঠিক করা হলো" },
      body: {
        en: "The trip price is adjusted, here down by 3 dollars (example numbers). Order 1 cannot be edited. Uber will write a new order for the difference.",
        bn: "ট্রিপের দাম ঠিক করা হয়, এখানে ৩ ডলার কমে (নমুনা সংখ্যা)। অর্ডার 1 এডিট করা যায় না। পার্থক্যের জন্য Uber একটা নতুন অর্ডার লিখবে।",
      },
      changed: [{ kind: "add", text: { en: "Fare fix of 3 (example)", bn: "ভাড়া কমে 3 (নমুনা)" } }],
    },
    {
      title: { en: "Correction order added", bn: "সংশোধনের অর্ডার যোগ" },
      body: {
        en: "Order 2 holds only the difference: 3 dollars back from the payee to the payer (example numbers). Its lines also add up to zero. Order 1 stays as it was.",
        bn: "অর্ডার 2-এ শুধু পার্থক্যটা থাকে: payee থেকে payer-এর কাছে ৩ ডলার ফেরত (নমুনা সংখ্যা)। এর লাইনগুলোর যোগফলও শূন্য। অর্ডার 1 আগের মতোই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Order 2: 3 back, sum = 0", bn: "অর্ডার 2: 3 ফেরত, যোগফল = 0" } }],
    },
  ],
  learn: [
    { text: { en: "Why the card goes to the provider and the app keeps a token", bn: "কেন কার্ড প্রোভাইডারে যায় আর অ্যাপ টোকেন রাখে" }, step: 1 },
    { text: { en: "How a 20-dollar trip becomes four lines", bn: "২০ ডলারের ট্রিপ কীভাবে চারটা লাইন হয়" }, step: 3 },
    { text: { en: "Why the lines of an order must add to zero", bn: "কেন অর্ডারের লাইনের যোগফল শূন্য হতে হয়" }, step: 4 },
    { text: { en: "Why a saved order never changes", bn: "কেন সেভ করা অর্ডার কখনো বদলায় না" }, step: 5 },
    { text: { en: "How a price fix is a new order", bn: "দাম ঠিক করা কীভাবে নতুন অর্ডার হয়" }, step: 7 },
  ],
  recap: {
    en: "A money order lists debits and credits that add up to zero, so money is never created or destroyed. A saved order never changes. A price fix is a new order for the difference.",
    bn: "মানি অর্ডারে ডেবিট ও ক্রেডিট থাকে যাদের যোগফল শূন্য, তাই টাকা কখনো তৈরি বা নষ্ট হয় না। সেভ করা অর্ডার বদলায় না। দাম ঠিক করা মানে পার্থক্যের জন্য নতুন অর্ডার।",
  },
};
