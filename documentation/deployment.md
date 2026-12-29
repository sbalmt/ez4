# EZ4: Deployment Overview

EZ4 deployments are designed to be straightforward: define your project, run the deployment command, review the changes, confirm the plan, and let EZ4 apply the infrastructure updates.

## Deploying a project

The usual deployment flow is:

```sh
npx ez4 deploy
```

If you use a project script, it is typically defined like this:

```json
{
  "scripts": {
    "deploy": "tsc && ez4 deploy"
  }
}
```

This command resolves the declared infrastructure, compares it with the last saved state, and applies the required changes. In the example script, `tsc` runs first to type-check the project.

If the project declares references, `ez4 deploy` also plans those projects, including nested references. All enabled projects are planned and reported before a single confirmation prompt. Projects with no changes are omitted from the execution unless `--force` is used.

## What happens during deployment

EZ4 follows this deployment lifecycle:

1. Load the root project, its references, the providers, and each project's last saved state.
2. Resolve the desired resource graph and the per-project infrastructure plans.
3. Show resource creations, updates, replacements, and deletions for every planned project.
4. Ask for confirmation if at least one project with changes has confirmation enabled.
5. Combine the affected project states into a scoped dependency graph and acquire all required deployment locks.
6. Execute the approved steps in dependency order.
7. Save each affected project's resulting state, print resource outputs, and report any warnings or errors.

This keeps deployments explicit and reviewable before any infrastructure is modified.

## Reviewing step

Before the actual update begins, EZ4 prints a clear summary of the resource changes. This gives you a chance to confirm that the deployment matches your intent.

Examples of planned actions include:

- Create new resources.
- Update existing configuration.
- Replace resources when necessary.
- Delete resources that are no longer part of the project.

If there are no meaningful changes, EZ4 will stop early and report that there are no updates to apply.

## Confirmation step

Deployments are intentionally safe by default. If confirmation is enabled for at least one affected project (the default), EZ4 pauses once and asks for approval before changing infrastructure.

This helps prevent accidental infrastructure changes when a project is being updated from a branch, local environment, or shared configuration.

## Execution step

Once the deployment is confirmed, EZ4 combines all affected projects into one scoped state graph. References between projects become deployment dependencies, so an imported resource is applied before a resource that depends on it.

The state engine applies steps in this order:

1. **Create, replace, and update:** Resources are processed in dependency levels. Independent steps in the same level can run concurrently, up to the lowest `deployOptions.maxConcurrency` configured among the affected projects (25 by default).
2. **Rollout:** Updated resources that completed run their provider-specific rollout handler.
3. **Cleanup:** After rollout completes, the provider can remove temporary or superseded artifacts.
4. **Delete:** Resources no longer present in the desired state are removed in reverse dependency order.

Rollout and cleanup are post-update hooks, so they run only when a resource was actually updated. For example, an AWS function update can publish and promote a new version during rollout, then remove older versions during cleanup. Providers that do not need those operations can make the hooks no-ops.

### Warnings during execution

Providers can report warnings when an operation is incomplete or cannot finish immediately. A warning is not treated as a deployment error: eligible dependent steps and subsequent rollout, cleanup, or deletion steps can continue. A warning during update, rollout, or cleanup marks the saved entry as partial, allowing a later deployment to recognize that its state is not final.

A deletion warning keeps the resource in the saved state so the deletion can be retried on a later deployment. This does not prevent other eligible deletion steps from running.

EZ4 saves the resulting state and prints resource outputs before reporting the accumulated warnings. If the deployment has no errors, it completes successfully after those warnings are shown. Errors have different behavior: they block dependent steps and cause the deployment command to fail after the resulting state is saved.

The deployment locks are released when execution finishes, including when an interrupt or error occurs.

## Deployment safety

EZ4 includes safeguards to keep deploys controlled:

- It checks the deployment plan before applying changes.
- It acquires exclusive locks for every affected project scope before applying the combined plan.
- It can require one manual confirmation for the complete deployment.
- It can force a deploy when needed with the `--force` flag.
- It preserves each project's state separately, in local files or remote provider storage.
- It stops dependent steps after a failed step and does not perform an automatic rollback.
- It reports warnings without stopping otherwise eligible steps.

Deployments can have side effects before a failure is reported. EZ4 saves the resulting state, including partial resource results, before surfacing accumulated warnings and operation errors so a later deploy can continue from the last known state. Removing a resource after a partial failure is skipped when a dependent operation failed.

## Useful deployment flags

Common deployment flags include:

- `--force`: Apply the deployment even when the plan appears to be unchanged.
- `--debug`: Show more detailed logs during the deployment process.
- `--branch`, `-b`: Override the deployment branch name for the project and its references.
- `--environment`, `-e`: Load an environment variables file before reading the project.
- `--project`, `-p`: Use a project configuration other than `ez4.project.js`.

## Summary

Deployment in EZ4 is built around a simple idea: your TypeScript project is the source of truth, and the deployment command turns that model into infrastructure changes safely and predictably.

The process is intentionally transparent: you review all affected project plans, confirm the combined operation, and let EZ4 apply dependency-ordered changes, rollouts, cleanup, and deletions.

## What's next

- [Quick start](./quick-start.md)
- [Configuration](./configuration.md)
- [Contracts overview](./contracts.md)
- [Listeners overview](./listeners.md)
- [Middlewares overview](./middlewares.md)
- [Architecture overview](./architecture.md)
- [Labels overview](./labels.md)
- [Philosophy](./philosophy.md)

## License

MIT License
