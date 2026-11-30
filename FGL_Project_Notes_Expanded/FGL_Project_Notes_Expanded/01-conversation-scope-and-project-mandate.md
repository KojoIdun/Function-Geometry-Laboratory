# 01 | Conversation scope and project mandate
Source: P01–P08; all responses.

**Project name:** Function Geometry Laboratory (FGL), a working title proposed during the conversation. The goal is a reusable scientific environment for applying, implementing, visualizing and experimentally testing mathematics, rather than a collection of disconnected graphs or scripts.

The initiating problem was a height-distribution fitting example: why do different mean and standard-deviation guesses lie on a single equal-error contour? It developed into an investigation of how functions induce geometry, how invariants and symmetries can be studied, and how to build a reusable research environment around these relationships.

**User priorities:** effortless Desmos-like mathematical entry with live formatting; mathematically rigorous, independent verification; explicit engine contracts; a modular architecture; synchronized representations; practical instruments for discovering and testing relationships. The Gaussian animation is the first concrete use case. The user wants to begin building promptly but is concerned that sophisticated engines and their test systems require extensive mathematical understanding.

**Design status:** discussion and planning, with a standalone Gaussian animation and an unaudited prototype present in the conversation. No claim that the full laboratory, its verification framework or the research engine has been implemented. Estimates are work packages, not promised turn counts.

**Source policy:** These notes summarize the supplied conversation, including the source code of the animation where explicitly noted. Proposed enhancements and corrections are marked. Equations include English readings to support mathematical study. The notes are organized by subject rather than reproducing the conversation verbatim.

## The problem that the laboratory is meant to solve

The conversation started with an apparently small conceptual question and progressed through four levels of investigation. At the first level, a student wants to understand the meaning of a plot. At the second, they want to see the same phenomenon in another representation. At the third, they want to characterize the mechanism mathematically. At the fourth, they want to generalize the mechanism and investigate whether it appears in other models. FGL should make that progression possible without requiring a new custom program at each step.

```mermaid
flowchart LR
  A[Read an equation or graph] --> B[Construct executable mathematical objects]
  B --> C[Observe linked representations]
  C --> D[Manipulate and measure]
  D --> E[Formulate a conjecture]
  E --> F[Verify or find counterexamples]
  F --> C
```

### User requirements versus design choices

| Requirement explicitly expressed | Architectural response proposed by assistant |
|---|---|
| Desmos-like input and real-time formatting | Structured equation editor plus a typed compiler |
| See three representations move together | Shared experiment state and linked representation engine |
| Trust sophisticated mathematics | Independent mathematical verification framework, not just frontend tests |
| Make engines understandable and correct | Versioned mathematical contracts and acceptance evidence |
| Discover relationships rather than only view answers | Research instruments, comparison workflows and conjecture records |
| Begin building now without sacrificing correctness | Narrow end-to-end vertical slice before general engines |
| Preserve discussion for future runs | Individual versioned Markdown notes and a master index |

### Non-goals for the first release (proposed clarification)

The first release is not a universal computer algebra system, theorem prover, replica of the Desmos proprietary product, or a system capable of discovering arbitrary symmetries automatically. Its success is narrower: the user can express a simple supported model, declare parameters and an objective, calculate a verified contour, manipulate points on it, and watch all relevant representations update coherently. The interface must make assumptions and numerical limitations accessible without forcing every user to inspect implementation code.

### What counts as a useful result

A result is valuable when it can be traced back to an expression, a domain, a measurement, an algorithm, an experiment configuration and a verification report. A graph alone is not sufficient. A conjecture alone is not evidence. A passing test alone is not a proof. The software should make the transition between these objects explicit and save intermediate states so that a student or researcher can revisit how a conclusion arose.

The expanded notes preserve historical decisions while introducing proposed implementation details. These details are candidates for approval, not claims that the user already selected every design. The entire project should retain the ability to revise its assumptions in response to mathematical counterexamples and implementation evidence.
