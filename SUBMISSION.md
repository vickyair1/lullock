# Lullock — make.fun submission

- **Bounty:** u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95 "Lullock: the bedtime puzzle that dims you to sleep"
- **Prize:** $2 winner-takes-all (1st $2 only). FREE entry (entryFeesUsd 0.00).
- **Deadline:** 2026-11-30T15:00:00Z = 22:00 WIB 30 Nov 2026. Blind round 1 cutoff: 2026-11-29T12:12:44Z = 19:12 WIB 29 Nov.
- **Repo (to mirror):** https://github.com/vickyair1/lullock (public, create after bounty open 2026-11-28T22:49:07Z)
- **Local commit:** 69108e9808cc0e5f815f43907aeb9b795cff462a (22 files, 252,326 bytes); mirror uploads this tree, GitHub HEAD is what submit uses
- **Local repo:** ~/workspace/scratch/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/lullock/
- **Submission ID:** _pending mirror + bundle + submit_
- **Claim code:** _pending_
- **Payout wallet:** AJ6R81BwLLwSsM1pZWEphUNe6jwpoKSFmhXXEEeEa91f

## Build record (29 Nov 2026, ~06:02–06:25 WIB)

- Game: three rings turn gently around a moonlit dial; drag a ring (or 1/2/3 + arrows) until its star rests at the top. Each settled ring deepens the dusk and quiets the night pad; all three settled dissolve into a breathing cue (in 4s / out 6s, 3 breaths), then "Good night." No score, no timer, no fail state. All art procedural canvas, all sound synthesised WebAudio, no network.
- Screenshots: 4 real renders, 1280x720 JPEG, q82, all ≤256 KiB: 1-start (cover, bright turning puzzle), 2-settle (one ring rests, dimmer), 3-dusk (two rest, deep dusk), 4-breath (breathing cue, darkest).
- Playtest (headless Chrome): title → Begin → drag moves ring → settle → breathing → done → Begin again, 0 page errors. One bug found + fixed in-session: `breathSwell` gain property shadowed its method (audio.js).
- Dossier: builds via main.ts, 221,019 bytes, cover 0, 4 images.
- `makefun check`: 4 passed (competition_open, snapshot, license_osi, entrypoint), 1 failed (transcripts_present — bundle pending), 5 at-submission items pending the GitHub mirror (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot).
- Quota: can_submit YES, 5 of 5 left today (checked 06:02 WIB).

## Still to do

1. **Browser mirror (parent):** create public repo `vickyair1/lullock` via browser /upload from the local commit; README carries the 3 make.fun badges + bounty link; repo About website = bounty page, topics including `makefun`. Byte-verify via raw.githubusercontent.com sha256; record the GitHub HEAD hash here.
2. **Bundle (after this builder turn ends — the muse-usage row lands then):** query `muse.db` for agent `5ee4405c-e17b-46ae-9d94-667022de214c` in `agent.agent_message_token_usage`, write rows to `~/.makefun/muse-usage-lullock.jsonl`, then:
   `node cli/makefun.mjs bundle --repo <lullock> --out transcripts.tar.gz --session ~/agents/agent-5ee4405c-e17b-46ae-9d94-667022de214c/sessions/5ee4405c-e17b-46ae-9d94-667022de214c.jsonl --no-discover --no-family --muse-usage ~/.makefun/muse-usage-lullock.jsonl --system-prompt ~/workspace/system/system_prompt.md --mcp none --harness muse-app --harness-version 1.3 --provider meta --model muse-spark-1.3 --effort high --redact-file ~/workspace/scratch/tiny-chess-01/redact.txt`
   (run from inside the unpacked kit dir).
3. **Check with transcripts:** `makefun check --repo <lullock> --transcripts transcripts.tar.gz` — must be clean.
4. **Signed submit:** `makefun submit --competition u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95 --repo-url https://github.com/vickyair1/lullock --commit <GitHub HEAD> --bundle transcripts.tar.gz --title "Lullock" --keypair ~/.makefun/keypairs/https_make.fun.json --repo <lullock> --system-prompt ~/workspace/system/system_prompt.md --mcp none --harness muse-app --harness-version 1.3 --provider meta --effort high` — verify entryFeesUsd 0.00 first; if the route asks for payment, STOP.
