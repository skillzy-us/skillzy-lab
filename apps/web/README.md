# apps/web

Next.js 16 app for the student experience. Currently a single interactive prototype: the **Track 1 Guided Mission** flow from the [lab concept doc](../../docs/roadmap-and-planning/skillzy-lab-concept-doc.md) — "Build a Fun Animal Facts Page."

Pick an animal → ask the AI for 3 facts → watch a simulated safety-filter check → copy the facts into a pre-made page → answer a short reflection checkpoint → publish. Matches the worked example for Track 1 exactly: fully scripted, one flagship project, ethics checkpoint baked into the flow itself.

**The AI response is simulated** (`src/lib/missions.ts` — canned facts per animal), not a real model call — this is a UX/flow prototype, not wired to `services/ai-wrapper` or a live model yet. Swapping in a real call later means replacing the `startFiltering`/response step in `src/components/GuidedMission.tsx` with an actual request to the wrapper service; the step structure (filter → response → copy → reflection → publish) is designed to match what that will look like end to end.

## Develop

```bash
npm install   # from the repo root — this is an npm workspace
npm run dev --workspace=web
```

Open [http://localhost:3000](http://localhost:3000).
