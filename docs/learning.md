---
hide:
  - navigation
---

# Learning circuits from data

<p class="lead">A circuit can be written by hand, but usually it is learned: its structure
(which sums, products and leaves) and its parameters (the weights and the leaves'
parameters). The package has fifteen ways to learn a structure, and expectation
maximization and gradient descent for the parameters, on three array backends.</p>

<div class="diagram">
--8<-- "assets/diagrams/learning-family.svg"
</div>

| method | what it does | from |
|---|---|---|
| **Joint probability trees** | split the data where the variables become purest, like a decision tree, with full distributions in the leaves | Nyga et al. |
| **LearnSPN** | split rows into clusters and columns into independent groups, recursively | Gens and Domingos, 2013 |
| **Soft LearnSPN** | LearnSPN with soft clusters | |
| **Cutset networks** | OR trees that condition on one variable per node | Rahman et al., 2014 |
| **Strudel** | greedy learning of smooth, deterministic and structured-decomposable circuits | Dang et al., 2020 |
| **Pruning and growing** | sparse circuits by pruning edges and growing new ones | Dang et al., 2022 |
| **Hidden Chow-Liu trees** | a Chow-Liu tree over latent states | Liu and Van den Broeck, 2021 |
| **Latent variable distillation** | latent states for hidden Chow-Liu trees, learned by a transformer | Liu et al., 2023 |
| **Region graphs and XPCs** | random partitions of the variables; extremely randomized circuits | Peharz et al., 2020; Di Mauro et al., 2021 |
| **Gaussian mixtures, StepMix** | a sum of products with a multivariate Gaussian leaf | scikit-learn, StepMix |
| **Nyga induction, kernel mixtures** | univariate deterministic mixtures of uniforms; one kernel per row | |
| **Progressive circuits** | one column per task, learned without forgetting | |

## Joint probability trees

<div class="diagram">
--8<-- "assets/diagrams/jpt.svg"
</div>

In 2020, Daniel Nyga asked what happens to a decision tree when features go missing.
Several partitions then become possible, so the tree must vote, and weighting the votes
by each partition's frequency, then giving each partition independent distributions over
the variables, turns the tree into a distribution. Learning is a modified C4.5 that
maximizes the information gained by each split. *Without knowing it, Daniel had forged a
robust, fast and scalable probabilistic circuit*: non-parametric, smooth, decomposable and
deterministic.

## Nyga distributions: no functional form needed

<div class="chart" data-chart="nyga" data-source="examples"></div>

The continuous leaves of a joint probability tree are **Nyga distributions**: as many
uniform pieces as the data need, each chosen to maximize the weighted log-likelihood, so
the shape is learned rather than assumed. It is deterministic, so even its mode is
exact.

```python
from krrood.probabilistic_models.learning.structure.nyga_induction import NygaInduction

distribution = NygaInduction(variable=Continuous(name="x"), minimum_samples_per_quantile=100).fit(data=dataset)
```

## Parameters

- **Expectation maximization** of a fixed structure, on NumPy, JAX (one compiled step per
  batch) and PyTorch (autograd).
- **Gradient descent** on JAX and PyTorch, with a loss that is any function of the circuit,
  mini-batches sized to the memory a step needs, and a convergence schedule.
- **Regularization**: probabilistic dropout (Peharz et al., 2020), and the data softening
  and entropy regularization of Liu and Van den Broeck (2021).

## Progressive circuits

<div class="diagram">
--8<-- "assets/diagrams/progressive.svg"
</div>

[Learning in the official docs](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/joint_probability_trees.html){ .md-button }
