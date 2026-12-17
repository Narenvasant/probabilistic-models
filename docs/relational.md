---
hide:
  - navigation
---

# Relational circuits

<p class="lead">A robot's world is made of objects with parts: a scene holds objects, a
molecule holds atoms. A relational circuit models a class together with its collections of
exchangeable parts, and grounds a circuit for each query.</p>

<div class="diagram">
--8<-- "assets/diagrams/relational.svg"
</div>

- **One template per collection.** The parts of a collection are exchangeable, so one
  fitted template stands for all of them, however many a scene holds.
- **Aggregation statistics** such as *how many objects are in the scene* link the class
  to its parts, and can be causes and effects of their own.
- **Grounding** builds the circuit of one query: one copy of the template per part the
  query names. How undetermined statistics are represented is a `GroundingMode`: kept
  out, sampled, or read exactly from the fitted circuit's own partition.
- **Learning** is configuration: `learning_method` for the class circuit and
  `part_learning_methods` per collection, keyed by entity query language attribute
  accesses; `StratifiedLearning` keeps every value of a cause under its own branch.
- **Sequences**: a relational template for hidden Markov models grounds one circuit per
  position and chains them.
- Queries are asked in CRAM's **entity query language**, and the same groundings answer
  causal queries: see [Causality](causality.md).
