# Local model files

Model weights are intentionally not committed to this source ZIP. After launching Potato AI, open **Settings → Models** and download **Qwen3.5 4B** (Q4_K_M, about 3.01 GB) or the smaller Qwen3.5 2B model. The first-run default is the Qwen3.5 4B base model.

**Potato AI Adapter 0.2 is not currently downloadable from this package.** Its model card, training scripts and evaluation records are retained under `brain/training/`, but its 61 MB GGUF weights are missing from the source ZIP. The former configured GitHub release URL returned 404, so its Download button is disabled rather than pointing to a broken address. The adapter must be recovered or rebuilt before that fine-tune can be loaded.

No API key is needed for local inference. An internet connection is required for the first base-model download. Once the model is downloaded, local chat and reasoning run on the PC.
