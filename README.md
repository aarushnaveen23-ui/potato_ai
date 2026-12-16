<p align="center"><img src="frontend/public/potato-ai.svg" width="56" alt=""></p>

<h1 align="center">Potato AI</h1>

<p align="center">A private AI assistant that runs on your own PC.<br>
Open-weight models, real reasoning tools, cited web research and document Q&amp;A, in one calm interface.</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="Platform: Windows 10/11" src="https://img.shields.io/badge/platform-Windows%2010%2F11-informational">
  <img alt="Runs offline" src="https://img.shields.io/badge/runs-100%25%20local-success">
  <a href="https://github.com/techgptoffical/potato-os/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/techgptoffical/potato-os/actions/workflows/ci.yml/badge.svg"></a>
</p>

---

**Potato AI 1.0 Desktop Edition** is application software by TECH GPT. It runs open-weight models locally through **llama.cpp**; no remote AI API or API key is required for local chat and reasoning. The first-run default is the downloadable **Qwen3.5 4B** base model. The project also preserves the training record for **Potato AI Adapter 0.2**, a 30.5-million-parameter LoRA fine-tune intended for Qwen3.5 4B, but the 61 MB adapter GGUF is not present in the source ZIP and its old GitHub release URL returned 404. Its Download action is therefore disabled until the exact weights are recovered or rebuilt. Training scripts, model card, run logs and evaluation records remain in `brain/training/`; see [`DATA_ASSETS_STATUS.md`](brain/training/DATA_ASSETS_STATUS.md).

## What it does

| | |
|---|---|
| **Chat, fully offline** | Streaming answers from a local model. Works with the network cable unplugged. No account, no telemetry. |
| **Fast / Think / Deep Research** | Three modes that change what the backend actually does. *Think* plans, solves with thinking enabled, checks arithmetic with a real calculator, then has an independent pass verify the answer and fix it if wrong. *Deep Research* searches the web, reads several pages, and writes a report whose every citation points to a page it actually fetched. |
| **Your documents** | Attach text, code, CSV, JSON, PDF or DOCX. They are indexed locally (SQLite FTS5) and quoted to the model with file and page references. |
| **Memory you control** | Save facts across chats; see, edit, disable, delete or export every one. |
| **Hindi, English, Hinglish** | Answers in the language and script you write in. |
| **Honest numbers** | Every reply carries its measured speed, latency, token counts and peak memory. |
| **Hardware-aware** | Detects your GPU/RAM, picks a profile (Lite / Balanced / High), falls back to smaller context or CPU if a load fails, unloads when idle. |

## Measured on the reference PC

RTX 5060 Ti 16 GB · Core i3-10105F · 16 GB RAM · Windows 11 · llama.cpp b12289 · 16k context. Full method and results: [`docs/MODEL_RESEARCH.md`](docs/MODEL_RESEARCH.md).

| Model | Speed | VRAM | System RAM | Hard questions (26) | Profile |
|---|---|---|---|---|---|
| **Qwen3.5 9B** Q4_K_M (High-profile reference) | 50 tok/s | 5.8 GB | ~5.3 GB | 24 | High |
| Qwen3.5 4B Q4_K_M | 98 tok/s | 3.5 GB | — | 21 | Balanced |
| Potato AI Adapter 0.2 (historical run; weights not included in this source ZIP) | 66 tok/s (historical app run) | 3.6 GB | — | 22 | Not currently downloadable |
| Qwen3.5 2B Q4_K_M | 164 tok/s | 1.6 GB | — | 19 | Lite |
| gpt-oss 20B MXFP4 (optional) | 100 tok/s | 11.7 GB | ~12 GB | 25 | needs 24 GB+ RAM |

Hard questions = our own 26-item maths / logic / code / format / Hindi set, greedy decoding, model alone. Through the app the 9B scores 23–24 in Fast and 24 in Think (Think adds checked, visible working, not extra points on this set).

## Install (Windows 10/11)

**You need:** Windows 10 or 11, [Python 3.11+](https://www.python.org/downloads/) (tick *"Add python.exe to PATH"* during install), about 6–10 GB of free disk space for the 4B brain and runtime, and ideally an NVIDIA graphics card with 8 GB+ of VRAM. Without a suitable GPU, Potato AI still runs on the CPU with the small Lite model, just more slowly.

### Windows desktop install and build

This source ZIP includes a real Electron desktop shell around the original Python backend and React interface.

1. Install Python 3.11+ and Node.js 20+ on Windows 10/11.
2. Extract the ZIP to a normal writable folder (not inside Program Files or a protected system directory).
3. Double-click `INSTALL_DEPENDENCIES.bat`. It creates `.venv`, installs backend dependencies, builds the frontend and downloads the matching Windows llama.cpp runtime. It checks native command exit codes and stops if a step fails.
4. Double-click `BUILD_EXE.bat`. It packages the Python backend with PyInstaller, then builds the Windows installer and portable desktop EXE with Electron Builder.
5. Find both Windows artifacts in `desktop\release\`: `Potato-AI-1.0.0-x64.exe` (installer) and `Potato-AI-Portable-1.0.0-x64.exe` (portable app).
6. Install/run Potato AI. In **Settings → Models**, download **Qwen3.5 4B** (about 3.01 GB). No API key is needed for local inference. The Adapter 0.2 entry is retained for transparency but shows **Weights not included**: its 61 MB adapter GGUF is absent from the source ZIP and the old release URL returned 404. See `brain/training/DATA_ASSETS_STATUS.md` before attempting a rebuild.

`RUN_SOURCE.bat` starts the app from source after dependencies are installed. The project source, brain code, training pipeline and evaluation data remain editable in their folders.

## Source layout

- `brain/reasoning/` — canonical reasoning engine and prompts used by the app.
- `brain/training/` — dataset builders, teacher-distillation script, LoRA trainer, exporter, run configs, model cards, manifests and training logs.
- `backend/potato_ai/` — Python API, llama.cpp inference, tools, research, retrieval and persistence.
- `frontend/` — editable React + TypeScript Potato-style interface.
- `desktop/` — Electron desktop window and Windows packaging configuration.
- `scripts/` — dependency setup and EXE build automation.

The committed training provenance and scripts are included, but the multi-GB base checkpoint, generated JSONL datasets and inference weight files are not stored in this ZIP. The Qwen3.5 4B base GGUF can be downloaded from Settings. The Adapter 0.2 GGUF has no working download address in this package and must be recovered or rebuilt. The training records identify Qwen3.5 9B as the teacher and explicitly state that Claude/Fable outputs were not used. See [`brain/training/DATA_ASSETS_STATUS.md`](brain/training/DATA_ASSETS_STATUS.md).

## Interface

The interface uses a warm Potato AI visual theme with matching light and dark modes. Current screenshots can be regenerated with `scripts/make_screenshots.py` from a running demo instance.

## Privacy

Conversations, memories, documents and settings live in `data\` on your PC. Potato AI contacts the internet only when you run **Deep Research** (search queries + the pages it reads) or **download a model**. **Offline mode** blocks both. Details: [`SECURITY.md`](SECURITY.md).

## Limits — please read

- A 2–9B local model is far smaller than frontier cloud assistants. It makes more factual and reasoning errors and knows nothing after its training data. Think mode and Deep Research reduce some errors with tools and sources; they do not make the model smarter, and they do not change its weights.
- Deep Research uses DuckDuckGo through an unofficial library by default. It can be rate-limited; Brave API or your own SearXNG are supported alternatives.
- The optional Python tool is **not a sandbox** and is off by default.
- Images, voice, and external MCP tools are not supported in 1.0.
- The installer and portable EXE are generated on Windows by `BUILD_EXE.bat`; they have not been prebuilt into this source ZIP. The desktop packaging scripts are source-checked, but a complete Windows EXE build has not been run in this packaging environment.

Status of every feature, including what is not done: [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Project documents

[Architecture](docs/ARCHITECTURE.md) · [Model research](docs/MODEL_RESEARCH.md) · [Implementation plan](docs/IMPLEMENTATION_PLAN.md) · [Training plan](docs/TRAINING_PLAN.md) · [Training pipeline](brain/training/README.md) · [UI design spec](docs/UI_DESIGN_SPEC.md) · [Test plan](docs/TEST_PLAN.md) · [Progress](docs/PROGRESS.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

## Licence

Potato AI application code: [MIT](LICENSE). Models, the llama.cpp runtime, fonts and libraries keep their own licences: [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
