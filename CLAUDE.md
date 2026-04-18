# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

TimesFM is Google Research's pretrained, decoder-only **time-series foundation
model**. The current shipped model is **TimesFM 2.5** (200M params, up to 16k
context, optional 1k-horizon continuous quantile head). The repo is both a
distributable Python package (`timesfm` on PyPI) and the home of a first-party
Agent Skill (`timesfm-forecasting/`).

## Top-level layout

- `src/timesfm/` — the current (2.5) Python package source. This is what gets
  built and published.
- `tests/` — pytest suite for the 2.5 package (`test_configs.py`,
  `test_base_utils.py`, `test_torch_layers.py`, `test_torch_utils.py`).
- `v1/` — **archived** 1.0 / 2.0 code with its own `pyproject.toml` (poetry),
  `src/timesfm`, `notebooks/`, `experiments/`, `peft/`, `tests/`. Do not mix
  these with 2.5 code; they are a separate, frozen package version. To work on
  v1/v2 use the older release: `pip install timesfm==1.3.0`.
- `timesfm-forecasting/` — the [Agent Skills](https://agentskills.io)
  package: `SKILL.md`, `scripts/`, `references/`, and `examples/`
  (anomaly-detection, covariates-forecasting, finetuning, global-temperature).
  Binary outputs (`*.png`, `*.gif`) under this directory are tracked via Git
  LFS — see `.gitattributes`.
- `AGENTS.md` — entry point for AI agents; points at the skill.
- `.github/workflows/` — `main.yml` (build on push/PR to `master`) and
  `manual_publish.yml` (workflow_dispatch → PyPI via `PYPI_API_TOKEN`).

## Environment & install

The project uses `uv` for env management and supports Python 3.10+.

```bash
uv venv
source .venv/bin/activate
uv pip install -e .[torch]   # or [flax], or [xreg]
```

Optional extras (defined in `pyproject.toml`):
- `torch` → `torch>=2.0`
- `flax` → `flax`, `optax`, `einshape`, `orbax-checkpoint`, `jaxtyping`, `jax[cuda]`
- `xreg` → `jax[cuda]`, `scikit-learn` (required for `forecast_with_covariates`)

The torch and flax stacks are mutually optional. `src/timesfm/__init__.py`
guards both imports with `try/except ImportError`, so missing one extra is
expected and must not raise. When adding new top-level exports, preserve this
soft-import pattern.

## Common commands

```bash
# Run the 2.5 test suite
pytest tests/

# Run a single test file / test
pytest tests/test_configs.py
pytest tests/test_torch_layers.py::TestSomething::test_case

# Run archived v1/v2 tests (separate package)
pytest v1/tests/

# Build the wheel (matches CI)
uv pip install build ".[torch,flax]"
uv run python -m build

# Skill preflight (must pass before loading the model on a new machine)
python timesfm-forecasting/scripts/check_system.py
```

There is **no lint/format step wired into CI**. Style is configured in
`pyproject.toml` under `[tool.ruff]` (`line-length = 88`, `indent-width = 2`);
match the existing **2-space indentation** in all Python files (this differs
from PEP 8 default and from the v1/ subtree).

## Architecture (TimesFM 2.5)

The 2.5 design separates **framework-agnostic structure** from
**framework-specific layers** so a single model definition powers both PyTorch
and JAX/Flax backends.

1. **`src/timesfm/configs.py`** — frozen dataclasses describing every layer
   shape (`ResidualBlockConfig`, `TransformerConfig`, `StackedTransformersConfig`,
   `RandomFourierFeaturesConfig`) plus the runtime `ForecastConfig`
   (`max_context`, `max_horizon`, `normalize_inputs`, `use_continuous_quantile_head`,
   `force_flip_invariance`, `infer_is_positive`, `fix_quantile_crossing`,
   `return_backcast`, `per_core_batch_size`, ...). These dataclasses are the
   single source of truth — both backends consume the same configs.

2. **`src/timesfm/timesfm_2p5/timesfm_2p5_base.py`** — backend-agnostic glue:
   - `TimesFM_2p5_200M_Definition` pins the canonical 200M-param shape
     (input_patch_len=32, output_patch_len=128, output_quantile_len=1024,
     20 transformer layers, 16 heads, model_dims=1280, RoPE, RMSNorm, fused QKV).
   - `TimesFM_2p5` abstract class declares `load_checkpoint`, `compile`,
     `forecast`, and the covariate-aware `forecast_with_covariates`.
   - `forecast()` handles input bookkeeping uniformly: leading-NaN strip
     (`strip_leading_nans`), interior-NaN linear interpolation
     (`linear_interpolation`), left-zero-padding to `max_context`, mask
     construction, and batching to `global_batch_size` before calling the
     backend's `compiled_decode`.

3. **`src/timesfm/torch/`** and **`src/timesfm/flax/`** — parallel layer
   implementations (`dense.py`, `transformer.py`, `normalization.py`, `util.py`)
   that consume the same configs. When you change a layer, change both
   backends or you break parity. `util.revin` (reversible instance
   normalization) lives here and is re-exported from the model module.

4. **`src/timesfm/timesfm_2p5/timesfm_2p5_{torch,flax}.py`** — concrete
   backend modules that wire the layers together, define
   `TimesFM_2p5_200M_torch` / `TimesFM_2p5_200M_flax`, implement
   `from_pretrained` (HuggingFace via `huggingface_hub` + `safetensors`), and
   provide a JIT/`torch.compile`-style `compile()` that produces the
   `compiled_decode` callable consumed by the base class's `forecast`.

5. **`src/timesfm/utils/xreg_lib.py`** — exogenous-regressor support used by
   `forecast_with_covariates`. Two modes:
   - `"xreg + timesfm"` — fit XReg on targets, then TimesFM forecasts the
     residuals (requires `ForecastConfig.return_backcast=True`).
   - `"timesfm + xreg"` — TimesFM forecasts first, then XReg models the
     residuals.
   Imported lazily inside `forecast_with_covariates` so the `xreg` extra stays
   optional.

### Public API contract

The intended user-facing flow is fixed and short — preserve it when
refactoring:

```python
model = timesfm.TimesFM_2p5_200M_torch.from_pretrained("google/timesfm-2.5-200m-pytorch")
model.compile(timesfm.ForecastConfig(max_context=1024, max_horizon=256, ...))
point, quantiles = model.forecast(horizon=12, inputs=[arr1, arr2, ...])
# quantiles shape: (B, H, 10)  — mean + 9 quantiles q10..q90
```

`compile()` must be called before `forecast()`; the base class raises
`RuntimeError` otherwise. `from_pretrained` downloads weights to
`~/.cache/huggingface/` — they are **never** committed to this repo.

## Conventions

- **2-space indents** in `src/timesfm/` and `tests/` (configured via Ruff).
  The `v1/` subtree predates this and follows its own style — leave it alone
  unless explicitly working on v1.
- All new files in `src/timesfm/` start with the standard Apache 2.0 Google
  copyright header used by sibling files.
- Keep optional-backend imports guarded by `try/except ImportError` at the
  package boundary so installing only one of `[torch]`/`[flax]`/`[xreg]`
  remains valid.
- Tests are pure `pytest` (no fixtures framework, no conftest), grouped by
  subject (`test_configs`, `test_base_utils`, `test_torch_layers`,
  `test_torch_utils`).

## Working on the Agent Skill (`timesfm-forecasting/`)

The skill is a self-contained deliverable that gets copied into an agent's
skills folder (`~/.claude/skills/`, `~/.cursor/skills/`, etc. — see
`AGENTS.md`). Treat `SKILL.md` as the user-facing contract; if you change
behavior in `scripts/check_system.py` or `scripts/forecast_csv.py` make sure
the corresponding section of `SKILL.md` and the files under `references/`
stay in sync.

## What NOT to do

- Do not edit anything under `v1/` when working on TimesFM 2.5 — it is the
  archived package shipped as `timesfm==1.3.0`.
- Do not commit model weights, checkpoints, or downloaded datasets. The
  `.gitignore` excludes `checkpoints/`, `datasets/`, `results/`, `wandb/`,
  `.venv/`, `dist/`, `uv.lock`.
- Do not break the soft-import pattern in `src/timesfm/__init__.py`; both
  `TimesFM_2p5_200M_torch` and `TimesFM_2p5_200M_flax` must remain
  individually optional.
- Do not add a backend-specific dependency to the top-level `dependencies`
  list in `pyproject.toml`; it belongs under the matching `optional-dependencies`
  extra.
