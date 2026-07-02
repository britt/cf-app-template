#!/usr/bin/env node
import { downloadTemplate } from "giget"
import { readFile, rm, writeFile } from "node:fs/promises"
import { spawnSync } from "node:child_process"
import path from "node:path"
import { patchRootPackageJson, resolveTargetDir } from "./scaffold.js"

const TEMPLATE_SOURCE = "github:britt/cf-app-template"

async function main() {
  const [rawArg, ...flags] = process.argv.slice(2)
  const force = flags.includes("--force")
  const skipInstall = flags.includes("--no-install")

  const { path: targetDir, name: dirName } = resolveTargetDir(process.cwd(), rawArg)

  console.log(`Scaffolding cf-app-template into ${targetDir}...`)
  await downloadTemplate(TEMPLATE_SOURCE, { dir: targetDir, force, install: false })

  // The generator itself has no place inside a freshly scaffolded app.
  await rm(path.join(targetDir, "packages/create-cf-app-template"), {
    recursive: true,
    force: true,
  })

  const pkgPath = path.join(targetDir, "package.json")
  const pkgText = await readFile(pkgPath, "utf8")
  await writeFile(pkgPath, patchRootPackageJson(pkgText, dirName))

  if (!skipInstall) {
    console.log("Installing dependencies with bun...")
    const result = spawnSync("bun", ["install"], { cwd: targetDir, stdio: "inherit" })
    if (result.status !== 0) {
      console.warn("bun install failed — run it manually inside the project directory.")
    }
  }

  console.log("\nDone! Next steps:")
  console.log(`  cd ${path.relative(process.cwd(), targetDir) || "."}`)
  if (skipInstall) console.log("  bun install")
  console.log("  bun run dev")
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
