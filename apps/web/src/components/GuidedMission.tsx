"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getMission,
  buildPromptText,
  type PickerOption,
  type ReflectionQuestion,
} from "@/lib/missions";

type Step =
  | "intro"
  | "pick-topic"
  | "prompt"
  | "filtering"
  | "response"
  | "copy"
  | "self-check"
  | "reflection"
  | "published";

const STEP_ORDER: Step[] = [
  "pick-topic",
  "prompt",
  "filtering",
  "response",
  "copy",
  "self-check",
  "reflection",
  "published",
];

function TrackBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-100 px-3 py-1 text-sm font-semibold text-fuchsia-700">
      🌱 Track 1 · Guided Mission
    </span>
  );
}

function ProgressDots({ step }: { step: Step }) {
  const idx = STEP_ORDER.indexOf(step);
  return (
    <div className="flex items-center justify-center gap-1.5">
      {STEP_ORDER.map((s, i) => (
        <span
          key={s}
          className={`h-1.5 rounded-full transition-all ${
            i <= idx ? "w-6 bg-fuchsia-500" : "w-3 bg-zinc-200"
          }`}
        />
      ))}
    </div>
  );
}

function XpPill({ xp }: { xp: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
      ⚡ {xp} XP
    </span>
  );
}

function Shell({
  children,
  step,
  xp,
  showXp,
}: {
  children: React.ReactNode;
  step: Step;
  xp: number;
  showXp: boolean;
}) {
  const showDots = step !== "intro";
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-gradient-to-b from-fuchsia-50 via-white to-white px-4 py-10">
      <div className="w-full max-w-xl">
        {showXp && (
          <div className="mb-3 flex justify-end">
            <XpPill xp={xp} />
          </div>
        )}
        {showDots && (
          <div className="mb-6">
            <ProgressDots step={step} />
          </div>
        )}
        <div className="rounded-3xl border border-fuchsia-100 bg-white p-8 shadow-xl shadow-fuchsia-100/50 sm:p-10">
          {children}
        </div>
      </div>
    </div>
  );
}

function GuardrailBadge({ action }: { action: "allowed" | "blocked" | "modified" | null }) {
  if (action === "blocked") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
        🛡 Blocked by safety filter
      </span>
    );
  }
  if (action === "modified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
        ✓ Filtered & adjusted
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
      ✓ Filtered safe
    </span>
  );
}

function BigButton({
  onClick,
  children,
  disabled,
  variant = "primary",
}: {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}) {
  const base =
    "w-full rounded-2xl px-6 py-4 text-lg font-bold transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40";
  const styles =
    variant === "primary"
      ? "bg-fuchsia-600 text-white shadow-lg shadow-fuchsia-300 hover:bg-fuchsia-700"
      : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200";
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}

type GuardrailAction = "allowed" | "blocked" | "modified";

/**
 * Fire-and-forget telemetry for a finished mission (hints used, time to
 * complete, reflection answers). This is a placeholder sink, not durable
 * storage — see apps/web/src/app/api/mission-events/route.ts for why, and
 * docs/mvp-tasks.md / docs/curriculum/skillzy-lab-mvp-research.md for the
 * real backend logging this is meant to make easy to wire in later.
 */
function logMissionEvent(payload: Record<string, unknown>) {
  fetch("/api/mission-events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Best-effort only — never block the kid's flow on telemetry.
  });
}

function QuestionField({
  question,
  value,
  onChange,
}: {
  question: ReflectionQuestion;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-zinc-700">{question.prompt}</p>
      {question.kind === "choice" ? (
        <div className="flex flex-col gap-2">
          {question.options.map((option) => (
            <button
              key={option}
              onClick={() => onChange(option)}
              className={`rounded-xl border-2 p-3 text-left text-sm font-medium transition-colors ${
                value === option
                  ? "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700"
                  : "border-zinc-100 text-zinc-700 hover:border-fuchsia-200"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={question.placeholder}
            rows={3}
            className="w-full rounded-xl border-2 border-zinc-100 p-3 text-sm text-zinc-800 outline-none focus:border-fuchsia-300"
          />
          <p className="text-right text-xs text-zinc-400">
            {value.trim().length}/{question.minLength} characters
          </p>
        </>
      )}
    </div>
  );
}

function isQuestionAnswered(question: ReflectionQuestion, answer: string): boolean {
  if (question.kind === "choice") return answer.length > 0;
  return answer.trim().length >= question.minLength;
}

export default function GuidedMission({ missionId }: { missionId: string }) {
  const router = useRouter();
  const mission = getMission(missionId) ?? null;
  const [step, setStep] = useState<Step>("intro");
  const [topic, setTopic] = useState<PickerOption | null>(null);
  const [blankValues, setBlankValues] = useState<Record<string, number>>({});
  const [selfCheckAnswers, setSelfCheckAnswers] = useState<Record<string, string>>({});
  const [reflectionAnswers, setReflectionAnswers] = useState<Record<string, string>>({});
  const [responseText, setResponseText] = useState<string | null>(null);
  const [guardrailAction, setGuardrailAction] = useState<GuardrailAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [xp, setXp] = useState(0);
  const [askAiXpAwarded, setAskAiXpAwarded] = useState(false);
  const [hintIndex, setHintIndex] = useState(-1);
  const missionStartedAt = useRef<number | null>(null);

  function resetMissionState() {
    setTopic(null);
    setBlankValues({});
    setSelfCheckAnswers({});
    setReflectionAnswers({});
    setResponseText(null);
    setGuardrailAction(null);
    setError(null);
    setXp(0);
    setAskAiXpAwarded(false);
    setHintIndex(-1);
    missionStartedAt.current = null;
  }

  function backToMissionSelect() {
    router.push("/labs");
  }

  function restartSameMission() {
    resetMissionState();
    setStep("intro");
  }

  function startMission() {
    missionStartedAt.current = Date.now();
    setStep("pick-topic");
  }

  function confirmTopic() {
    if (!mission || !topic) return;
    setXp((x) => x + mission.xp.pickTopic);
    setStep("prompt");
  }

  function cycleBlank(id: string, optionsLength: number) {
    setBlankValues((prev) => ({
      ...prev,
      [id]: ((prev[id] ?? 0) + 1) % optionsLength,
    }));
  }

  function revealNextHint() {
    if (!mission) return;
    setHintIndex((i) => Math.min(i + 1, mission.hints.length - 1));
  }

  const promptText = useMemo(() => {
    if (!mission || !topic) return "";
    return buildPromptText(mission, topic, blankValues);
  }, [mission, topic, blankValues]);

  async function startFiltering() {
    if (!mission || !topic) return;
    setStep("filtering");
    setError(null);

    try {
      const res = await fetch("/api/interact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt_text: promptText }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong — try again.");
        setStep("prompt");
        return;
      }

      setResponseText(data.response_text);
      setGuardrailAction(data.guardrail_action);
      if (!askAiXpAwarded) {
        setXp((x) => x + mission.xp.askAI);
        setAskAiXpAwarded(true);
      }
      setStep("response");
    } catch {
      setError("Couldn't reach the AI right now — try again.");
      setStep("prompt");
    }
  }

  const reflectionValid = useMemo(() => {
    if (!mission) return false;
    return mission.reflectionQuestions.every((q) =>
      isQuestionAnswered(q, reflectionAnswers[q.id] ?? ""),
    );
  }, [mission, reflectionAnswers]);

  const selfCheckValid = useMemo(() => {
    if (!mission?.selfCheck) return true;
    return mission.selfCheck.every((q) => isQuestionAnswered(q, selfCheckAnswers[q.id] ?? ""));
  }, [mission, selfCheckAnswers]);

  function goToSelfCheckOrReflection() {
    setStep(mission?.selfCheck ? "self-check" : "reflection");
  }

  function askAgain() {
    setSelfCheckAnswers({});
    setError(null);
    setStep("prompt");
  }

  function publish() {
    if (!mission || !topic || !reflectionValid) return;
    const finalXp = xp + mission.xp.reflection + mission.xp.publish;
    setXp(finalXp);

    logMissionEvent({
      mission_id: mission.id,
      topic_id: topic.id,
      prompt_text: promptText,
      guardrail_action: guardrailAction,
      hints_used: hintIndex + 1,
      time_to_complete_ms: missionStartedAt.current
        ? Date.now() - missionStartedAt.current
        : null,
      self_check: mission.selfCheck ? selfCheckAnswers : undefined,
      reflection: reflectionAnswers,
      xp_earned: finalXp,
    });

    setStep("published");
  }

  if (!mission) {
    return (
      <Shell step={step} xp={0} showXp={false}>
        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="text-xl font-extrabold text-zinc-900">Mission not found</h1>
          <p className="text-sm text-zinc-500">That mission doesn&apos;t exist (yet).</p>
          <BigButton onClick={backToMissionSelect}>← Choose a mission</BigButton>
        </div>
      </Shell>
    );
  }

  return (
    <Shell step={step} xp={xp} showXp={step !== "intro"}>
      {step === "intro" && (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex items-center gap-2">
            <TrackBadge />
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-sm font-semibold text-zinc-600">
              {mission.difficultyEmoji} {mission.difficultyLabel}
            </span>
          </div>
          <div className="text-5xl">{mission.emoji}</div>
          <h1 className="text-2xl font-extrabold text-zinc-900 sm:text-3xl">
            {mission.title}
          </h1>
          <p className="max-w-sm text-zinc-600">{mission.tagline}</p>
          <div className="w-full pt-2">
            <BigButton onClick={startMission}>Start Mission 🚀</BigButton>
          </div>
          <button
            onClick={backToMissionSelect}
            className="text-sm font-medium text-zinc-400 hover:text-zinc-600"
          >
            ← Choose a different mission
          </button>
        </div>
      )}

      {step === "pick-topic" && (
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-zinc-900">{mission.pickerLabel}</h2>
            <p className="mt-1 text-sm text-zinc-500">{mission.pickerHint}</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {mission.pickerOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setTopic(option)}
                className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-4 transition-colors ${
                  topic?.id === option.id
                    ? "border-fuchsia-500 bg-fuchsia-50"
                    : "border-zinc-100 hover:border-fuchsia-200"
                }`}
              >
                <span className="text-3xl">{option.emoji}</span>
                <span className="text-sm font-semibold capitalize text-zinc-700">
                  {option.label}
                </span>
              </button>
            ))}
          </div>
          <BigButton onClick={confirmTopic} disabled={!topic}>
            Next {topic && `(+${mission.xp.pickTopic} XP)`}
          </BigButton>
        </div>
      )}

      {step === "prompt" && topic && (
        <div className="flex flex-col gap-6 text-center">
          <h2 className="text-xl font-bold text-zinc-900">Here&apos;s your prompt</h2>
          <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 rounded-2xl bg-zinc-50 p-5 text-lg text-zinc-800">
            {mission.promptSegments.map((segment, i) => {
              if (segment.type === "text") {
                return <span key={i}>{segment.value}</span>;
              }
              if (segment.type === "topic") {
                return (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 rounded-full bg-fuchsia-100 px-3 py-1 font-bold text-fuchsia-700"
                  >
                    {topic.emoji} {topic.label}
                  </span>
                );
              }
              const value =
                segment.options[(blankValues[segment.id] ?? 0) % segment.options.length];
              return (
                <button
                  key={segment.id}
                  onClick={() => cycleBlank(segment.id, segment.options.length)}
                  title="Tap to change this word"
                  className="inline-flex items-center gap-1 rounded-full border-2 border-dashed border-fuchsia-300 bg-white px-3 py-1 font-bold text-fuchsia-600 transition-colors hover:bg-fuchsia-50"
                >
                  {value} ✎
                </button>
              );
            })}
          </div>
          <p className="text-sm text-zinc-500">
            Tap the dashed words to change them — this is exactly what gets
            sent to the AI.
          </p>

          <div className="flex flex-col items-center gap-2">
            {hintIndex >= 0 && (
              <p className="rounded-xl bg-fuchsia-50 p-3 text-left text-sm text-fuchsia-700">
                💡 {mission.hints[hintIndex]}
              </p>
            )}
            {hintIndex < mission.hints.length - 1 && (
              <button
                onClick={revealNextHint}
                className="text-sm font-semibold text-fuchsia-500 hover:text-fuchsia-700"
              >
                {hintIndex === -1 ? "💡 Need an idea?" : "Show me another hint"}
              </button>
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          <BigButton onClick={startFiltering}>
            Ask the AI 🤖 (+{mission.xp.askAI} XP)
          </BigButton>
        </div>
      )}

      {step === "filtering" && (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-fuchsia-200 border-t-fuchsia-600" />
          <p className="font-semibold text-zinc-700">
            Checking with our safety filters…
          </p>
          <p className="text-sm text-zinc-500">
            Every question and every answer gets checked before you see it.
          </p>
        </div>
      )}

      {step === "response" && topic && responseText && (
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-900">The AI&apos;s answer</h2>
            <GuardrailBadge action={guardrailAction} />
          </div>
          <div className="whitespace-pre-line rounded-2xl bg-fuchsia-50 p-4 text-zinc-800">
            {responseText}
          </div>
          <BigButton onClick={() => setStep("copy")}>
            Copy this into my page →
          </BigButton>
        </div>
      )}

      {step === "copy" && topic && responseText && (
        <div className="flex flex-col gap-5">
          <h2 className="text-center text-xl font-bold text-zinc-900">
            Your page is ready!
          </h2>
          <div className="rounded-2xl border-2 border-dashed border-fuchsia-200 bg-white p-5">
            <div className="mb-3 text-center text-2xl font-extrabold capitalize text-fuchsia-700">
              {topic.emoji} {mission.pageTitle(topic)}
            </div>
            <div className="whitespace-pre-line text-sm text-zinc-700">{responseText}</div>
          </div>
          <BigButton onClick={goToSelfCheckOrReflection}>Continue</BigButton>
        </div>
      )}

      {step === "self-check" && mission.selfCheck && (
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-zinc-900">Check your work</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Was the AI&apos;s answer actually what you asked for?
            </p>
          </div>

          {mission.selfCheck.map((q) => (
            <QuestionField
              key={q.id}
              question={q}
              value={selfCheckAnswers[q.id] ?? ""}
              onChange={(value) => setSelfCheckAnswers((prev) => ({ ...prev, [q.id]: value }))}
            />
          ))}

          <div className="grid gap-3 sm:grid-cols-2">
            {mission.allowRevise && (
              <BigButton onClick={askAgain} variant="secondary">
                ↺ Ask Again
              </BigButton>
            )}
            <BigButton
              onClick={() => setStep("reflection")}
              disabled={!selfCheckValid}
            >
              Continue
            </BigButton>
          </div>
        </div>
      )}

      {step === "reflection" && (
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-zinc-900">
              Quick check-in before you publish
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              This is what shows your grown-up (or teacher) what you learned.
            </p>
          </div>

          {mission.reflectionQuestions.map((q) => (
            <QuestionField
              key={q.id}
              question={q}
              value={reflectionAnswers[q.id] ?? ""}
              onChange={(value) => setReflectionAnswers((prev) => ({ ...prev, [q.id]: value }))}
            />
          ))}

          <BigButton onClick={publish} disabled={!reflectionValid}>
            Publish my page 🎉 (+{mission.xp.reflection + mission.xp.publish} XP)
          </BigButton>
        </div>
      )}

      {step === "published" && topic && (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="text-6xl">🎉</div>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            You published your page!
          </h2>
          <div className="w-full rounded-2xl border-2 border-fuchsia-200 bg-fuchsia-50 p-5">
            <div className="mb-2 text-lg font-extrabold capitalize text-fuchsia-700">
              {topic.emoji} {mission.pageTitle(topic)}
            </div>
            <p className="text-sm text-zinc-600">
              Live at skillzy.lab/my-page — nice work!
            </p>
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-700">
            ⚡ {xp} XP earned this mission
          </div>
          <div className="grid w-full gap-3 sm:grid-cols-2">
            <BigButton onClick={restartSameMission} variant="secondary">
              Try this mission again
            </BigButton>
            <BigButton onClick={backToMissionSelect} variant="secondary">
              Choose another mission
            </BigButton>
          </div>
        </div>
      )}
    </Shell>
  );
}
