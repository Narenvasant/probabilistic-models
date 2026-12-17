---
title: Home
hide:
  - navigation
  - toc
---

<div class="hero" markdown>

# probabilistic models

Exact answers to probabilistic questions, learned from data. A visual tour of
**krrood-probabilistic-models**, CRAM's package for probabilistic circuits: what it can
answer, how circuits make that tractable, how they are learned, and how they reason
about causes.

[Ask a question](queries.md){ .md-button .md-button--primary }
[What is a circuit?](circuits.md){ .md-button }
[Causality](causality.md){ .md-button }

</div>

<div class="stats">
  <div class="stat"><span class="value">9</span><span class="label">kinds of question: likelihoods to do()</span></div>
  <div class="stat"><span class="value">2</span><span class="label">circuit representations: a graph and layers of arrays</span></div>
  <div class="stat"><span class="value">3</span><span class="label">array backends: NumPy, JAX and PyTorch</span></div>
  <div class="stat"><span class="value">15</span><span class="label">ways to learn a circuit's structure from data</span></div>
  <div class="stat"><span class="value">exact</span><span class="label">answers, or a refusal: never a silent approximation</span></div>
</div>

## The package at a glance

<div class="diagram">
--8<-- "assets/diagrams/package-map.svg"
</div>

The package gives a clean, unifying interface to probabilistic models, *just like sklearn
does for classical machine learning models*: distributions, Bayesian networks and above
all **probabilistic circuits**, which answer marginal, conditional and causal questions
exactly, in time linear in their size.

```bash
pip install krrood-probabilistic-models            # or: pip install krrood
pip install "krrood-probabilistic-models[jax]"     # layered circuits on JAX
pip install "krrood-probabilistic-models[torch]"   # layered circuits on PyTorch
```

## Take the tour

<div class="grid cards" markdown>

-   :material-help-circle-outline:{ .lg .middle } __Queries__

    ---

    Likelihoods, probabilities of events, marginals, conditionals, moments, modes and
    samples, live on one model.

    [:octicons-arrow-right-24: Ask a question](queries.md)

-   :material-graph-outline:{ .lg .middle } __Circuits__

    ---

    Sums, products and leaves, and the three properties that decide which questions
    have exact answers.

    [:octicons-arrow-right-24: Circuits](circuits.md)

-   :material-layers-triple-outline:{ .lg .middle } __Representations__

    ---

    A graph of units to explore with, or layers of arrays to run fast on NumPy, JAX or
    PyTorch.

    [:octicons-arrow-right-24: Representations](representations.md)

-   :material-chart-bell-curve:{ .lg .middle } __Distributions__

    ---

    Gaussians and their truncations, uniforms, multinomials, integers and more, as the
    leaves of every circuit.

    [:octicons-arrow-right-24: Distributions](distributions.md)

-   :material-school-outline:{ .lg .middle } __Learning__

    ---

    Joint probability trees, LearnSPN, Strudel, cutset networks and more; expectation
    maximization and gradient descent.

    [:octicons-arrow-right-24: Learning](learning.md)

-   :material-sitemap-outline:{ .lg .middle } __Graphical models__

    ---

    Bayesian networks, and how they become circuits.

    [:octicons-arrow-right-24: Graphical models](graphical-models.md)

-   :material-shape-outline:{ .lg .middle } __Relational__

    ---

    Objects and their parts: one template for every exchangeable part, grounded per
    query.

    [:octicons-arrow-right-24: Relational](relational.md)

-   :material-arrow-decision-outline:{ .lg .middle } __Causality__

    ---

    `do()` on circuits, causal graphs learned from data, and a benchmark with known
    truth, told in full on [do(causality)](https://narenvasant.github.io/do-causality/).

    [:octicons-arrow-right-24: Causality](causality.md)

</div>

!!! info "About this site"
    A visual tour of the package, built from its
    [official documentation](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/intro.html),
    which has the full guides, proofs and API. The package is written by Tom Schierenbeck
    and contributors; see [Credits](credits.md).
