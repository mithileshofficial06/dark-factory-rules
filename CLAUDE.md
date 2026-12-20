# Dark Factory (Starfield Labs x BAND hackathon)

A team of 3+ coding agents in BAND Desktop that plans, builds and checks an app with no human steering.
Event: https://starfieldlabs.ai/ai-hackathons/dark-factory-hackathon
Team: Mithilesh K S and Nixon Immanuel Motha (GitHub Nixon-CSE, collaborator on both repos).

## Dates (IST)
- Task and all four specs released by 14 Dec (track `exposure`); official kick-off Mon 14 Dec, 10:30 pm
- Deadline: Mon 21 Dec 2026, 10:30 pm

## Rules that disqualify or score zero
- Mandates must be generic: no endpoints, field names, error codes or other task detail.
- The video (max 5 min) must include the BAND room recording.
- The service must build and start from a clean container with no outbound network.
- The submitted run must start after kick-off, in a fresh room and fresh repo, with no human steering.
- Never hand-write product code. Never commit credentials; read the room export before publishing.

## Layout
- `mandates/` seat instructions: lead, builder, examiner, breaker, analyst. Band seats are live-linked to these files: an edit reaches every seat's next room session.
- `docs/` FACTORY.md template
- `reference/starfield-buildathon-2026/` this event's kit (rules in `docs/participant-guide.md`, specs, test tool); `git pull` it before the run
- `reference/dark-factory-wearedevs/` the Sept 2026 kit, outdated, kept only for history
- `tools/claude-seat/` wrapper Band starts instead of Claude Code: skips the personal CLAUDE.md, skills, plugins and auto-memory, keeps the login. Rebuild with `go build -o claude-seat.exe .`
- `tools/create_agents.py` creates the five seats (`--handle-suffix` for a second set); `tools/dispatch_run.py` prints or sends the single human message of a run
- `tools/prerun_check.sh <repo> <session prefix>` checks sleep, power, Docker, kit, disk, empty repo, seats, and saves a frame of the Band window to recordings/precheck.png
- `tools/watch_run.sh <room> [workspace folder]` watches a run (exit 8 = a seat handed work has been silent 40 min, via `tools/seat_silence.py`); `tools/record_band.sh <name>` records only the Band window
- `submission/` slides (HTML to PDF with Playwright) and form text; `runs/run7/` the Band room download
- `submission/video/` the demo video as code: script.json -> tts.py -> timeline.py -> index.html/core.js/scenes.js -> render.py (GPU Chromium, Intel QSV encode; NVENC needs a newer NVIDIA driver) + audio.py -> finish.py -> out/exposure-factory-demo.mp4
- `practice/toy-result/` rehearsal repo for the kit's toy task
- `check-setup.ps1` verifies the installation
- Result repos: `../exposure-factory` (run 7, the submission; PRIVATE GitHub repo until the user approves making it public) and `../exposure-factory-run8` (cancelled run-8 attempt, locked folder; do not reuse). Run 8 was dropped on 20 Dec (not enough time before the deadline).

## Commands
- Check setup: `powershell -ExecutionPolicy Bypass -File check-setup.ps1`
- Checks (Docker Desktop must be running): `powershell -ExecutionPolicy Bypass -File tools\check.ps1 -Track exposure -Repo <result repo> -Stage N -Mode host|isolated`. Runs in Ubuntu (WSL).
- Offline submission check, from the kit: `py -3.12 -m harness check <result repo> --track exposure`
- Token report, from the kit: `py -3.12 -m harness usage <workspace> --home D:\Claude\config --home %USERPROFILE%\.codex --out <result repo>\usage.json`

## Decisions
- Five seats (the Analyst on OpenCode with a free open-weight model was added for run 7). Medium effort: lead (was coordinator; renamed 14 Dec because the old name is still taken in Band), lead, builder and examiner on Claude Code (claude-sonnet-5-5); breaker on Codex (gpt-6.2-sol, ChatGPT Plus). The examiner is on Claude because two Codex seats exhaust the ChatGPT Plus 5-hour limit (runs 3 and 4); the breaker keeps a second model family judging the work.
- The examiner writes a sealed exam before the builder starts. The seal is a rule in the mandates, not a technical lock; the room log of the builder's commands is the proof, so check it after each run.
- The breaker replaced the checker after practice run 2. A fifth seat (customer) is only worth adding if the task has screens.
- Seats must not load anything personal: a global CLAUDE.md, skills or memory count as mandate text under the rules. Claude seats start through `tools/claude-seat`; Codex runs with memories off.
- No Claude attribution in commits. No emoji in docs.
- A seat gets a new conversation per room, so the same five seats serve every run; `band runtime template set --spawn-cwd <repo>` points them at a new repo for new rooms. Band agent names must be unique and cannot be renamed from the CLI.
- The Lead wakes itself with a 30-minute background shell timer (tested 17 Dec: a Band Claude seat is woken when its background command ends) and resends to a silent seat. This replaces the human resume messages of run 7.
- OpenCode seats must post with the `band ... send` command; their final answer text is not delivered (the cause of the silent Analyst in run 7).
- Seats never add the Claude co-author trailer (tools/claude-seat/seat-settings.json). The seats' history must never be rewritten: the rules forbid it.
- `harness check` on Windows needs `PYTHONUTF8=1`.
