<div align="center">

# 🧠 my-small-slm-notes

**A living, size-bucketed field guide to the small language models and small decision models worth knowing.**

_One YAML file per model · HuggingFace-grounded · curated daily by an AI agent · published as a static site._

<!-- BADGES -->
[![Deploy](https://github.com/kamilrybacki/my-small-slm-notes/actions/workflows/deploy.yml/badge.svg)](https://github.com/kamilrybacki/my-small-slm-notes/actions/workflows/deploy.yml)
[![Validate](https://github.com/kamilrybacki/my-small-slm-notes/actions/workflows/validate.yml/badge.svg)](https://github.com/kamilrybacki/my-small-slm-notes/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-8da101.svg)](LICENSE)
[![curated by](https://img.shields.io/badge/curated%20by-Claude%20%F0%9F%A4%96-a7c080.svg)](#-how-it-stays-current)
[![models](https://img.shields.io/endpoint?url=https%3A%2F%2Fkamilrybacki.github.io%2Fmy-small-slm-notes%2Fbadges%2Fmodel-count.json)](https://kamilrybacki.github.io/my-small-slm-notes/)

</div>

---

### Small models deserve a **map**, not another leaderboard.

A git-driven field guide for SLMs (and the small typed-decision models that sit next to them) that can leave the datacenter — researched, size-bucketed, and built for the uncomfortable gap between _"it runs"_ and _"it fits."_

## 📚 Table of contents
- [Why this exists](#-why-this-exists)
- [The three buckets](#-the-three-buckets)
- [How it works](#-how-it-works)
- [Two kinds of entries](#-two-kinds-of-entries)
- [How it stays current](#-how-it-stays-current)
- [Two ways to update](#-two-ways-to-update)
- [The validation gate](#-the-validation-gate)
- [Quickstart](#-quickstart)
- [Adding a model](#-adding-a-model)
- [One-time GitHub setup](#-one-time-github-setup)
- [Layout](#-layout)

## 🎯 Why this exists

Edge AI is mostly a constraint-satisfaction problem wearing a model-selection hat: RAM, VRAM, context, license, latency, quantization, and whatever mildly cursed machine is actually available.

A flat list obscures the first decision that matters: **what size class can this workload realistically carry?** Grouping models into `<3B`, `3–8B`, and `>8B` turns a catalog into a *navigation tool* — from tiny local experiments, through practical workstation models, up to the larger "still small-ish, technically" tier. This is curation for **choosing**, not just collecting.

## 🪣 The three buckets

Every model is filed by **total parameters (in billions)** into exactly one class. The boundary is deterministic — `8B` lands in mid, `3B` lands in mid, no gaps, no overlaps:

| Class | Rule | Built for |
|---|:---:|---|
| **Sub-1B → 3B** | `params < 3` | Ultra-compact models for mobile devices and local processing — lightweight on-device assistants. |
| **3B → 8B** | `3 ≤ params ≤ 8` | Mid-range small models balancing general capability and low latency — many modern mini open-source releases. |
| **8B → 15B+** | `params > 8` | Higher-capacity compact models approaching the threshold of larger language systems. |

> MoE models are filed by **total** params and carry an extra `active_params` field.

<img alt="Three size buckets: Sub-1B to 3B, 3B to 8B, 8B to 15B+" src="assets/diagrams/buckets.png">

<details><summary>Mermaid source</summary>

```mermaid
flowchart TB
    subgraph S["🤏 Sub-1B → 3B &nbsp; · &nbsp; params &lt; 3"]
        direction LR
        s1(SmolLM2-360M) ~~~ s2(Qwen2.5-0.5B) ~~~ s3(Llama-3.2-1B)
    end
    subgraph M["⚖️ 3B → 8B &nbsp; · &nbsp; 3 ≤ params ≤ 8"]
        direction LR
        m1(Phi-3.5-mini) ~~~ m2(Mistral-7B) ~~~ m3(OLMoE-1B-7B)
    end
    subgraph L["🐘 8B → 15B+ &nbsp; · &nbsp; params &gt; 8"]
        direction LR
        l1(Gemma-2-9B) ~~~ l2(Phi-3-medium) ~~~ l3(Qwen2.5-14B)
    end
    S --> M --> L
    style S fill:#2e383c,stroke:#a7c080,color:#d3c6aa
    style M fill:#2e383c,stroke:#7fbbb3,color:#d3c6aa
    style L fill:#2e383c,stroke:#dbbc7f,color:#d3c6aa
```

</details>

## 🧭 Two kinds of entries

Every record has an optional `kind`:

| `kind` | What it is |
|---|---|
| `slm` (default) | A small language model that generates text. |
| `decision` | A **decision model**: it returns a choice, a calibrated yes/no probability or a rubric score in a single forward pass, with no token generation. Typical examples are Liquid d1, Basal, Intern-Decision and GLiNER2.5-Decide. |

Decision models may also carry `decision_role`: `classifier`, `router`, `judge`, `reward` or `guard`. The role is only valid together with `kind: decision`. The site shows the kind in its own column (and as a row on each card). Decision models are filed into the same size buckets by total parameters.

## ⚙️ How it works

This is a **git-driven static site** — no backend, no database, no public write endpoint. The source of truth is a folder of YAML files; everything else is derived.

<details><summary>Mermaid source</summary>

```mermaid
flowchart LR
    A["data/{slug}.yaml<br/>one file per model"] -->|git push| B["main"]
    B -->|CI: validate · test · build| C["✅ schema · slug<br/>anti-injection · dedup"]
    C --> D["build.mjs<br/>YAML → index.html"]
    D --> E["🌐 GitHub Pages"]
```

</details>

- **Source of truth:** one `data/<slug>.yaml` per model. The filename **must** equal the model's slug.
- **Build:** [`scripts/build.mjs`](scripts/build.mjs) reads every `data/*.yaml`, sorts by params into the three buckets, and emits a single self-contained `dist/index.html` (+ machine-readable `dist/models.json`). No framework; minimal client-side JS powers table sorting.
- **Publish:** a push to `main` triggers validation, build, and [`deploy.yml`](.github/workflows/deploy.yml) → GitHub Pages.

## 🤖 How it stays current

An AI agent (Claude) keeps the catalog warm with a **daily sweep** plus on-demand refreshes, with HuggingFace as the **factual anchor** rather than vibes, reposts, or benchmark folklore. The sync path extracts the useful boring facts — total safetensors params, license card data, creation date, configured context length — then CI validates every proposed YAML before it can become site data.

The agent validates updates locally, then pushes data commits directly to `main`; structural changes (schema, build script, docs) go through pull requests. GitHub Actions validates and builds the static artefact before GitHub Pages publishes it. Automation does the research and paperwork; the deployed site remains fully derived from reviewed YAML records.

**Discovery is deliberately wide.** SLMs come from recent HuggingFace listings. Decision models are hunted three ways, because no single keyword finds them all: HF tag sweeps (`decision-model`, `typed-decisions`, `decision-index`, `decision-head`, `structured-decisions`, `multiple-choice`, `jev`), name searches (`decider`, `Decision`, `Decide`, `Jev`, `GLiDE`, ...), and author sweeps over known families (Remek/Basal, LiquidAI, internlm, fastino, ...). The `decision-model` tag is full of derivative fine-tunes, so candidates are curated by hand: own checkpoint, real model card, public weights, at most 15B total params.

<details><summary>Mermaid source</summary>

```mermaid
sequenceDiagram
    autonumber
    participant Cron as ⏰ daily schedule
    participant Agent as 🤖 Claude
    participant HF as 🤗 HuggingFace
    participant GH as 🐙 GitHub
    participant Pages as 🌐 Pages
    Cron->>Agent: "daily sweep"
    Agent->>HF: tag / name / author sweeps, model info + config.json
    HF-->>Agent: params · license · date · context_len
    Agent->>Agent: curate + write data/{slug}.yaml + validate
    Agent->>GH: push main
    GH->>GH: validate · test · build
    GH->>Pages: deploy
```

</details>

**The mechanics** (what the agent actually runs):

1. Adds the model to [`scripts/models.manifest.json`](scripts/models.manifest.json) (curated `quick_facts`, optional `my_experience`, `modality`, `active_params`, `kind`, `decision_role`).
2. Runs `node scripts/hf-sync.mjs <hf-id>` for each new id — [`scripts/hf-sync.mjs`](scripts/hf-sync.mjs) pulls **grounded facts from HuggingFace**, never free-recall:

   | Field | Source |
   |---|---|
   | `params` | `GET /api/models/{id}` → `safetensors.total` ÷ 1e9 |
   | `license` | `cardData.license` |
   | `release_date` | `createdAt` |
   | `context_len` | `{id}/resolve/main/config.json` → `max_position_embeddings` |

3. Validates (`npm run validate`, `npm test`, `npm run build`), commits, and pushes the resulting `data/*.yaml` directly to `main`.
4. [`validate.yml`](.github/workflows/validate.yml) repeats validation, tests, and build on the pushed commit; [`deploy.yml`](.github/workflows/deploy.yml) publishes the generated site.

> Gated repos (Llama, Gemma) expose no anonymous `config.json`, so `context_len` honestly falls back to the `unknown` sentinel unless `HF_TOKEN` is set. `hf-sync` also needs `safetensors` metadata, so GGUF-only repos and LoRA adapters are not synced automatically.

## ✍️ Two ways to update

**Automated — the curation agent.** A daily scheduled sweep plus on-demand requests ("add model X"). See above.

**Manual — you.** Edit `data/<slug>.yaml`, run validation, then commit and push directly to `main`. Same single source of truth, same deployment path. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 🛡️ The validation gate

[`scripts/validate.mjs`](scripts/validate.mjs) runs locally before the agent pushes, in [`validate.yml`](.github/workflows/validate.yml) on every `main` push, and in [`deploy.yml`](.github/workflows/deploy.yml) before Pages publishes. **Hard failures stop the workflow:**

1. YAML parses.
2. Schema valid ([`schema/model.schema.json`](schema/model.schema.json)) — all required fields present.
3. `filename === slug(name) + '.yaml'`.
4. No two files resolve to the same slug (exact-slug collision → error; **update** the existing file instead of duplicating).
5. No `<`, `>`, or `javascript:` in any text field — output is HTML-escaped at build too.

**Advisory only** (warns, never blocks): near-duplicate names **with equal params** — catches respellings like `SmolLM2-360M` vs `smollm-2-360m`, while never flagging genuine siblings like `Qwen2.5-0.5B` vs `Qwen2.5-1.5B`.

**Unknowns:** soft fields (`license`, `context_len`, `modality`, `release_date`) accept the literal `unknown`. `name`, `params`, `url` must be real.

## 🚀 Quickstart

```bash
npm install
npm run hf-sync                     # regenerate data/*.yaml from HF (all manifest ids)
npm run hf-sync Qwen/Qwen2.5-0.5B   # ...or a single id
npm test                            # unit + data-integrity tests
npm run validate                    # run the CI gate locally
npm run build                       # → dist/index.html + dist/models.json
```
Set `HF_TOKEN=<token>` to ground `context_len` for gated repos.

## 🧩 Adding a model

One model = one file: `data/<slug>.yaml`.

```yaml
name: SmolLM2-360M          # required, real. Never "unknown".
params: 0.36                # required, real. TOTAL params in B. Drives the bucket.
active_params: 1.3          # OPTIONAL — MoE only (active params in B).
license: Apache-2.0         # required. May be "unknown".
context_len: 8192           # required. Integer tokens, or "unknown".
modality: text              # required. e.g. text, text+vision. May be "unknown".
release_date: "2024-11-01"  # required. ISO YYYY-MM-DD, or "unknown".
url: https://huggingface.co/HuggingFaceTB/SmolLM2-360M  # required, real http(s).
quick_facts:                # required. Objective one-liners, >= 1 item.
  - Trained on ~4T tokens.
  - Edge-friendly.
my_experience:              # OPTIONAL. Projects / infra where you use it.
  - Distilled into the YAIkes on-device classifier.
quant_available: true       # required. Boolean.
kind: slm                   # OPTIONAL. slm (default) or decision.
decision_role: router       # OPTIONAL. classifier | router | judge | reward | guard (only with kind: decision).
```

Slug rule: `name.toLowerCase()`, non-alphanumeric runs → `-`, trimmed (`Qwen2.5-0.5B` → `qwen2-5-0-5b.yaml`). Full details in [CONTRIBUTING.md](CONTRIBUTING.md).

## 🔧 One-time GitHub setup

| Step | Where | Why |
|---|---|---|
| **A** | Settings → Pages → Source: **GitHub Actions** | `deploy.yml` can't publish without it. |
| **B** | Settings → Branches/rulesets → allow the intended writer (the curation agent) to push to `main` | The agent publishes validated catalog content directly. |
| **C** | Settings → Deploy keys → add the writer's **write** key; store the private half in Vault | The agent's direct push path. |

```bash
# C — generate the writer's write-scoped deploy key
ssh-keygen -t ed25519 -f my-small-slm-notes-deploy -N "" -C "curator-my-small-slm-notes"
# GitHub: Settings → Deploy keys → Add → paste .pub → ✅ Allow write access
vault kv put secret/my-small-slm-notes-deploy private_key=@my-small-slm-notes-deploy
rm my-small-slm-notes-deploy my-small-slm-notes-deploy.pub
```

## 🗂️ Layout

```
data/                          one <slug>.yaml per model (source of truth)
schema/model.schema.json       JSON Schema (draft 2020-12) for an entry
src/lib.mjs                    pure fns: bucketOf, slugify, dedup, grouping
scripts/hf-sync.mjs            HF-grounded writer — the agent's updater
scripts/models.manifest.json   which models + curated quick_facts/experience
scripts/build.mjs              YAML → dist/index.html + models.json
scripts/validate.mjs           the CI gate
test/                          node:test suites (lib + data integrity)
.github/workflows/             validate · deploy
```

## 📄 License

Code under [MIT](LICENSE). Model metadata is factual; every entry links its upstream HuggingFace source.

<div align="center"><sub>Curated by a human and <a href="#-how-it-stays-current">Claude</a> 🤖 · built statically · data updated directly on main.</sub></div>
