---
"@paymentchaos/core": patch
---

A plan now holds at most 10,000 deliveries. A `duplicate` or `concurrent` operator whose count would go past that, alone or together with earlier operators, fails with a configuration error (exit 2) that names the operator, the event and the planned size. Previously a very large count, such as `times: 50000000`, exhausted memory while planning.
