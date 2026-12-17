---
hide:
  - navigation
---

# Two representations

<p class="lead">The math of a circuit is one thing; storing it is another. The package keeps
two implementations of the same circuits, built for different jobs, and converts between
them.</p>

<div class="diagram">
--8<-- "assets/diagrams/representations.svg"
</div>

| implementation | built for |
|---|---|
| **rustworkx** | trying out new circuit structures, and understanding and developing new algorithms |
| **layered** | speed: answering queries, including truncation, conditioning and marginals, and learning parameters by gradient descent on any array backend |

## The graph of units

The rustworkx circuit follows the definition directly: one node object per unit. It is
easy to inspect (`plot_structure()`), to change, and to reason about, and every
algorithm is written once, in plain Python.

## The layered circuit

Modern hardware wants arrays. A layered circuit sorts the circuit topologically and
groups units of the same type into *layers*, so a whole layer is one array operation
instead of a Python loop.

<figure markdown>
![A layered circuit](assets/images/layered_example.png){ width="560" }
<figcaption>How similar operations are grouped into layers (figure from the package's documentation).</figcaption>
</figure>

- `LayeredProbabilisticCircuit` answers every query the rustworkx implementation answers,
  marginals and truncations included, on **NumPy**.
- The same layers run on **JAX** and **PyTorch** arrays, which compile the queries and let
  the parameters be learned by gradient descent or expectation maximization on a GPU.
- Causal queries run in either representation and give the same answers; in the layered
  one they are much faster (see [Causality](causality.md#faster-in-layers)).

[Representations in the official docs](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/layered_circuit.html){ .md-button }
