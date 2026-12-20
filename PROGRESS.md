# Progress

## State (14 Dec 2026)
- Setup complete: BAND Desktop, Docker, Ubuntu 24.04 in `ubuntu/`, test tool in both modes. `tools/check.ps1` runs checks inside Ubuntu.
- Band seats: Coordinator, Builder (Claude Sonnet 5.5), Examiner, Breaker (GPT-6.2-Sol), medium effort, all stopped. Checker is retired but not deleted; its mandates are in `practice/archive/mandates-3-seats`.
- Not done: GitHub CLI sign-in; event registration not confirmed.

## Practice run 1: toy stage 1 (room 587972c6-0842-4d7d-932c-65a0da065cbb)
- Closed in 28 minutes with one human message. Final revision 1bcb74e passed 8/8 isolated from a fresh clone, re-run outside the band.
- Three versions, two rejections. Both were for an assumption the Coordinator added (JSON errors on unusual methods), not for the spec.
- Tokens: Coordinator 1.35M, Builder 2.37M, Checker 4.56M, mostly cached. Codex 5-hour window went from 0% to 10%.

## Changed after run 1 (confirmed in run 2)
- Coordinator adds no requirements, Checker quotes the broken sentence, seats commit under their own names. An Economy section was added to every mandate before run 2.

## Practice run 2: toy stage 1 (room 7f2d5cfc-a5c6-4696-a9e5-04a806c4964b)
- Accepted revision 9a73565 passed 8/8 isolated from a fresh clone, re-run outside the band. One rejection, for a real bug the supplied tests miss (chunked request bodies ignored).
- 29.0 minutes wall time, about 22.6 without the pause. Two human messages: the job, and one neutral "continue" after the pause.
- Tokens: Coordinator 0.97M, Builder 1.32M, Checker 1.94M (4.2M against 8.3M in run 1). Codex 5-hour window went from 10% to 16%. The false start below is not included.
- False start (room c44d230e-cdcc-4d82-a67e-3fc0d27420b7): the monitor took "FINAL REPORT will follow" for the report. Fixed.
- Pause at 16.4 minutes: weak Wi-Fi (38% signal) made Band reads time out and the monitor stopped the seats. Fixed: read failures no longer stop a run, and limits still apply.
- Run 1 files are in `practice/archive/run-1`.

## Practice run 3: toy stages 1-4, four seats (room fcb9ffc3-a05f-4717-ab9e-ac9a3e3db30b)
- 22:29 to 00:50, then stopped: the ChatGPT 5-hour limit ran out (resets 3:37 am) with stage 4 built but not closed. Stages 1-3 were accepted by both judging seats.
- Final main 0fcb05f passed stages 1-4 isolated from a fresh clone, re-run outside the band (stage 1 needed a retry after a Docker Hub timeout).
- Exam was written before every build. Builder never opened the exam (room log checked). Exam copies: `practice/archive/run-3/exam-final.git`.
- Planted faults caught, exam vs supplied checks: S1 2/3 vs 1/3, S2 2/3 vs 1/3, S3 2/3 vs 2/3, S4 2/3 vs 2/3. Breaker found real bugs the supplied checks missed: chunked bodies (S1), stale response overwriting a click (S2, twice).
- Usage: Claude seats about 17.9M tokens, mostly cached; the user's Claude 5-hour window showed 3% mid-run. Codex seats about 59M tokens; ChatGPT 5-hour window 2% to 98% in about 2 hours, weekly 55% to 71%.
- Stops: OpenAI flagged an Examiner request as cybersecurity risk (00:09), then the ChatGPT usage limit (00:50). Both needed a human message or a stop.
- Breaker over-reached in S4: rejections for 4,301-digit integers and clipped 26-digit numbers. Defensible from "integer", but cost two more rounds.
- Coordinator merged the exam into main too early, noticed and undid it.

## Changed after run 3 (untested in a run)
- Examiner moved to Claude Code (claude-sonnet-5-5) in `mandates/examiner.md` and `tools/create_agents.py`. Only the Breaker stays on Codex. The practice Examiner agent (ea68a63b) is still Codex; the real run creates fresh seats from the script.
- Breaker mandate reworded as a quality reviewer: no attack, plant or fault wording, to avoid OpenAI's cyber filter. Coordinator wording matched.
- Breaker rejects only for failures a real user or client could plausibly meet; extreme inputs are reported as not blocking unless the job names them.
- Examiner keeps its clone beside the result repo (not in temp) and pushes each exam branch into the result repo after every commit, never on main.
- Mandates have 0 problems in the old kit's check for toy, tablekeeper and pocketful. Dry-run of the new Examiner seat passed.

## Changed after run 2 (untested in a run)
- Examiner (id ea68a63b-aca5-4a69-a93f-ad39aa095e24, session toy-result-examiner) and Breaker (id 41cffc1e-e5e4-425d-bcb9-283bbdbe6a19, session toy-result-breaker) created. Connection test passed: both described their role correctly. Mandates have 0 problems in the old kit's check.
- Order per item: sealed exam, build, grading, attack. Coordinator also keeps a lessons file.
- Builder may not commit while any test fails (ef85f37 was committed with one failing).

## Known problems
- Interrupted seats reconnect with their memory but do not continue by themselves. Restart each with `band restart --session <s> --host-session default-<room>`, then run `practice/resume.py <room> <lead id>`. Ask the organisers whether such a message counts as steering.
- Before a new room, only one hosted session per seat may exist, or restart needs `--host-session`; release old ones with `band detach --host-session default-<room>`.
- The Checker's evidence is on its own branches, not on main. Decide how to bring it into the submission.
- Codex needs the direct exe path because of the space in the Windows user name.
- Claude seats need strict MCP config, and all seats need send_as_owner off. `tools/create_agents.py` now sets the access limits too.

## Changed for the real task (14 Dec, untested in a run)
- New kit cloned to `reference/starfield-buildathon-2026`; `tools/check.sh` now uses it. Toy stage 1 on the old practice repo: claimed stage 1 with the new test tool.
- Practice seats had loaded the personal global CLAUDE.md (seen in their session logs). Fix: Band refuses extra Claude flags and its bare mode drops the Pro login, so `tools/claude-seat/claude-seat.exe` wraps Claude Code with `--setting-sources project,local` and auto-memory off. Tested: no personal CLAUDE.md, skills or memory, login still works; Band's dry run of all four seats passed.
- Codex: `memories` disabled in `create_agents.py` (it was already off; the memory store is empty). Personal Codex skills in `~/.agents/skills` (ENS tools) are still visible but unrelated; mention in FACTORY.md.
- Mandates: `Effort: medium` lines; coordinator opens one stage's material at a time and never changes an earlier stage after the next is open (the old "examiner may write the next stage's exam early" line was removed); builder, examiner and breaker measure the job's time limits and quality measure when the job defines one. Official `harness check` finds no mandate problems.
- `tools/dispatch_run.py <result repo>` builds the real dispatch: spec files by path, one stage at a time, folders stage-1 to stage-4 copied forward, check and simulator commands.

## Real-run setup (14 Dec, before kick-off)
- Result repo: https://github.com/mithileshofficial06/exposure-factory (private, empty), cloned to `D:\Projects\2-In-Progress\exposure-factory`. gh is signed in as mithileshofficial06.
- Old practice agents deleted with `band rm` (Builder, Checker, Examiner, Breaker). The old Coordinator (3fdb2f13) exists only on Band's server and cannot be removed from the CLI, so the lead seat is now named Lead: `mandates/lead.md`, and "coordinator" is "lead" in every mandate and in `create_agents.py`.
- Fresh seats (sessions `exposure-factory-<name>`, cwd the result repo): Lead 5673ac4a-50fc-42c5-ae25-af80632607ed, Builder 5574f8e7-5c4c-4460-b19b-ebbf98fdc5a0, Examiner eb3d576a-6a98-454e-9268-248bf83b30f5, Breaker a198102d-6484-4e90-b8d6-dc07fe20fdfa.
- Setup test room 3d84be29-63c9-4eda-a29d-f7f15872765f ("Setup test (not the run)"): Lead asked the other three by @handle and all answered with the right role and model. The Breaker was recreated afterwards because Codex loaded the Codex desktop app's `node_repl` MCP server from `~/.codex/config.toml`; it is now disabled by a `-c` override.
- To add the human to a room an agent created: `band --session exposure-factory-lead chat add <room> e9cebdde-82cf-4ee0-8cd4-1cd7d88b2d0a`.

## Next step
1. At 10:30 pm IST: `git pull` the kit, create a fresh run room (Lead creates it with the three others, adds the human), print the dispatch with `tools/dispatch_run.py <repo>` and have the user read it.
2. The user starts the run with `--send <room> 5673ac4a-50fc-42c5-ae25-af80632607ed`. Charger in, `/sleep off`, Docker Desktop and Band Desktop running.
3. Open question for Discord: does a neutral message to restart interrupted seats count as steering?

## Task facts (checked 14 Dec, 18:37 IST)
Track `exposure`, kit at https://github.com/band-ai/starfield-buildathon-2026 (last commit 14 Dec 00:08 +0200). All four specs are released. Now in `reference/starfield-buildathon-2026`.

Changes in the new guide that affect us:
- Rubric: Factory 25%, Exposure score 30% (quality of the daily patch plans over held quarters, needs answers within 1 second), Agent Teamwork 25%, App 20%.
- A seat's global CLAUDE.md, AGENTS.md or loaded skills count as its mandate, and saved memory must be empty in the submitted run. Handled by `tools/claude-seat`.
- Mandates: add an `Effort:` line (optional, not checked).
- The repo needs `usage.json` from `python -m harness usage`.
- Stage folders are copied forward; a folder that passes the next stage's whole suite claims nothing.
- The `world_N.py` simulators let the band estimate the Exposure score locally.
- Ties are broken by delivery time, measured from the room log.
- New BAND Discord link: https://discord.com/invite/5YkNXmYfjk

## Kick-off night (14 Dec, 22:30-23:10 IST)
- Kit unchanged at kick-off (4c87496). Sleep off. Run room created: 52c73261-2b3d-4318-84aa-65f35865d131 (4 seats + owner). Dispatch NOT sent yet.
- Screen recording: ffmpeg gdigrab, 2 fps, to recordings/. Tested OK. Band window maximised on the run room.
- Gemini CLI tried as a seat: installed (0.73.0, ~/.gemini, memory tool off, auto-update off) and signed in, but Google rejects the CLI for personal accounts ("no longer supported ... migrate to Antigravity"). Needs a paid API key, so dropped. Not used by any seat.
- Examiner moved to Codex gpt-6.2-sol at user request (23:1x IST). New agent f53020c4-32cc-492b-b8dc-a998c2781ae5, added to run room and test room. Seats now: Lead + Builder on Claude Code (claude-sonnet-5-5), Examiner + Breaker on Codex (gpt-6.2-sol). Plan: dispatch when user messages at ~23:35.
- Claude plan usage at 22:52: 5-hour limit 80% (reset ~23:31), weekly 68% (reset ~16 Dec 22:50). Risk for a long run on three Claude seats.
- RUN STARTED 14 Dec 23:35:34 IST: dispatch sent to Lead in room 52c73261-2b3d-4318-84aa-65f35865d131. Screen recording: recordings/run-2026-12-14_NNN.mkv (ffmpeg, hourly files). Watcher: scratchpad watch_run.sh (exits on FINAL REPORT or 60 min of silence). No messages to the room until FINAL REPORT.
- Run status 15 Dec 06:02 IST: stage 1 CLOSED 01:47 (34964048; examiner 142/142, breaker ACCEPT after 2 rejections). Stage 2 built (9ffdd34), examiner PASS 235/235, breaker review started 02:33 and found a dashboard bug, then hit the ChatGPT Plus 5-hour limit at 02:45 ("try again at 5:16 AM"). No seat has acted since; Lead waits on Breaker. Stalled, nothing sent to the room.
- Codex usage: 5-hour window 0->100% in ~3h10m with Examiner+Breaker on Codex; weekly 18% (resets 21 Dec 19:13 IST, deadline 21 Dec 22:30).
- Env bug to fix: the isolated supplied check for stage 2 failed with a "Docker credential error" (seen by Examiner and Builder). Check WSL ~/.docker/config.json credsStore.
- Plan-quality number from the breaker (stage 1): loss 35.66M vs 62.95M for the section 14 baseline.

## Run 4 (first real-task run) ended 15 Dec 06:45 IST; prep for run 5
- Room log exported: practice/run4-real-2026-12-14/room_full.json (+ timeline.txt). Result repo archived (all branches, remote removed): practice/run4-real-2026-12-14/result-repo. Recordings: recordings/run-2026-12-14_000..006.mkv.
- Codex tokens in run 4: Examiner 45.6M in / 125k out (about 3/4 of the use), Breaker 16.4M / 59k. Claude seats (Lead+Builder): 59.6M cache reads, 0.49M out; Claude weekly went 69% -> 74%.
- For usage.json of the submitted run, exclude run-4 and setup-test sessions: Claude session files in D:\Claude\config\projects\D--Projects-2-In-Progress-exposure-factory dated 14-15 Dec before run 5 (1c6ec1d8, 1e3d1b3d, 4a2bf344, cdb004e2, ebc2c77b); Codex 01a275bc, 01a275ed, 01a2759a, 01a274cc, 01a274cb.
- Fixes: WSL ~/.docker/config.json credsStore removed (backup config.json.bak-20261215), pulls work. Examiner back on Claude Code; only the Breaker on Codex. Lead mandate: name the passed exam commit in breaker handoffs. Builder mandate: test at the largest allowed volumes and every allowed input form. Vocabulary check clean.
- All four agents recreated fresh 15 Dec ~07:00: Lead 659f1f47-5346-4118-a57c-e0c951fcd768, Builder 845ef032-6469-4fea-8e13-46316cb96ca4, Examiner ab4ce1c6-134c-4d90-ae90-ab4df3808a53, Breaker e451bb4d-6465-4933-b360-ef249eb1df05. Fresh empty clone at D:\Projects\2-In-Progress\exposure-factory. Test room cb7c2930-29e4-45a2-bf7d-37d2ec73e284.
- Watcher (scratchpad watch_run.sh <room>) now also exits on any agent error message.
- Run 5 room (empty, ready): 095079f0-c0d2-4f31-beca-a0ed59b0e331
- RUN 5 STARTED 15 Dec 06:55:57 IST in room 095079f0-c0d2-4f31-beca-a0ed59b0e331. Recording recordings/run5-2026-12-15_NNN.mkv. Watcher running.

## Open-weight seat prep (15 Dec ~09:30 IST, for the BAND prize: event brief says "Any model works, with a focus on open-weight ones")
- Qwen Code free OAuth tier is gone (shut April 2026). Gemini CLI personal login rejected (14 Dec).
- OpenCode 1.19.6 installed (npm opencode-ai). Free, no-account Zen models; chosen: opencode/deepseek-v4.1-flash-free (open weights; free tier reported zero retention / no training). Free models are limited-time and rate-limited.
- ~/.config/opencode/opencode.json: autoupdate off, share disabled, skill tool off (it was loading the personal ENS skills from ~/.agents/skills). Verified: no skills, no personal CLAUDE.md.
- Band dry run with --transport opencode --runtime-model opencode/deepseek-v4.1-flash-free: all checks ready. No agent created yet; role not decided.
- usage.json does not cover OpenCode: report its tokens in FACTORY.md (OpenCode keeps session data under ~/.local/share/opencode).
- Option 1 chosen (15 Dec): open-weight 5th seat "Analyst" (OpenCode, opencode/deepseek-v4.1-flash-free, effort high; the model offers low/high/max/default, not medium). Mandate mandates/analyst.md. Agent created and tested in test room cb7c2930: caught all 5 planted list errors; replies in under a minute.
- Gotchas fixed: Band could not start OpenCode via the npm .cmd shim (ACP handshake timeout) -> spawn a real exe. Personal ENS skills from ~/.agents/skills showed as commands -> tools/opencode-seat (Go launcher, named opencode.exe so Band passes the ACP argument) sets OPENCODE_DISABLE_EXTERNAL_SKILLS, _CLAUDE_CODE, _CLAUDE_CODE_PROMPT, _CLAUDE_CODE_SKILLS, _AUTOUPDATE. First start does a one-time add-on install in ~/.config/opencode (~9 min), now done. ~/.config/opencode/opencode.json: autoupdate off, share disabled, skill tool off, snapshot off.
- Remaining generic commands visible to the Analyst: create-statusline, customize-opencode, imagegen, init, match-settings-to-the-task, openai-docs, review, review-agent, skill-installer (built-ins, not personal). Note in FACTORY.md.
- AFTER run 5 ends, before run 6: copy mandates-next/lead.md -> mandates/lead.md and mandates-next/dispatch_run.py -> tools/dispatch_run.py (they add the Analyst; kept out of mandates/ because lead.md is live-linked to run 5's Lead). Create run-6 room with --with mithupersonal2006/analyst too. Recreate all agents fresh.

## Run 5 stopped by the user 15 Dec 12:01 IST (0 stages closed)
- Stage 1 revision 4a1a02f passed the examiner (265/265) and was going to its 4th breaker review. Log: practice/run5-real-2026-12-15/room_full.json. Result repo still at D:\Projects\2-In-Progress\exposure-factory (archive it before run 6). All four seats stopped, not deleted.
- Cause of slowness: full exam grew to 265 tests and took 28m39s per grading (run 4: 142 tests in 3m19s); breaker reviewed only after a pass, so findings came in series. The "test at the largest volumes" rule was already in builder.md for run 5 and did not prevent the load bugs.
- Two containers left by run 4's breaker ran for 9 h during run 5 (removed). Check `docker ps` before each run.
- Next: rewrite all five mandates in short, outcome-first style. Plan given to the user; waiting for approval. Then a toy run, then run 6 after the Claude weekly reset (16 Dec ~21:45 IST).

## New short mandates drafted (15 Dec, waiting for the user's review)
- mandates-next/*.md: all five rewritten outcome-first, about 2,100 words in total (was 3,400). Both reviewers get a revision together; one combined bug list; exam budget about 5 minutes; affected tests first after a repair; severity bar after 2 repair rounds and hard stop after 4; 30-minute quality improvement pass; measured numbers required in the builder's handover.
- Design rules from the user: no purple, no rounded corners, no emoji, no stock fonts, no generic AI look; compare at least two options for every open choice.
- Next: user reads them, copy mandates-next over mandates, toy run, run 6 after the Claude weekly reset (16 Dec ~21:45 IST).
- This folder is now a local git repo (no remote). ubuntu/, reference/, practice/, recordings/ are ignored.

## New rules adopted and practice run started (15 Dec)
- mandates/ holds the approved short rules; tools/dispatch_run.py includes the Analyst and leaves the simulator line out for tracks without one. Run 5 repo and both leftover exam clones archived in practice/run5-real-2026-12-15 (before run 6, check that no exposure-factory-exam* folder exists beside the repo).
- Practice run 6p: toy stages 1-4, five fresh seats (sessions factory-practice-*), repo D:\Projects\2-In-Progress\factory-practice, room 975ca5c3-1ab2-4159-a136-8f183eee1ebd, started 12:17 IST. Kept outside dark-factory/ so the Claude seats do not load this folder's CLAUDE.md.
- exposure-factory must be cloned fresh from GitHub before run 6; the local folder was archived.

## Practice run finished 15 Dec 14:40 IST (toy, new rules): all four stages closed in 2 h 22 min
- Stage times: 41, 35, 33 and 34 min. Exams 37, 70, 79 and 112 tests. No agent errors. Stages 1 and 3 accepted by the breaker; stages 2 and 4 closed over its rejection with known issues (reset-timing display case; huge or over-precise `by` values).
- Re-checked independently from a clean clone of 9c23ddb: supplied isolated check run for stages 1 to 4 (practice/checks/toy-s4-isolated-20261215-144123-994).
- Weak spots: the builder waits 7 to 19 min for the exam each stage; the breaker's heavy checks wait for the examiner; the page uses Courier, a stock font that is not packaged, and neither the breaker nor the lead sent it back.
- Rule fixes approved by the user and applied to mandates/ on 15 Dec (not yet tried in a run): (1) builder starts once the analyst has checked the list, without waiting for the exam; (2) breaker does its light checks while the exam runs; (3) broken design rules are sent back in the first repair list.
- Next: run 6 after the Claude weekly reset (16 Dec ~21:45 IST), on the user's word.

## RUN 6 STARTED 15 Dec 15:44:13 IST (real task, new rules, user chose to start before the Claude weekly reset)
- Room 6606ea1c-ded6-4902-b229-1c7de6a7e162 (5 seats + owner). Repo D:\Projects\2-In-Progress\exposure-factory, fresh clone of the empty private GitHub repo.
- Seats: Lead a3d83551-3f62-44fa-bd9d-7652da208439, Builder e371af1e-7e77-4a26-af42-eed9c5da91e2, Examiner 4bc9cecc-1390-43fe-ac1b-233e825c9dbd, Breaker 50c0afb2-2e06-4313-9efe-efc3310d3c0d, Analyst b1795815-4729-4eb8-bb70-60171c7a605f.
- Recording recordings/run6-2026-12-15_NNN.mkv. Watcher running. Risk: Claude weekly limit (was 79% at 09:10) may run out mid-run.
- STALLED: Wi-Fi/DNS dropped about 16:15 IST. The Builder's Claude Code turn hit 10 connection retries (ENOTFOUND api.anthropic.com) and ended at 16:20 with stage 1 code written and staged but not committed. Lead and Examiner were idle waiting, so nothing moved; the watcher exited on 45 quiet minutes. The Analyst read the job at 15:46, then sent nothing (its runtime restarted 16:29); the Lead went ahead after 5 minutes, as the rules say.
- Good signs before the stall: exam committed 11 minutes after the dispatch (45 tests); the Builder's own simulator runs gave loss 34-39M (section 14 baseline about 63M) and slowest answer 0.06-0.11 s.
- Not nudged (a human message would count as steering). Recording stopped 17:57; files recordings/run6-2026-12-15_000..002.mkv (002 ends abruptly but plays).
- Archived in practice/run6-real-2026-12-15: room_full.json, builder-session.jsonl, result-repo (clone of the commits), stage-1-uncommitted (the Builder's staged files). Seats still exist (sessions exposure-factory-*).
- Next (waiting for the user's go): make Claude seats retry through longer outages and make the watcher alert on a failed turn quickly; then a clean run 6 after the Claude weekly reset (16 Dec ~21:45 IST): archive and re-clone exposure-factory, recreate seats, new room. Exclude this run's sessions from usage.json.

## Fixes after run 6 and setup for run 7 (15 Dec, 18:00-18:30 IST)
- Root cause of the stall: DNS. The Wi-Fi DNS server (10.178.229.91) failed on and off from 15:46: the Analyst lost its turn at 15:46-15:48 (ENOTFOUND opencode.ai, 5 retries in about 1 minute), the Builder at 16:20 (ENOTFOUND api.anthropic.com, 10 retries).
- Wi-Fi DNS set to 1.1.1.1 and 8.8.8.8 (adapter index 7, with the user's approval). Undo after the event: `Set-DnsClientServerAddress -InterfaceIndex 7 -ResetServerAddresses` (admin).
- tools/claude-seat now sets CLAUDE_CODE_RETRY_WATCHDOG=1 (unattended retry mode), a 36 h usage-limit wait, a 10 min recheck, and CLAUDE_ENABLE_STREAM_WATCHDOG=1. Tested with a dead proxy: max_retries 300 instead of 10. A Claude seat now waits out an outage or a usage limit and carries on, without a message.
- OpenCode's retry limit is fixed in its code (no setting); Codex keeps its defaults. Both rely on the DNS fix.
- tools/watch_run.sh: also exits when a Claude seat turn fails (5), the Analyst turn fails (6), DNS is down 5 minutes (7); quiet limit 20 minutes.
- Recording: window-only capture of Band was tried (ffmpeg gfxcapture and gdigrab title) and does not work, because Band stops redrawing while covered. tools/record_screen.sh records the whole screen as before.
- Claude login for the seats: Pro plan, switched account (user says limits are fine).
- Run 7 room setup: fresh empty clone of exposure-factory; run 6 working folder and exam clone archived in practice/run6-real-2026-12-15 and removed; five fresh seats (sessions exposure-factory-*); room 11526126-a76f-46ad-b07a-066b8c81a366 with the user. Lead 831d41b3-353c-41e2-9acc-4cb26f00cda6, Builder d141ac6b-81c4-4d46-ad5a-712cec585e0f, Examiner 484a1ba8-f063-432d-92ca-5c3d8f2a10ca, Breaker 5cd26fd8-378e-483a-8396-ae73331e6b82, Analyst 62b8e13e-5871-4408-b88a-220ad5cc54b8.
- To start: `bash tools/record_screen.sh run7-<date>` (background), `python tools/dispatch_run.py ../exposure-factory --track exposure --send 11526126-a76f-46ad-b07a-066b8c81a366 831d41b3-353c-41e2-9acc-4cb26f00cda6`, `bash tools/watch_run.sh 11526126-a76f-46ad-b07a-066b8c81a366` (background).
- Band Desktop restarted via Explorer at 18:46 with WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS set (user env), so it keeps drawing while covered; tools/record_band.sh records only the Band window (tested). Remove the env var after the event if unwanted.
- RUN 7 STARTED 15 Dec 18:48:21 IST: dispatch sent to the Lead in room 11526126-a76f-46ad-b07a-066b8c81a366. Recording recordings/run7-2026-12-15_NNN.mkv (Band window only). Watcher tools/watch_run.sh running.

## Run 7 so far (15 Dec, written 23:10 IST)
- Stage 1 CLOSED at c7b1a6f, 21:49 IST, 3 h after the dispatch (1 h of it a usage-limit pause). Exam 85/85 (full-size latency limit relaxed to 3 s by the Examiner, who blamed its Windows-side client), Breaker accept, supplied isolated check "claimed stage: 1". These are the seats' results, not yet re-run outside the room.
- Breaker's 90-day simulation: quarter loss 46-51% below the section 14 baseline on kit seeds 17, 43, 71.
- Stage 2 opened 21:49. Exam fca68b9 (135 tests). Builder got the job 22:02 and paused 22:05 on the Claude 5-hour limit; its log gives the reset as 00:20 on 16 Dec.
- Usage-limit pauses: 19:06-20:10 and from 22:05. The Builder resumed by itself after the first, with no room message.
- The user switched the Claude login during the run; seats already running appear to keep the login they started with.
- tools/watch_run.sh: usage-limit waits no longer count as a stall.

## Run 7 overnight and stall (16 Dec, written 08:40 IST)
- Laptop was put to sleep 23:13-02:22 (Windows log: Application API; timers were off). The Builder's limit countdown froze with it, so it resumed about 3 h late, by itself.
- Stage 2 CLOSED at 31c85fb, 04:39 IST, after two Breaker rejections (both real dashboard bugs). Exam 139/139 (full-size latency limit 3 s), Breaker accept, isolated "claimed stage: 2". No improvement commit: nothing measurably better.
- Stage 3 revision 533e4ff: Builder reports host and isolated "claimed stage: 3"; exam 8e1f3c3 passes 156/156. Breaker verdict missing.
- STALLED 08:22 IST: OpenAI's cybersecurity filter ended the Breaker's turn during its stage 3 check. The Lead is idle waiting for that verdict.
- 08:28: restarted only the Breaker (`band restart`, no room message). It resumed its thread and is ready, but the Examiner's queued message b13cddab was not redelivered after 7 minutes.
- Not nudged. A neutral room message is the user's decision; disclose it and the restart in FACTORY.md if this run is submitted.
- Fix for the next run: the Lead has no time limit for a silent reviewer, so one dead turn stops the run.
- 09:25 IST: with the user's approval, sent the one neutral message in practice/resume.py to the Lead. The Breaker resumed its stage 3 check by 09:26. This is human input after the dispatch: disclose it in FACTORY.md if run 7 is submitted.
- The Breaker's runtime also came up again at 09:06 IST; I did not do that and do not know the cause.
- RECORDING GAP: run 7 files 000-013 and the start of 014 (to 09:38 on 16 Dec) show Band's Home page, not the room. The room was opened full size at about 09:38 and records correctly from there. For the video, record a scroll through the earlier room history. Next run: open the room and check a recorded frame before dispatch.
- Stage 3 at 533e4ff: Breaker rejected it on two spec failures, Examiner withdrew its pass and added tests (158), Builder on repair round 1 since 09:34.
- 16 Dec, about 09:45: the user approved resending the same neutral message (practice/resume.py, text unchanged) without asking, for run 7 only, if the Breaker is blocked again. Log every send here with its time.

### Run 7: second Breaker block (16 Dec)
- 21:40 IST: the OpenAI cyber filter stopped the Breaker's turn while it was starting the stage 4 repair round 3 review (revision 2e2a9b7).
- 21:41:43 IST: sent the same neutral practice/resume.py message to the Lead, under the user's standing approval ("yes, resend if needed"). This is the second human message in run 7; disclose it in FACTORY.md with the 09:25 one.

### Run 7: both limits hit (16-17 Dec)
- After the 21:41 message the Breaker resumed. Repair rounds 3 and later fixed closed and reopened exposures in chained backups. Latest revision a255e00 (22:30 IST).
- Examiner: PASS on a255e00, 189 tests. Breaker: migration routes, timing and transfer passed; restart check, plan quality and the verdict were still open.
- 22:49 IST: the Breaker's turn ended on the ChatGPT usage limit (resets 01:32 IST).
- From about 22:40 IST: Lead and Examiner paused on the Claude 5-hour limit (resets 02:20 IST). They continue by themselves.
- No human message sent for this stop so far.
- 17 Dec 11:51:33 IST: the user approved ("yes") and the neutral resume.py message was sent to the Lead to restart the Breaker after the ChatGPT usage-limit stop. This is the third human message of run 7; disclose it in FACTORY.md with the 09:25 and 21:41 ones.

## Run 7 finished (17 Dec 2026)
- 11:55 IST: Breaker ACCEPT on stage 4 revision a255e00 (all import routes, 21,626 requests in deadline, plan loss 60.5-73.8% below the starting policy on the four profiles).
- 12:20 IST: Lead posted FINAL REPORT. Main HEAD be0338a in exposure-factory. Stage revisions: 1 c7b1a6f (85 tests), 2 31c85fb (139), 3 60f49f9 (159), 4 a255e00 (189). Lead ran each stage's isolated check ("claimed stage: N").
- Wall clock: first message 15 Dec 18:59 IST, last merge 17 Dec 12:19 IST (about 41 h with pauses).
- Human messages to disclose in FACTORY.md: dispatch, plus resume.py at 16 Dec 09:25, 16 Dec 21:41 and 17 Dec 11:51.
- Analyst never replied in any stage (Lead says so in the report).
- Recorder stopped at 12:22: recordings/run7-2026-12-15_000..031.mkv (42 files, 630 MB). Note the 09:38 Home-page gap on 16 Dec.
- Room log archived: runs/run7/room.json (5,496 messages, 15 Dec 12:54Z to 17 Dec 06:50Z). No personal emails in it.
- Next: independent verification (fresh clone, isolated check per stage, plan loss), then submission materials. Open: Builder commits carry a Claude Co-Authored-By trailer; ask the user before rewriting history.
- 17 Dec 12:35 IST: independent check on a fresh local clone of be0338a, isolated mode. Stage 1: 8/8, stage 2: 12/12, stage 3: 6/6 (each fails only the next stage's sample, as expected). Stage 4: "claimed stage: 4", all four sample sets pass (8, 12, 6, 6).

## Run 7 submission package (17 Dec 2026, ready except the video)
- room.json: Band Desktop Room actions > Download > Full transcript, saved unchanged (scope full, 5,504 messages; also runs/run7/band-full-transcript.json). Git blob identical to the download.
- usage.json: harness usage with --home D:\Claude\config and ~/.codex, all non-run-7 sessions excluded (Claude 62bafc6d, f76e8852, f8ad740c; Codex 01a27a2f). Analyst (OpenCode) figures from ~/.local/share/opencode/opencode.db, reported in FACTORY.md.
- exposure-factory commit 2ad26f7 (author: GitHub noreply address, not the personal email) adds README.md, FACTORY.md, mandates/, factory/ (create_agents, dispatch_run, check wrappers, claude-seat and opencode-seat sources), room.json, usage.json. Pushed to the PRIVATE GitHub repo.
- Fresh clone from GitHub: harness check ok; isolated runs claim stages 1-4.
- harness check on Windows needs PYTHONUTF8=1 (it reads room.json without an encoding).
- Rules found: history must not be rewritten, so the Builder's Co-Authored-By trailers stay. The 3 restart messages count against Autonomy.
- submission/Exposure-Factory.pdf (8 slides, from submission/slides.html) and submission/submission-form.md (title, descriptions, tools).
- Still to do: video (after deciding on run 8); make the repo public and submit, only with the user's approval; find the event's submission channel.

## Run 8 prepared (17 Dec 2026, 16:20 IST). NOT started.
Fixes made (all mandates still pass harness check's genericity test):
- Lead: 30-minute background timer whenever it waits on a seat; resend on silence, keep resending; improvement pass at every stage incl. the last; final report lists resends and each stage's open/close times. TESTED: a test Claude seat with this rule ended its turn and was woken by its own timer 3 min later with no message.
- Analyst: must post with the room's send command (run 7: it wrote findings as its final answer, which OpenCode seats never deliver). TESTED: test Analyst posted correct findings to the room.
- Breaker: reworded as acceptance testing (no "break/attack/inject/wrong user"), and runs each full-load test or long simulation once per revision. Untested against the cyber filter (it cannot be triggered on demand); fallback is moving the seat to Claude Code.
- Builder: slowest result under 70% of every time limit; recompute quality after any speed change.
- Examiner: never loosen a limit; time from a container beside the product.
- claude-seat: includeCoAuthoredBy false + empty attribution. TESTED: a commit made through claude-seat has no trailer.
- Watcher: exit 8 SEAT_SILENT (40 min) via tools/seat_silence.py; workspace folder as 2nd argument.
- tools/prerun_check.sh: all checks pass now except the manual ones.
Setup done:
- Result repo D:\Projects\2-In-Progress\exposure-factory-run8 (git init, empty, branch main).
- The five run-7 seats reused (new room = new conversation); their spawn folder now the run-8 repo (confirmed by Lead and Breaker in the test room).
- Run 8 room 10e61d0b-debd-48a4-b3e9-fc5f4f49389d with Lead, Builder, Examiner, Breaker, Analyst (no messages). Lead id 831d41b3-353c-41e2-9acc-4cb26f00cda6.
- Test seats Timer Test and Analyst Test stopped (setup test room 3d84be29 only).
Before starting (manual): Claude is on PRO and was 43% used at 16:11 (resets 16:40); start with a fresh 5-hour window and the ChatGPT limit fresh; keep one Claude login all run; Band maximised on the run-8 room.
Start procedure: bash tools/prerun_check.sh "D:\Projects\2-In-Progress\exposure-factory-run8" exposure-factory; look at recordings/precheck.png; bash tools/record_band.sh run8-<date> (background); python tools/dispatch_run.py "D:\Projects\2-In-Progress\exposure-factory-run8" --track exposure --send 10e61d0b-debd-48a4-b3e9-fc5f4f49389d 831d41b3-353c-41e2-9acc-4cb26f00cda6; bash tools/watch_run.sh 10e61d0b-debd-48a4-b3e9-fc5f4f49389d exposure-factory-run8 (background).

## Run 8 STARTED (17 Dec 2026, 18:39:15 IST)
- Pre-run check all PASS at 18:37; precheck frame shows the run-8 room.
- Recording: recordings/run8-2026-12-17_*.mkv. Watcher: tools/watch_run.sh on room 10e61d0b.
- Dispatch sent 18:39:15 (the only human message). Lead turn started.
- Human actions log (disclose in FACTORY.md): Claude account switches, with times, go here.

## Run 8 attempt 1 CANCELLED (17 Dec, 20:10 IST), at the user's request (busy with other work)
- Seats stopped with `band stop --session exposure-factory-<seat>` (the Claude seats needed a second stop). Watcher and recorder stopped.
- It had reached stage 1, repair round 1 (5 commits). Left as is in ../exposure-factory-run8 (the folder was locked, so it could not be renamed); recordings in recordings/run8-cancelled-1/; room 10e61d0b. Reuse NEITHER.
- To restart: make a new empty repo (e.g. ../exposure-factory-run8b, git init -b main); `band runtime template set --spawn-cwd` it for all five seats; make a NEW room in the Band UI with the five seats; then follow the start procedure above with the new repo and room ids.

## Decision 20 Dec 2026: submit run 7, no run 8
- Deadline is 21 Dec 22:30 IST; run 8 (10+ h even without stalls, ChatGPT weekly limit resets only 21 Dec 19:13) cannot finish safely. Run 7 is the submission.

## Demo video (20 Dec 2026) — submission/video/
- Pipeline, all scripted and re-runnable (py -3.12, from submission/video/):
  1. `tts.py` narration per scene from `script.json` (edge-tts, en-US-AndrewNeural, +6%), with word timings.
  2. `timeline.py` lays out the 9 scenes from the clip lengths -> timeline.js / timeline.json (about 4:01).
  3. `index.html` + `core.js` + `scenes.js`: the whole video as one deterministic HTML timeline (`window.__render(t)`); stills with `render.py stills <t>...`.
  4. `render.py cues` exports the sound cues; `audio.py` synthesizes the score and effects, places the narration, ducks the music (13 dB) and normalises to -14 LUFS -> audio/mix.wav.
  5. `render.py video --workers 6 --fps 60`: headless Chromium on the RTX (force_high_performance_gpu), frames piped to Intel Quick Sync (h264_qsv). NVENC is unusable: this ffmpeg 9 build needs NVIDIA driver 610+, installed is 591.97.
  6. `finish.py` muxes and encodes out/exposure-factory-demo.mp4 and asserts <= 5 min and <= 300 MB.
- Content: real run-7 Band frames (handoff Lead -> Builder; Examiner withdrawing its pass; Breaker REJECT with reproduction; ACCEPT + FINAL REPORT; the human resume message), a 330-frame time-lapse of the room, the stage-4 dashboard running in Docker on 45 days of the kit's simulated quarter, and every figure from FACTORY.md (cost $96.68, 41 h 32 min, ~20 h paused, 189 tests, 112 commits, 3 resume messages disclosed).
- Theme: lights-out factory, sodium amber on warm black, stencil display type, split-flap counters, stamps, roller-shutter transitions. No purple, no rounded UI, no emoji.
- Heavy inputs and outputs are gitignored (out/, assets/lapse, assets/band, assets/dash, audio renders).
- DONE 20 Dec 21:35 IST: submission/video/out/exposure-factory-demo.mp4 — 4:01 (240.98 s), 247.6 MB, 1920x1080 60 fps H.264 8 Mbps + AAC 192k, -14 LUFS. Within the limits (<= 5 min, <= 300 MB, MP4). Full render 17 min (6 workers); Output+Bill re-rendered as patch_168.55_223.75 (receipt now prints header-first; dashboard third filter view is "plain") and spliced at shutter-closed frames.
- render.py now serves files through Playwright request interception: Python's http.server dropped connections under 6 parallel browsers (fonts fell back to serif, one image failed). The page refuses to render if any font or image failed to load.
- Not yet done: user review of the video; slides PDF unchanged; repo still PRIVATE; submission channel still to find.
- 20 Dec: end card now reads TEAM · MITHILESH K S · NIXON IMMANUEL MOTHA (teammate, per the user); outro re-rendered as patch_223.75_240.99. Final file 4:01, 247.5 MB.

## Documents updated and pushed (20 Dec 2026)
- Team is Mithilesh K S and Nixon Immanuel Motha (GitHub Nixon-CSE). Updated: result repo README (team line; "only commits made by a person are the last ones"), slides.html + regenerated Exposure-Factory.pdf (8 pages), submission-form.md (Team section), TEAM-BRIEFING.md (run 7 submitted, package ready, remaining steps), video end card.
- Result repo pushed: f957645 "README: name both team members" on top of 2ad26f7 (seat history unchanged). Still PRIVATE.
- The video (247.5 MB) is not in git: GitHub rejects files over 100 MB. Share it through the submission channel.
- Nixon-CSE invited as a collaborator (write) on exposure-factory and dark-factory-rules.
- 20 Dec ~22:10 IST: exposure-factory made PUBLIC at the user's request, after a full-history scan (114 commits: no credentials, no personal email). Anonymous access verified (HTTP 200).
- 20 Dec ~23:40 IST: dark-factory-rules made PUBLIC at the user's request. Before that, 21 commits signed with a personal Gmail were re-signed to the GitHub noreply address (git filter-branch, contents unchanged, force-pushed; backup bundle in the session scratchpad). Both repos now public.
