# services/ai-wrapper

The guardrail service every track/edition routes through: input filtering, output filtering, system-prompt constraints, rate limiting, and logging of every AI interaction. This is Phase 0's most important build item — nothing in the track engine should call the model API directly, only through this service.

Model provider is not yet chosen — keep the provider integration behind an internal interface so swapping providers doesn't touch filtering/logging logic.

Not yet started. Exit criterion (from the MVP roadmap): a scripted prompt can be sent through this service, filtered, logged, and a response returned end-to-end, with no real UI required.
