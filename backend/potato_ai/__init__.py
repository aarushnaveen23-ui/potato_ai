"""Potato AI — a local-first AI assistant.

The FastAPI backend lives here; the canonical reasoning engine is in the top-level
``brain`` package. The project root is added so source runs and packaged builds
resolve the same brain modules.
"""
from __future__ import annotations

import sys
from pathlib import Path

_PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(_PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(_PROJECT_ROOT))

__version__ = "1.0.0"
APP_NAME = "Potato AI"
