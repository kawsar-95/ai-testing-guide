/**
 * The Ultralearning route and its strings: the 80/20 tier roadmap, mastery, spaced repetition, and
 * weak-area dashboard. Mirrors the shape of lib/dashboard.ts and lib/interview.ts.
 */
export const ULTRALEARNING_HOME = "/ultralearning/";

export const ULTRALEARNING_ROUTES: readonly string[] = [ULTRALEARNING_HOME];

export const ULTRALEARNING_UI = {
  navLabel: "Ultralearning",
  siteTitle: "Ultralearning Roadmap",
  description:
    "The 80/20 ultralearning plan for this site: 23 topics classified into 4 tiers, with mastery quizzes, a spaced-repetition reviewer, and weak-area analytics. All data stays in this browser.",
  eyebrow: "Ultralearning",
  heading: "The 80/20 plan",
  lede: "23 topics, classified by real practical impact into 4 tiers. Read the why, do the exercise, then pass the quiz — a page visit alone never counts as mastery.",
  docLinkLabel: "Read the full written roadmap (docs/ultralearning-roadmap.md)",
  essentialLabel: "Essential",
  optionalLabel: "Optional — learn when needed",
  effortLabel: (hours: number) => `~${hours}h focused study`,
  prereqLabel: "Prerequisites",
  prereqNone: "None",
  whyHeading: "Why it matters",
  understandHeading: "Understand",
  doHeading: "Be able to do",
  exerciseHeading: "Exercise",
  masteryHeading: "Mastery bar",
  overlapHeading: "Overlaps with",

  summaryHeading: "Your learning analytics",
  tierCompletionLabel: (tier: number, pct: number) => `Tier ${tier}: ${pct}% mastered`,
  masteredLabel: "Mastered",
  studyingLabel: "In progress",
  notStartedLabel: "Not started",

  dueHeading: "Due for review",
  dueEmpty: "Nothing is due. Keep studying new topics, or come back later.",
  dueCount: (n: number) => `${n} topic${n === 1 ? "" : "s"} due now`,
  reviewNow: "Review now",

  weakHeading: "Weak areas needing attention",
  weakEmpty: "No weak areas right now. Nice work.",
  weakReasonLowScore: "Low quiz score",
  weakReasonOverdue: "Review overdue",
  weakReasonStuck: "Studied but not yet mastered",

  quizStart: "Take the quiz",
  quizRetake: "Retake the quiz",
  quizReview: "Review quiz",
  quizSubmit: "Submit answers",
  quizClose: "Close",
  quizScore: (score: number) => `Score: ${score}%`,
  quizPassed: "Passed — topic mastered",
  quizFailed: "Not yet — review the material and try again",
  quizNextReview: (date: string) => `Next review: ${date}`,
  quizAttempts: (n: number) => `${n} attempt${n === 1 ? "" : "s"} so far`,
} as const;
