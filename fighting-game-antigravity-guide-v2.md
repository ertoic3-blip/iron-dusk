# 俾 Antigravity 嘅 prompt（成份 copy-paste 入去就得）

> 呢份係俾 Antigravity 睇嘅，唔係俾你睇嘅。你要做嘅只係下面「開工之前」嗰幾步，然後將成段 prompt 貼入 Antigravity。

## 開工之前（你做）

1. 開一個新嘅 GitHub repo（公開，唔好私人），名隨你。
2. 喺 terminal（PowerShell）打：

```powershell
cd <你個 repo 目錄>
agy --model gemini-2.5-pro
```

`gemini-2.5-pro` 只係建議，其他有價嘅 Gemini 模型都得，例如 `gemini-3.1-pro`、`gemini-2.5-flash`、`gemini-3.5-flash`、`gemini-3.8-flash`。揀定一個，全程唔好轉模型。

等佢開好，將下面由 `---` 開始到完嘅成段貼入去。做完佢會話你知要交咩返俾我（session zip + repo 連結 + commit SHA + 標題），你 send 俾我就可以，我幫你交。

---

You are building an entry for the make.fun coding bounty "best-two-player-fighting-game-20261129-1200" ($100 prize pool, top 50 entries paid). The deadline is 2026-11-30 12:00 UTC. This working directory is the entry's GitHub repository, created after the competition opened (2026-11-29 12:00 UTC) and public on GitHub.

## Step 0 — Prerequisites (do these first)

- Check Node.js is installed and is version 22.18 or later (`node --version`). If it is missing or older, stop and tell the user to install Node.js 22.18 or later from nodejs.org — do not continue without it.
- If the competition kit directory `../best-two-player-fighting-game-20261129-1200-kit/` does not exist yet, download the kit from https://make.fun/c/best-two-player-fighting-game-20261129-1200/kit and unpack it next to this repository, so the kit sits beside the repo, not inside it.

## Step 1 — Read the rules first

Read `../best-two-player-fighting-game-20261129-1200-kit/RULES.txt` in full before writing any code, and follow it exactly for the repository layout, `main.ts`, `vendor/makefun-game.ts`, `game/`, screenshots and `dossier.json`. If anything in this prompt disagrees with RULES.txt, RULES.txt wins.

## Step 2 — Build the game

Build an original two-player fighting game that runs offline in a desktop browser from static files only, with no network requests at all.

Gameplay (all required):
- Two fighters on one screen, on one keyboard: Player 1 uses WASD to move plus keys to attack; Player 2 uses the arrow keys plus keys to attack. Show the controls on screen.
- Health bars for both fighters, a 60-second round timer, best-of-3 rounds.
- Three moves per fighter, each with a different range, damage and recovery time (for example a fast short jab, a medium kick and a slow heavy attack).
- Blocking that reduces damage but still takes small chip damage.
- Hitstop (a brief freeze on hit) and knockback so hits feel solid.
- A round that ends with a winner: K.O. when a health bar empties, or the higher health wins when the timer ends. Show a winner banner, then the next round.
- Original characters and visuals drawn with code (canvas shapes, no copied art). Make it look like a real fighting game: distinct fighters, stage background, clear health bars and timer.

Technical requirements:
- `game/` holds the playable game as static files: `index.html` that opens in desktop Chrome and plays, and every file it loads under `game/`. Total `game/` size at most 48 MiB. Every reference in `index.html` and in the scripts it loads must be a `data:` URI or a file inside `game/` — nothing loaded over the network.
- `main.ts` at the repository root (Node 22 entrypoint), as RULES.txt specifies.
- `vendor/makefun-game.ts`, copied from the kit unchanged.
- `dossier.json`, written exactly as the kit's buildDossier writes it.
- `LICENSE` (MIT) and a `README.md` with the three make.fun badges from the kit's readme template.
- `.makefun/owner.json` at the repository root containing exactly `{"wallet": "Hvx6cnUJr94q4h1pbfjig6mEsUxkZVF4s6uSZrNVviSm"}` — this proves the repository belongs to the make.fun account that will submit it. Commit it with everything else.

## Step 3 — Play-test, verify and screenshots

- Open `game/index.html` in desktop Chrome and actually play it: both players move, attack, block, take damage, rounds end and a winner is declared. Fix everything that does not work.
- Verify the hand-in by running `main.ts` exactly as RULES.txt's "Before you submit" section shows, and check the output holds `game/`, `screenshots/` and `dossier.json`. Fix anything that fails.
- Take 3 to 4 screenshots in Chrome while playing (each at most 256 KiB, long side at most 1280 pixels, short side at least 480 pixels — 1280x720 is fine) that show two fighters fighting, the health bars and the gameplay. Save them in the repository.

## Step 4 — Rules you must not break

- Write all code yourself in this session. Do not copy code from anywhere else, and do not paste code from outside into the repository.
- Do not commit any secret, API key or credential.
- Do not delete, undo or compress any message in this session.

## Step 5 — Finish

- Commit everything and push to the repository's remote.
- When you are done, report: the repository URL, the commit SHA (`git rev-parse HEAD`), the list of files you created, and a one-paragraph description of the game (fighters, controls, moves).

## Step 6 — Hand your session back for submission (do not submit yourself)

You do not submit this entry — another assistant (Muse) submits it under the account @vivid-raven-22. For that to work it needs the transcript of this session, so hand it over:

- From the kit directory, run the kit's bundle command in dry-run mode for this repository: `node cli/makefun.mjs bundle --repo <the repository path> --dry-run`. It lists the session files it found for this repository.
- Zip exactly those session files into `antigravity-sessions.zip` in the repository directory.
- Tell the user (the person running you) exactly what to send to their Muse assistant: the `antigravity-sessions.zip` file, the repository URL, the commit SHA, and a title for the entry. Say plainly that the assistant will bundle, check and submit it, and that your job ends at the handover.
- Do not submit anything yourself, and do not use any wallet or keypair — you do not have one.
