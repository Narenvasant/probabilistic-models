---
hide:
  - navigation
---

# Causality

<p class="lead">The package does not stop at "what tends to happen". A causal circuit answers
<em>what happens if I do X</em> exactly, and the causal structure learned from the same data
says what to adjust for, or that no honest answer exists.</p>

<div class="grid cards" markdown>

-   :material-arrow-decision-outline:{ .lg .middle } __The full story: do(causality)__

    ---

    Causal circuits and causal graphs for robots, with a narrated overview video, the
    learner map, the robustness benchmark of 33,730 runs, and robots that diagnose their
    own failures.

    [:octicons-arrow-right-24: narenvasant.github.io/do-causality](https://narenvasant.github.io/do-causality/){ .md-button .md-button--primary }

</div>

## Seeing is not doing

<figure markdown>
<div class="video"><video controls preload="metadata" playsinline poster="https://narenvasant.github.io/do-causality/assets/videos/seeing_vs_doing.jpg"><source src="https://narenvasant.github.io/do-causality/assets/videos/seeing_vs_doing.mp4" type="video/mp4"></video></div>
<figcaption>Conditioning keeps a confounder's influence; intervening cuts it. The backdoor adjustment computes the effect from the data the robot already has.</figcaption>
</figure>

\[
P(y \mid do(x)) = \sum_z P(y \mid x, z)\, P(z)
\]

## In this package

- **`CausalCircuit`** wraps a fitted circuit. If the circuit is *support-deterministic* in
  the cause (every sum that splits on the cause keeps its values apart), the backdoor
  adjustment becomes a new circuit, and every question about the effect is one pass
  (after the compositional causal inference of Wang and Kwiatkowska, 2023).
- **`causal_structure`** learns the causal graph from data with ten learning algorithms,
  from PC and GES to DirectLiNGAM and CAM-UV, and chooses a valid adjustment set, a range
  of candidates, or a refusal with its reason, also when common causes are hidden.
- **Relational**: the groundings of relational circuits are causal circuits too, so the
  number of objects in a scene can be a cause.
- In CRAM's entity query language a causal query is `cause` and `causes_effect` on a
  query; see the [EQL causality guide](https://cram2.github.io/cognitive_robot_abstract_machine/).

## Faster in layers

Causal queries run in both [representations](representations.md) and give the same
answer to the last bit. In layers, the support-determinism check is up to 270× faster:

<div class="chart" data-chart="lines">
<script type="application/json">
{
  "series": ["support check, units", "support check, layers", "backdoor adjustment, units", "backdoor adjustment, layers"],
  "dashes": [[1, 0], [5, 3], [1, 0], [5, 3]],
  "x_title": "strata of the circuit",
  "y_title": "seconds",
  "x_log": true,
  "y_log": true,
  "x_values": [16, 64, 128, 256],
  "y_format": "~g",
  "note": "AMD EPYC 7662, from the package's causal reasoning chapter. Units: the rustworkx circuit; layers: the layered circuit.",
  "rows": [
    {"series": "support check, units", "x": 16, "value": 0.014, "label": "14 ms"},
    {"series": "support check, units", "x": 64, "value": 0.623, "label": "623 ms"},
    {"series": "support check, units", "x": 128, "value": 5.0, "label": "5.0 s"},
    {"series": "support check, units", "x": 256, "value": 41.4, "label": "41.4 s"},
    {"series": "support check, layers", "x": 16, "value": 0.004, "label": "4 ms"},
    {"series": "support check, layers", "x": 64, "value": 0.019, "label": "19 ms"},
    {"series": "support check, layers", "x": 128, "value": 0.044, "label": "44 ms"},
    {"series": "support check, layers", "x": 256, "value": 0.152, "label": "152 ms"},
    {"series": "backdoor adjustment, units", "x": 16, "value": 0.098, "label": "98 ms"},
    {"series": "backdoor adjustment, units", "x": 64, "value": 1.7, "label": "1.7 s"},
    {"series": "backdoor adjustment, units", "x": 128, "value": 9.0, "label": "9.0 s"},
    {"series": "backdoor adjustment, units", "x": 256, "value": 55.4, "label": "55.4 s"},
    {"series": "backdoor adjustment, layers", "x": 16, "value": 0.060, "label": "60 ms"},
    {"series": "backdoor adjustment, layers", "x": 64, "value": 0.8, "label": "0.8 s"},
    {"series": "backdoor adjustment, layers", "x": 128, "value": 5.5, "label": "5.5 s"},
    {"series": "backdoor adjustment, layers", "x": 256, "value": 41.8, "label": "41.8 s"}
  ]
}
</script>
</div>

[Causal reasoning in the official docs](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/causal_reasoning.html){ .md-button }
[The full story on do(causality)](https://narenvasant.github.io/do-causality/){ .md-button .md-button--primary }
