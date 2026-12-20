# Dark Factory: team briefing

Updated 20 Dec 2026.

Team: **Mithilesh K S** and **Nixon Immanuel Motha** (GitHub: Nixon-CSE).

## 1. The hackathon

**Dark Factory Hackathon** by Starfield Labs x BAND.
Event page: https://starfieldlabs.ai/ai-hackathons/dark-factory-hackathon

- The idea: build a **"software factory"**, which is a team of AI coding agents that plans, builds and tests an app **by themselves**.
- A human sends **one message** to start a run. After that there is no steering, no approvals, no debugging hints and no reruns.
- The agents work together in a shared chat room in **BAND Desktop**. Each agent is called a "seat".
- **Deadline: Mon 21 Dec 2026, 10:30 pm IST.**

### The app the agents must build (track "Exposure")
A backend service that tracks:
- which software each deployment in a company runs;
- which security advisories that software is exposed to;
- which upgrades to make each day, given limited maintenance slots.

It comes in 4 stages, each building on the last. Stage 2 adds a browser dashboard, and stages 3 and 4 add harder cases such as package dependencies, past dates and withdrawn advisories. A hidden test tool grades the result.

### How it is judged
| Part | Weight |
|---|---|
| The factory (how the agent team is designed) | 25% |
| Exposure score (hidden automated tests of the app) | 30% |
| Agent teamwork (seen in the room log) | 25% |
| The app itself | 20% |

### Rules that disqualify an entry
- The seat instructions ("mandates") must be generic: they may not mention the task's details.
- Nobody may write product code by hand. The agents write all of it.
- The run must start in a fresh room and a fresh repo, after kick-off.
- The app must build and start in a clean container with no internet.
- Submission: a public GitHub repo, slides, and a video of up to 5 minutes that shows the BAND room.

## 2. What we built: a 5-seat factory

| Seat | Tool and model | Job |
|---|---|---|
| **Lead** | Claude Code (Sonnet) | Reads the task, splits it into stages, writes requirements, hands out work, decides when a stage is done |
| **Builder** | Claude Code (Sonnet) | Writes the code |
| **Examiner** | Claude Code (Sonnet) | Writes a **sealed exam** *before* the Builder starts, then grades the Builder's work against it |
| **Breaker** | Codex (GPT) | Tries to break the app, such as bad input, crashes and race conditions. It runs on a different AI company's model, so it judges the work with a second opinion |
| **Analyst** | OpenCode (free open-weight model) | Checks the Lead's requirement list against the spec before the build starts |

That is 5 seats on 3 different AI providers.

## 3. How we approach it

- **Tests before code.** The Examiner writes its exam first, so the Builder can't write code that only passes its own tests.
- **Independent checking.** A different seat checks every handoff, and the Breaker runs on a different model family.
- **Repair loop.** If the Examiner or the Breaker rejects work, it goes back to the Builder with the evidence, and this repeats until it passes.
- **Lessons file.** After each stage the Lead writes down what went wrong so later stages avoid it.
- **Clean seats.** The agents start without any personal settings or memory, because the rules count those as hidden instructions.
- **Practice first.** We did several practice runs and fixed the factory after each one. Run 7 was the first full success.

## 4. Current status

### We are submitting run 7
Run 8 was dropped on 20 Dec: it needs 10+ hours even without stalls, and the ChatGPT weekly limit resets only 3 hours before the deadline. Run 7 is complete:
- The agents finished **all 4 stages**, and each stage passed the strict offline check.
- The exam caught all 3 planted bugs at every stage; the reviewers found real bugs the supplied checks missed.
- 189 exam tests, 112 commits (all by the seats), $96.68 at API list prices, 41 h 32 min (about 20 h paused).
- Result repo: https://github.com/mithileshofficial06/exposure-factory (private until we submit).

**Weak points we disclose openly:**
1. Three times a seat went quiet and a short neutral "resume" message was sent. FACTORY.md lists it word for word.
2. The Analyst seat never posted in the room, because of a tool issue.
3. It was slow: 41.5 hours, about 20 of them waiting on usage limits.
4. Our Exposure score is unknown, because the graded tests are hidden.

### Submission package: ready
| Item | Where |
|---|---|
| Demo video (4:01, 1080p60, 247.5 MB) | `submission/video/out/exposure-factory-demo.mp4` (too big for GitHub; shared separately) |
| Slides (PDF) | `submission/Exposure-Factory.pdf` |
| Form text | `submission/submission-form.md` |
| Result repo with README, FACTORY.md, room log, token usage | `exposure-factory` on GitHub |

The video shows the real BAND room footage, a handoff between seats, a bug caught and fixed, the dashboard running live, the cost, and every human action.

## 5. Still to do

| # | Task | Notes |
|---|---|---|
| 1 | **Watch the video once with sound** | Check the voice and music levels |
| 2 | **Make the result repo public** | Required for judging; only when we are ready to submit |
| 3 | **Submit** | Repo URL + slides + video through the event's submission channel, before Mon 21 Dec, 10:30 pm IST; keep the receipt |

## 6. Where things are
- `mandates/`: the instructions for each seat
- `tools/`: scripts to check the setup, start a run, watch it and record the screen
- `submission/`: slides, PDF, form text; `submission/video/`: the video's source (script, animation, audio) and the final file in `out/`
- `PROGRESS.md`: the detailed log of every run
- `../exposure-factory`: the run 7 result (the app the agents built)
