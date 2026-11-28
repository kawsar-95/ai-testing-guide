/** The icons a chip can show. A key, not a picture, so lib/ stays free of JSX. */
export type ChipIcon = "clock" | "hops" | "ttl" | "globe" | "server" | "download";

/** One live number above a stage. The value has no words, so it reads the same in every language. */
export type Chip = { label: { en: string; bn: string }; value: string; icon?: ChipIcon };
