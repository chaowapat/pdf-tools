---
description: Execute the implementation plan
---

Execute all tasks from the task breakdown and build the feature according to the plan.

**What will happen:**
1. Validate prerequisites (constitution, spec, plan, tasks)
2. Parse task breakdown from `tasks.md`
3. Execute tasks in order, respecting dependencies
4. Follow test-driven development if specified
5. Provide progress updates

**Requirements before running:**
- Constitution must exist in `.specify/memory/constitution.md`
- Specification must exist in `specs/XXX-feature-name/spec.md`
- Plan must exist in `specs/XXX-feature-name/plan.md`
- Tasks must exist in `specs/XXX-feature-name/tasks.md`
- Required development tools must be installed (npm, node, etc.)

**Note:** Run `/speckit.tasks` first to create the task breakdown before implementing.
