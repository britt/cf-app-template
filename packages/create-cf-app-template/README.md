# create-cf-app-template

Scaffolds a new project from [britt/cf-app-template](https://github.com/britt/cf-app-template).

```bash
npm create cf-app-template my-app
# or
bunx create-cf-app-template my-app
```

Downloads the template into `my-app`, strips this generator package out of the
copy, sets the root `package.json` `name` to a sanitized version of the target
directory name, and runs `bun install` (skip with `--no-install`). Pass
`--force` to scaffold into a non-empty directory.

`britt/cf-app-template` is currently a **private** GitHub repo, so downloading
requires a token with read access. Set `GIGET_AUTH` in the environment, e.g.
`GIGET_AUTH=$(gh auth token) npm create cf-app-template my-app`. Make the
source repo public before publishing this package if it should work for
people without repo access.
