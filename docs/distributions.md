---
hide:
  - navigation
---

# Distributions

<p class="lead">The leaves of every circuit. Each one answers the same questions as a whole
circuit (likelihood, probability, truncation, moments, mode, sampling), so circuits can
combine them freely.</p>

<div class="grid cards" markdown>

-   __Gaussian and truncated Gaussian__

    ---

    `GaussianDistribution`, `TruncatedGaussianDistribution`: conditioning a Gaussian on
    an interval gives a truncated one, in closed form.

-   __Uniform__

    ---

    `UniformDistribution` over an interval: the building block of Nyga distributions.

-   __Multinomial and symbolic__

    ---

    `SymbolicDistribution`, `MultinomialDistribution`: probabilities over named values,
    jointly over several symbolic variables.

-   __Integer and binomial__

    ---

    `IntegerDistribution`, `BinomialDistribution`: counts and other whole numbers.

-   __Dirac delta__

    ---

    `DiracDeltaDistribution`: a value that is known exactly.

-   __Multivariate Gaussian__

    ---

    Full-covariance Gaussians over several variables, and their truncations to boxes.

</div>

## Conditioning a Gaussian

<div class="chart" data-chart="truncation" data-source="examples"></div>

```python
distribution = GaussianDistribution(variable=x, location=0, scale=1)
evidence = SimpleEvent.from_data({x: closed(0.5, 2)}).as_composite_set()
conditional = distribution.truncated(event=evidence).distribution
mean = conditional.moment(order=VariableMap({x: 1}), center=VariableMap({x: 0}))[x]
```

Sampling, the likelihood, the cumulative distribution function and the moments of a
truncated Gaussian are computed in closed form; central moments are computed directly
rather than expanded into raw ones, which would cancel large, nearly equal numbers far
in the tails.

[Truncated Gaussians in the official docs](https://cram2.github.io/cognitive_robot_abstract_machine/probabilistic_model/truncated_gaussian.html){ .md-button }
