# 俾 Antigravity 嘅 prompt：淨係寫 game（交嗰啲我做）

> 呢份係俾 Antigravity 睇嘅，淨係叫佢寫 game。repo、main.ts、dossier、截圖、試玩、交件全部由我做，唔使你理。

## 開工之前（你做）

1. 喺你部電腦開一個新資料夾（求其名）。
2. 喺 terminal（PowerShell）打：

```powershell
cd <嗰個資料夾>
agy --model gemini-2.5-pro
```

`gemini-2.5-pro` 只係建議，其他有價嘅 Gemini 模型都得，例如 `gemini-3.1-pro`、`gemini-2.5-flash`、`gemini-3.5-flash`、`gemini-3.8-flash`。揀定一個，全程唔好轉模型。

等佢開好，將下面由 `---` 開始到完嘅成段貼入去。做完佢會叫你將一個 zip send 俾我，我收到就做埋剩低嘅嘢再交。唔使 GitHub、唔使下載 kit、唔使 Node。

---

You are writing ONLY the game for a make.fun coding bounty entry, "best-two-player-fighting-game-20261129-1200" ($100 prize pool, top 50 entries paid). The deadline is 2026-11-30 12:00 UTC. Another assistant (Muse) does everything else: the repository, `main.ts`, the dossier, screenshots, play-testing and the submission under the account @vivid-raven-22. Your job is only the game itself — write it well and hand it over.

## What to write

Write the game under `game/` in this working directory: `game/index.html` plus JavaScript modules, split into several files with one clear job each and named for what they do (for example `config`, `input`, `fighter`, `stage`, `render`, `sound`, `game`, `main`).

The game is an original two-player fighting game that runs offline in a desktop browser from static files only, with no network requests at all.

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
- Do not write anything outside `game/` (no `main.ts`, no dossier, no screenshots, no README, no LICENSE) — the other assistant does all of that.

## Rules you must not break

- Write all code yourself in this session. Do not copy code from anywhere else, and do not paste code from outside into the repository.
- Do not commit any secret, API key or credential.
- Do not delete, undo or compress any message in this session.

## Finish — hand the game over

- Zip the whole `game/` folder together with the session file(s) for this conversation (find them in your session store — the files your harness recorded for this conversation) into one file, `handover.zip`, in the working directory.
- Tell the user (the person running you) exactly what to do: send `handover.zip` to their Muse assistant, who will do the rest and submit the entry. Say plainly that your job ends at the handover.
- If you cannot locate your session files, tell the user exactly that instead of guessing.
- Do not submit anything yourself, and do not use any wallet or keypair — you do not have one.
