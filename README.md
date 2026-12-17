# Probabilistic models in CRAM

A visual tour of **krrood-probabilistic-models**, the probabilistic circuits package of
[CRAM](https://github.com/cram2/cognitive_robot_abstract_machine): what it can answer, how
circuits make that tractable, how they are learned, and how they reason about causes.

**→ [narenvasant.github.io/probabilistic-models](https://narenvasant.github.io/probabilistic-models/)**

[![Probabilistic models in CRAM](docs/assets/images/social.png)](https://narenvasant.github.io/probabilistic-models/)

The package is written by Tom Schierenbeck and contributors; its
[official documentation](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/intro.html)
has the full guides, proofs and API, and this site is built from it. The causal side is
told in full on [do(causality)](https://narenvasant.github.io/do-causality/).

## Building it

```bash
python -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs serve
```

| tool | what it does |
|---|---|
| `tools/compute_examples.py` | computes the charts' numbers with the package itself (`docs/assets/data/examples.json`) |
| `tools/make_diagrams.py` | draws the diagrams as theme-aware SVG |

Published by GitHub Actions on every push to `main`.
