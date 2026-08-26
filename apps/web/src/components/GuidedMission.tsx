"use client";

import { useState } from "react";
import { ANIMALS, REFLECTION_OPTIONS, type Animal } from "@/lib/missions";

type Step =
  | "intro"
  | "pick-animal"
  | "prompt"
  | "filtering"
  | "response"
  | "copy"
  | "reflection"
  | "published";

const STEP_ORDER: Step[] = [
  "intro",
  "pick-animal",
  "prompt",
  "filtering",
  "response",
  "copy",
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

function Shell({
  children,
  step,
}: {
  children: React.ReactNode;
  step: Step;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-gradient-to-b from-fuchsia-50 via-white to-white px-4 py-10">
      <div className="w-full max-w-xl">
        {step !== "intro" && (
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

export default function GuidedMission() {
  const [step, setStep] = useState<Step>("intro");
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [reflection, setReflection] = useState<string | null>(null);
  const [responseText, setResponseText] = useState<string | null>(null);
  const [guardrailAction, setGuardrailAction] = useState<GuardrailAction | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setStep("intro");
    setAnimal(null);
    setReflection(null);
    setResponseText(null);
    setGuardrailAction(null);
    setError(null);
  }

  async function startFiltering() {
    if (!animal) return;
    setStep("filtering");
    setError(null);

    try {
      const res = await fetch("/api/interact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          prompt_text: `Tell me 3 fun facts about a ${animal.name}`,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong — try again.");
        setStep("prompt");
        return;
      }

      setResponseText(data.response_text);
      setGuardrailAction(data.guardrail_action);
      setStep("response");
    } catch {
      setError("Couldn't reach the AI right now — try again.");
      setStep("prompt");
    }
  }

  return (
    <Shell step={step}>
      {step === "intro" && (
        <div className="flex flex-col items-center gap-5 text-center">
          <TrackBadge />
          <div className="text-5xl">🌐</div>
          <h1 className="text-2xl font-extrabold text-zinc-900 sm:text-3xl">
            Build a Fun Animal Facts Page
          </h1>
          <p className="max-w-sm text-zinc-600">
            Ask an AI for 3 fun facts about an animal you pick, then publish
            your very own page!
          </p>
          <div className="w-full pt-2">
            <BigButton onClick={() => setStep("pick-animal")}>
              Start Mission 🚀
            </BigButton>
          </div>
        </div>
      )}

      {step === "pick-animal" && (
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-zinc-900">
              Pick an animal from this list
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Which one do you want to learn about?
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {ANIMALS.map((a) => (
              <button
                key={a.id}
                onClick={() => setAnimal(a)}
                className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-4 transition-colors ${
                  animal?.id === a.id
                    ? "border-fuchsia-500 bg-fuchsia-50"
                    : "border-zinc-100 hover:border-fuchsia-200"
                }`}
              >
                <span className="text-3xl">{a.emoji}</span>
                <span className="text-sm font-semibold capitalize text-zinc-700">
                  {a.name}
                </span>
              </button>
            ))}
          </div>
          <BigButton onClick={() => setStep("prompt")} disabled={!animal}>
            Next
          </BigButton>
        </div>
      )}

      {step === "prompt" && animal && (
        <div className="flex flex-col gap-6 text-center">
          <h2 className="text-xl font-bold text-zinc-900">
            Here&apos;s your prompt
          </h2>
          <div className="rounded-2xl bg-zinc-50 p-5 text-lg text-zinc-800">
            Ask the AI to write 3 fun facts about a{" "}
            <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-100 px-3 py-1 font-bold text-fuchsia-700">
              {animal.emoji} {animal.name}
            </span>
          </div>
          <p className="text-sm text-zinc-500">
            This is exactly what gets sent to the AI — nothing else.
          </p>
          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          <BigButton onClick={startFiltering}>Ask the AI 🤖</BigButton>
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

      {step === "response" && animal && responseText && (
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-900">
              The AI&apos;s answer
            </h2>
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

      {step === "copy" && animal && responseText && (
        <div className="flex flex-col gap-5">
          <h2 className="text-center text-xl font-bold text-zinc-900">
            Your page is ready!
          </h2>
          <div className="rounded-2xl border-2 border-dashed border-fuchsia-200 bg-white p-5">
            <div className="mb-3 text-center text-2xl font-extrabold capitalize text-fuchsia-700">
              {animal.emoji} All About the {animal.name}
            </div>
            <div className="whitespace-pre-line text-sm text-zinc-700">
              {responseText}
            </div>
          </div>
          <BigButton onClick={() => setStep("reflection")}>
            Continue
          </BigButton>
        </div>
      )}

      {step === "reflection" && (
        <div className="flex flex-col gap-5">
          <div className="text-center">
            <h2 className="text-xl font-bold text-zinc-900">
              Quick check-in before you publish
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Why did you ask the AI this?
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {REFLECTION_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => setReflection(option)}
                className={`rounded-xl border-2 p-3 text-left text-sm font-medium transition-colors ${
                  reflection === option
                    ? "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700"
                    : "border-zinc-100 text-zinc-700 hover:border-fuchsia-200"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <BigButton
            onClick={() => setStep("published")}
            disabled={!reflection}
          >
            Publish my page 🎉
          </BigButton>
        </div>
      )}

      {step === "published" && animal && (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="text-6xl">🎉</div>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            You published your page!
          </h2>
          <div className="w-full rounded-2xl border-2 border-fuchsia-200 bg-fuchsia-50 p-5">
            <div className="mb-2 text-lg font-extrabold capitalize text-fuchsia-700">
              {animal.emoji} All About the {animal.name}
            </div>
            <p className="text-sm text-zinc-600">
              Live at skillzy.lab/my-page — nice work!
            </p>
          </div>
          <div className="w-full">
            <BigButton onClick={reset} variant="secondary">
              Build another mission
            </BigButton>
          </div>
        </div>
      )}
    </Shell>
  );
}
