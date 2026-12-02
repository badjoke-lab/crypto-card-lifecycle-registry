# Merge and Deployment Policy

## Purpose

This document is the authorization policy for merging pull requests and
deploying this repository to production. It exists because AGENTS.md
rule 8 makes production mutation/deployment subject to the repository's
applicable authorization policy, and no such policy existed before this
document.

This policy defines which changes the delegated operator may merge
without per-pull-request approval from the repository owner, which
changes always require the owner's approval, and the verification that
must follow every merge. It does not relax any existing safety standard.

## Deployment model: merging is publishing

- The site is deployed by GitHub Pages through
  `.github/workflows/pages.yml`, which runs on every push to `main`.
- There is no staging environment. Merging a pull request into `main`
  deploys its contents to the production site
  (https://cclr.badjoke-lab.com/) as soon as the workflow completes.
- A merge is therefore a publication decision, not an internal step.
  The post-merge production verification in this policy is mandatory,
  not optional.

## Roles

- **Repository owner**: the account owner of `badjoke-lab`. The owner
  may merge anything and is the only role that can approve the
  owner-approval changes listed below.
- **Delegated operator**: the operator working under the owner's
  delegation, identifiable in this repository by the branch prefix
  `agent01/` and commits authored as `badjoke-lab-agent01`. The
  delegated operator may merge only within the scope and conditions
  defined in this policy.

## Changes the delegated operator may merge

When **all** conditions in the next section are met, the delegated
operator may merge pull requests containing only the following kinds of
changes, without asking for per-pull-request approval:

1. Canonical data additions and updates that follow `docs/SCOPE.md`,
   `docs/SCHEMA.md`, and the promotion gate in
   `docs/RECORD_GROWTH_POLICY.md`.
2. Additions of primary sources and evidence records supporting
   canonical records.
3. Bug fixes within the existing specification and design.
4. Broken-link repairs.
5. SEO improvements that stay within the existing policy and the
   checks enforced by CI.
6. Documentation updates that do not change any rule, gate, schema, or
   scope (recording decisions already made is allowed; making new
   rules is not).
7. Improvements to existing tests and validation that do not weaken,
   skip, or remove any existing check.

## Mandatory conditions for a delegated merge

Every condition below must hold. If any condition fails, the pull
request stays open and the blocker is reported instead of merged.

1. **Scope**: the diff contains only changes in the list above and
   matches the pull request's stated purpose. The full diff has been
   reviewed before merging.
2. **Promotion gate**: for canonical data changes, every item of the
   promotion gate in `docs/RECORD_GROWTH_POLICY.md` is satisfied, and
   the evidence follows that document's evidence hierarchy. Research
   and monitoring output under `data-staging/` is never promoted
   directly into canonical records (AGENTS.md rule 3).
3. **Current main**: the branch is up to date with the latest `main`
   before merging; if `main` advanced, the changes are re-checked
   against it.
4. **CI green**: every CI check triggered for the pull request
   (`validate.yml`, and `project-network-integrity.yml` when it
   applies) has completed successfully. CI must not be bypassed, and
   branch protection must not be circumvented.
5. **Consistency**: no duplicate records, no ID collisions, and no
   count inconsistencies. Canonical record counts (programs,
   providers, events, evidence, relations) before and after the change
   are recorded in the pull request.
6. **Boundaries preserved**: program, provider, relation, event, and
   evidence boundaries stay separate (AGENTS.md rules 4–5), and
   uncertainty is preserved rather than filled with inference
   (AGENTS.md rule 7).

## Mandatory post-merge production verification

Because merging deploys to production, the operator who merged must
complete all of the following and record the result on the pull
request:

1. Confirm the `pages.yml` deployment run for the merge commit
   completed successfully.
2. Fetch the live site and confirm the merged change is actually
   reflected (the changed records and pages, not only the homepage).
3. Reconcile the canonical record counts visible in the deployed data
   against the counts recorded in the pull request before merging.
4. If verification fails, say so on the pull request immediately.
   Corrections go through a new pull request under this same policy;
   there are no direct pushes to `main`. If a correction would delete
   canonical data, it falls under owner approval below.

## Changes that always require the owner's approval

The delegated operator must not merge the following, even if CI is
green. These are prepared as pull requests and left for the owner:

1. Changes to specification or schema: the substance of
   `docs/SCOPE.md`, `docs/SCHEMA.md`, identity rules, or status/type
   definitions.
2. Changes to this policy, to `docs/RECORD_GROWTH_POLICY.md`, or to
   `AGENTS.md` rules.
3. Deletion of canonical data (programs, providers, events, evidence,
   or relations).
4. Large design or feature changes: new page types, layout structure,
   or new public functionality.
5. Changes under `.github/workflows/`, repository settings, Pages
   settings, or any permission or security configuration.
6. Anything that creates a new cost, a contract, or an external
   commitment.

## Standards this policy does not change

- The promotion gate and evidence hierarchy in
  `docs/RECORD_GROWTH_POLICY.md`, including the ban on thin-count
  growth and the batch discipline for record growth.
- AGENTS.md rules 1–7, including the rule that canonical data is
  reviewed publication data.
- The cross-registry boundary: a card incident is not duplicated into
  another Ledger Series registry unless it changes the canonical
  lifecycle or state of an entity that registry genuinely covers.

## Effective date

This policy takes effect when the repository owner merges the pull
request that introduces it. Until then, production mutation/deployment
continues to require the owner's approval for each change.
