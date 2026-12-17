---
hide:
  - navigation
---

# Credits

<p class="lead">krrood-probabilistic-models is part of
<a href="https://github.com/cram2/cognitive_robot_abstract_machine">CRAM</a>, the cognitive
robot abstract machine, developed at the <a href="https://ai.uni-bremen.de/">AICOR Institute
for Artificial Intelligence</a>, University of Bremen. This site is a visual tour of it; the
<a href="https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/intro.html">official
documentation</a> has the full guides, proofs and API.</p>

## Who wrote it

Commits to the package, in its current place and before it moved into `krrood`:

| author | commits | most of all |
|---|---|---|
| [Tom Schierenbeck](https://github.com/tomsch420) | about 380 | the package: circuits, layered circuits, learning, distributions |
| [Naren Vasantakumaar](https://github.com/Narenvasant) | about 125 | causal circuits and causal structure, relational causal reasoning |
| [David Prüser](https://github.com/davidprueser) | about 70 | distributions, circuits, relational circuits |
| LucaKro | about 20 | |
| [Abdelrhman Bassiouny](https://github.com/AbdelrhmanBassiouny) | about 17 | |
| skooma, MideDay, Jonas Dech, ErebosHB | | including the move into `krrood` |

The joint probability trees and Nyga distributions go back to Daniel Nyga's work.

## Citing it

```bibtex
@software{schierenbeck2024pm,
  author = {Schierenbeck, Tom},
  title = {probabilistic_model: A Python package for probabilistic models},
  url = {https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/intro.html},
  version = {7.1.0},
}
```

## About this site

- Built from the package's documentation; its numbers are computed with the package
  itself by
  [`tools/compute_examples.py`](https://github.com/Narenvasant/probabilistic-models/blob/main/tools/compute_examples.py),
  and its diagrams drawn by
  [`tools/make_diagrams.py`](https://github.com/Narenvasant/probabilistic-models/blob/main/tools/make_diagrams.py).
- The causal side is told in full on
  [do(causality)](https://narenvasant.github.io/do-causality/).
