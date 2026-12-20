# Submission form text (run 7)

Ready to paste into the Starfield team page. The limits come from the general Starfield rules.

## Team
- Mithilesh K S
- Nixon Immanuel Motha

## Project title (80 characters at most)
Exposure Factory: five agents, one Band room, four reviewed stages

## Short description (280 characters at most)
Five coding agents in one Band room, on Claude Code, Codex and OpenCode, built all four Exposure stages from one written job. A sealed exam and a second-model Breaker forced 14 repair rounds after the supplied checks passed. No code was written by hand.

## Long description (100 words at least)
Exposure Factory is a team of five coding-agent seats in one Band Desktop room. Each seat follows a short, generic mandate, so it can be pointed at any written job.

The Lead turns the spec into a numbered requirement list and routes the work. The Builder is the only seat that writes product code. The Examiner writes a sealed exam from the spec before any code exists, then grades each revision. The Breaker runs on a different model family (Codex) and attacks every revision the way a strict judge would. It also plants three bugs per stage to measure the exam. The Analyst runs an open-weight model through OpenCode and checks the requirement list. A stage closes only when both reviewers accept the same revision and the isolated check passes.

In one run the factory closed all four stages of the Exposure track. It ended with 189 exam tests and plans that lose 60 to 74 percent less than the starting policy. The reviewers found real faults the supplied checks never tested: latency under load, broken imports, rounded large integers, empty plans, and history lost across chained backups.

The run took 41.5 hours, about 20 of them paused, and cost $96.68 at API list prices. FACTORY.md records every human action, including three neutral restart messages.

## Tracks and technologies
- Track: exposure
- Band Desktop (one room, five agent seats)
- Claude Code with claude-sonnet-5-5 (Lead, Builder, Examiner)
- Codex with gpt-6.2-sol (Breaker)
- OpenCode with opencode/deepseek-v4.1-flash-free, an open-weight model on OpenCode Zen (Analyst)
- Python standard library (the service), Docker, Playwright with Chromium (UI checks), pytest
- Go (seat wrappers)

## Links and files
- Repository: https://github.com/mithileshofficial06/exposure-factory (private until you approve making it public)
- Presentation: submission/Exposure-Factory.pdf
- Video: submission/video/out/exposure-factory-demo.mp4 (4:01, 247.5 MB, 1080p60 MP4; shows the Band room, handoffs and the result)
