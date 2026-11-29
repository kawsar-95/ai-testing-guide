import type { VisualDef } from "./defs.ts";

/** The text of the SQL NULL and joins visual. The tables are the page's Try it example. */
export const DEF: VisualDef = {
  id: "sql-null-and-joins",
  title: { en: "NULL, LEFT JOIN, and COUNT", bn: "NULL, LEFT JOIN আর COUNT" },
  promise: {
    en: "See a LEFT JOIN make a NULL row, then see why = NULL finds nothing and COUNT(*) differs from COUNT(column).",
    bn: "দেখুন LEFT JOIN কীভাবে NULL row বানায়, আর কেন = NULL কিছু পায় না এবং COUNT(*) আর COUNT(column) আলাদা হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Two tables", bn: "দুটো টেবিল" },
      body: {
        en: "customers holds Asha, Rafi and Mina. orders holds 10 and 11 for Asha, and 12 for Rafi. Mina has no order.",
        bn: "customers-এ আছে Asha, Rafi আর Mina। orders-এ Asha-র 10 ও 11, আর Rafi-র 12। Mina-র কোনো অর্ডার নেই।",
      },
      changed: [{ kind: "add", text: { en: "customers: 3 rows", bn: "customers: 3টি row" } }, { kind: "add", text: { en: "orders: 3 rows", bn: "orders: 3টি row" } }],
    },
    {
      title: { en: "INNER JOIN", bn: "INNER JOIN (ইনার)" },
      body: {
        en: "An INNER JOIN keeps only rows that match: 3 rows. Mina has no match, so she is gone. Flip the switch to LEFT JOIN and watch her come back.",
        bn: "INNER JOIN শুধু মিলে যাওয়া row রাখে: 3 row। Mina-র মিল নেই, তাই সে বাদ। সুইচ LEFT JOIN-এ দিন, সে ফিরে আসবে।",
      },
      changed: [{ kind: "add", text: { en: "Result: 3 rows", bn: "ফলাফল: 3 row" } }, { kind: "add", text: { en: "Mina is missing", bn: "Mina নেই" } }],
    },
    {
      title: { en: "LEFT JOIN keeps Mina", bn: "LEFT JOIN-এ Mina থাকে" },
      body: {
        en: "In a LEFT JOIN, a left row with no match gets a right side of NULL. Mina appears once, with NULL in orders.id. The result has 4 rows.",
        bn: "LEFT JOIN-এ বাঁ দিকের মিলহীন row-র ডান দিক হয় NULL। Mina একবার আসে, orders.id-তে NULL নিয়ে। ফলাফলে 4 row।",
      },
      changed: [{ kind: "change", text: { en: "Result: 4 rows", bn: "ফলাফল: 4 row" } }, { kind: "add", text: { en: "Mina row: NULL", bn: "Mina-র row: NULL" } }],
    },
    {
      title: { en: "IS NULL finds her", bn: "IS NULL তাকে খোঁজে" },
      body: {
        en: "WHERE orders.id IS NULL keeps the rows where the right side is NULL. Only Mina is left. With INNER JOIN there is no NULL row, so nothing comes back.",
        bn: "WHERE orders.id IS NULL সেই row রাখে, যার ডান দিক NULL। শুধু Mina থাকে। INNER JOIN-এ NULL row নেই, তাই কিছুই আসে না।",
      },
      changed: [{ kind: "change", text: { en: "Result: 1 row, Mina", bn: "ফলাফল: 1 row, Mina" } }],
    },
    {
      title: { en: "= NULL finds nothing", bn: "= NULL কিছু পায় না" },
      body: {
        en: "A comparison with NULL gives NULL, never true. So WHERE orders.id = NULL returns no rows, even though Mina's value is NULL. Use IS NULL.",
        bn: "NULL-এর সাথে তুলনার ফল NULL, কখনো সত্য নয়। তাই WHERE orders.id = NULL কোনো row দেয় না, Mina-র মান NULL হলেও। IS NULL ব্যবহার করুন।",
      },
      changed: [{ kind: "change", text: { en: "Result: 0 rows", bn: "ফলাফল: 0 row" } }, { kind: "add", text: { en: "Every test gives NULL", bn: "প্রতিটা পরীক্ষার ফল NULL" } }],
    },
    {
      title: { en: "COUNT(*) vs COUNT(col)", bn: "COUNT(*) বনাম COUNT(col)" },
      body: {
        en: "COUNT(*) counts every row: 4. COUNT(orders.id) skips NULL: 3. For Mina alone, COUNT(*) gives 1 and COUNT(orders.id) gives 0. Count a column of the right table.",
        bn: "COUNT(*) প্রতিটা row গোনে: 4। COUNT(orders.id) NULL বাদ দেয়: 3। শুধু Mina-র জন্য COUNT(*) দেয় 1, COUNT(orders.id) দেয় 0। ডান টেবিলের একটা column গুনুন।",
      },
      changed: [{ kind: "add", text: { en: "COUNT(*) = 4", bn: "গণনা COUNT(*) = 4" } }, { kind: "add", text: { en: "COUNT(orders.id) = 3", bn: "গণনা COUNT(orders.id) = 3" } }],
    },
  ],
  learn: [
    { text: { en: "What a LEFT JOIN does to a row with no match", bn: "মিলহীন row-র সাথে LEFT JOIN কী করে" }, step: 2 },
    { text: { en: "How IS NULL finds rows with no partner", bn: "IS NULL কীভাবে জোড়াহীন row খোঁজে" }, step: 3 },
    { text: { en: "Why = NULL never matches", bn: "কেন = NULL কখনো মেলে না" }, step: 4 },
    { text: { en: "How COUNT(*) and COUNT(column) differ", bn: "COUNT(*) আর COUNT(column)-এর পার্থক্য" }, step: 5 },
  ],
  recap: {
    en: "A LEFT JOIN keeps Mina with NULL, IS NULL finds her, = NULL never does, and COUNT(*) counts her row while COUNT(orders.id) skips it.",
    bn: "LEFT JOIN Mina-কে NULL-সহ রাখে, IS NULL তাকে খোঁজে, = NULL কখনো খোঁজে না, আর COUNT(*) তার row গোনে কিন্তু COUNT(orders.id) বাদ দেয়।",
  },
};
