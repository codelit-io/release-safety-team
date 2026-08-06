# Model Routing - Autonomous Release Team

| Task | Provider | Model | Reason | Fallback |
| --- | --- | --- | --- | --- |
| Bounded evidence extraction | OpenRouter | Fast low-cost model | Keep connected-source intake fast and economical. | Gemini Flash class |
| Evidence-backed decision | Anthropic | Claude Sonnet class | Reason conservatively across mixed provider evidence. | OpenAI reasoning model |
| Structured action handoff | OpenAI | Structured output model | Produce compact JSON fields that exact action previews can render. | OpenRouter structured model |
