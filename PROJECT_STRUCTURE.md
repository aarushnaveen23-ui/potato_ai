# Potato AI Desktop — project map

This project keeps the original application logic and exposes its major parts as editable source folders.

| Folder / file | Purpose |
|---|---|
| `brain/reasoning/` | Canonical reasoning engine and prompt system used by live inference. |
| `brain/training/` | Original training scripts, dataset manifests, adapter run records, logs and model cards. |
| `backend/potato_ai/` | Local FastAPI service, persistence, model manager, tools, research and document retrieval. `backend/potato_ai/reasoning/` is a backwards-compatible import shim to `brain/reasoning/`. |
| `frontend/` | Editable React + TypeScript Potato-style interface. |
| `desktop/` | Electron desktop window and packaging definition. |
| `config/models.json` | Model catalogue and public no-key download metadata. |
| `runtime/llama.cpp/` | Local Windows inference engine downloaded by the dependency installer. |
| `models/` | GGUF models in source/development mode. In the installed app they are stored under the current Windows user's app data directory. |
| `evals/` | Reasoning benchmark code and saved evaluation results. |
| `docs/` | Architecture, model research, plans, test and progress records. |
| `INSTALL_DEPENDENCIES.bat` | Installs Python dependencies, frontend dependencies/build and llama.cpp runtime. |
| `BUILD_EXE.bat` | Creates the Windows installer and portable EXE. |

## No-key local inference

Local Fast/Think chat, calculator use, memory and local documents run on the downloaded Qwen GGUF model. Deep Research uses the configured web search provider and needs an internet connection, but its default DuckDuckGo route does not require a user API key. An optional Brave search API key is supported but not required.

## Model and training provenance

The first-run default is the downloadable Qwen3.5 4B base model. Adapter 0.2 training code and run records are preserved, but the 61 MB inference GGUF is missing from the supplied source ZIP and its former release URL returns 404, so its Download action is disabled. The model card and manifest identify Qwen3.5 9B as the source of verified teacher solutions and explicitly exclude Claude/Fable and proprietary-model outputs. See `brain/README.md` and `brain/training/DATA_ASSETS_STATUS.md`.
