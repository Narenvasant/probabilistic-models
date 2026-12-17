---
hide:
  - navigation
---

# Probabilistic circuits

<p class="lead">A probabilistic circuit is a distribution written as a computational graph.
Its shape decides the cost of every question, and three simple properties decide which
questions have exact answers at all.</p>

## Sums, products and leaves

<div class="diagram">
--8<-- "assets/diagrams/circuit-example.svg"
</div>

A circuit over variables \(X\) is a directed acyclic graph with one root
(Choi, Vergari and Van den Broeck, 2020). Every node stands for a distribution:

\[
p_n(x) =
\begin{cases}
f_n(x) & n \text{ is a leaf (an input distribution, e.g. Gaussian or categorical)}\\
\prod_{c \in ch(n)} p_c(x) & n \text{ is a product}\\
\sum_{c \in ch(n)} \theta_{n,c}\, p_c(x) & n \text{ is a sum, with } \theta_{n,c} \ge 0,\ \textstyle\sum_c \theta_{n,c} = 1
\end{cases}
\]

Sums are mixtures, products factorize, and the size of a circuit is its number of edges.
Every query below is one or two passes through the graph, so its cost grows linearly with
that size.

```python
x, y = Continuous(name="x"), Continuous(name="y")
pc = ProbabilisticCircuit()
p_x = SumUnit(probabilistic_circuit=pc)
p_x.add_subcircuit(subcircuit=leaf(GaussianDistribution(variable=x, location=0, scale=1), pc), log_weight=np.log(0.3))
p_x.add_subcircuit(subcircuit=leaf(GaussianDistribution(variable=x, location=2, scale=1), pc), log_weight=np.log(0.7))
p_xy = ProductUnit(probabilistic_circuit=pc)
p_xy.add_subcircuit(subcircuit=p_x)
p_xy.add_subcircuit(subcircuit=leaf(GaussianDistribution(variable=y, location=1, scale=2), pc))
pc.plot_structure()
```

## The three properties

<div class="diagram">
--8<-- "assets/diagrams/properties.svg"
</div>

- **Decomposability** is the most important: a product's children share no variable, so
  an integral of the product is the product of the integrals. Without it, the integral of
  \(u(x)\,v(x)\) brings back the substitutions from calculus class.
- **Smoothness** is easy to ensure: a sum's children cover the same variables, so the
  integral keeps its probabilistic meaning.
- **Determinism**: a sum's children never overlap in their support. Only then is the
  mode found by replacing each sum by a maximum. With overlapping Gaussians it is not,
  and the package refuses.

## Which question needs what

<div class="diagram">
--8<-- "assets/diagrams/tractability.svg"
</div>

## Limits

- **Sum units are discrete latent variables.** A sum with a continuous latent variable,
  or infinitely many components, would need an intractable integral.
- **Decomposability forbids mixing variables**, such as a linear layer: a linear map of
  the variables needs a change of variables the circuit cannot express.

[Read the full chapter in the official docs](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/circuits.html){ .md-button }
