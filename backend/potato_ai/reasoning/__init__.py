"""Backward-compatible imports for the brain package.

The canonical reasoning implementation now lives in ``brain.reasoning``.
"""
from brain.reasoning import prompts

__all__ = ["prompts"]
