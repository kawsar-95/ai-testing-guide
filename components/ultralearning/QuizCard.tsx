"use client";

import { useState } from "react";
import { getQuiz, scoreQuiz } from "@/lib/ultralearning/quizzes";
import { ULTRALEARNING_UI } from "@/lib/ultralearning/ui";
import { ULTRALEARNING_UI_BN } from "@/lib/bn/ultralearning";
import { useBn } from "@/components/i18n/useBn";
import type { TopicId } from "@/lib/ultralearning/topics";
import { DEFAULT_PASS_SCORE, type TopicMastery } from "@/lib/ultralearning/mastery";

/** One topic's active-recall quiz: pick an answer for each question, submit, see the score. */
export function QuizCard({
  topicId,
  mastery,
  onSubmit,
}: {
  topicId: TopicId;
  mastery: TopicMastery | undefined;
  onSubmit(scorePercent: number): void;
}) {
  const quiz = getQuiz(topicId);
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<number | null>(null);
  const ui = ULTRALEARNING_UI;
  const bn = ULTRALEARNING_UI_BN;
  const startLabel = useBn(mastery ? ui.quizRetake : ui.quizStart, mastery ? bn.quizRetake : bn.quizStart);
  const submitLabel = useBn(ui.quizSubmit, bn.quizSubmit);
  const closeLabel = useBn(ui.quizClose, bn.quizClose);
  const whyLabel = useBn(ui.quizWhy, bn.quizWhy);
  const sourceLabel = useBn(ui.quizSource, bn.quizSource);
  const correctLabel = useBn(ui.quizCorrect, bn.quizCorrect);
  const incorrectLabel = useBn(ui.quizIncorrect, bn.quizIncorrect);

  if (!quiz) return null;

  if (!open) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => { setOpen(true); setResult(null); setAnswers({}); }} className="btn btn-outline btn-sm">
          {startLabel}
        </button>
        {mastery && (
          <span className="font-mono text-[12px] text-text-faint">
            {ui.quizScore(mastery.bestScore)} · {ui.quizAttempts(mastery.attempts)}
          </span>
        )}
      </div>
    );
  }

  const allAnswered = quiz.questions.every((q) => answers[q.id] !== undefined);

  function submit() {
    if (!quiz) return;
    const score = scoreQuiz(quiz, answers);
    setResult(score);
    onSubmit(score);
  }

  return (
    <div className="mt-3 rounded-lg border border-border-strong p-4" data-quiz={topicId}>
      <ol className="m-0 list-none space-y-4 p-0">
        {quiz.questions.map((q, qi) => (
          <li key={q.id}>
            <p className="m-0 text-[14px] font-medium text-text">{qi + 1}. {q.prompt}</p>
            <div className="mt-2 flex flex-col gap-1" role="radiogroup" aria-label={q.prompt}>
              {q.choices.map((choice, ci) => (
                <label key={ci} className="flex cursor-pointer items-start gap-2 text-[14px] text-text-dim">
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === ci}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: ci }))}
                    disabled={result !== null}
                    className="mt-1"
                  />
                  <span>{choice}</span>
                </label>
              ))}
            </div>
            {result !== null && (
              <div className="mt-2 rounded-md border border-border-strong p-3 text-[13px] text-text-dim" role="note" data-quiz-why={q.id}>
                <p className="m-0 font-medium text-text">
                  {answers[q.id] === q.answer ? correctLabel : incorrectLabel}
                  {answers[q.id] !== q.answer && <span className="font-normal text-text-dim"> — {q.choices[q.answer]}</span>}
                </p>
                <p className="m-0 mt-1">
                  <span className="font-medium text-text">{whyLabel}: </span>
                  {q.why}
                </p>
                <p className="m-0 mt-1 font-mono text-[12px] text-text-faint">{sourceLabel}: {q.source}</p>
              </div>
            )}
          </li>
        ))}
      </ol>
      {result === null ? (
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={submit} disabled={!allAnswered} className="btn btn-outline btn-sm" data-quiz-submit>
            {submitLabel}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm">
            {closeLabel}
          </button>
        </div>
      ) : (
        <div className="mt-4" data-quiz-result>
          <p className="m-0 font-mono text-[13px] font-medium text-text">{ui.quizScore(result)}</p>
          <p className="m-0 mt-1 text-[13px] text-text-dim">
            {result >= DEFAULT_PASS_SCORE ? ui.quizPassed : ui.quizFailed}
          </p>
          <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm mt-2">
            {closeLabel}
          </button>
        </div>
      )}
    </div>
  );
}
