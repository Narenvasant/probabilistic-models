---
hide:
  - navigation
---

# Graphical models

<p class="lead">A joint distribution over \(n\) boolean variables needs \(2^n\) parameters.
Graphical models tame that with independence: a Bayesian network writes the joint as a
product of small conditional distributions, one per node.</p>

\[
P(X_1, \ldots, X_n) = \prod_{v \in V} P\big(X_v \mid X_{\mathrm{Deps}(v)}\big)
\]

<div class="diagram">
--8<-- "assets/diagrams/bayesian-network.svg"
</div>

The user guide's example: whether a grasp succeeds decides where the object ends up and
the robot's mood; where it is decides its continuous position \((x, y)\), itself a
circuit. One call turns the whole network into a single circuit, with every query of the
[tractability table](circuits.md#which-question-needs-what) on it.

```python
bn = BayesianNetwork()
cpd_success = Root(distribution=SymbolicDistribution(variable=success, probabilities=...), bayesian_network=bn)
cpd_object_position = ConditionalProbabilityTable(bayesian_network=bn)
bn.add_edge(parent=cpd_success, child=cpd_object_position)
...
cpd_xy = ConditionalProbabilisticCircuit(bayesian_network=bn)    # P(x, y | position) is a circuit
bn.add_edge(parent=cpd_object_position, child=cpd_xy)

circuit = bn.to_probabilistic_circuit()
```

[Graphical models in the official docs](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/graphical_models.html){ .md-button }
