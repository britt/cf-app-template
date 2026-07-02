import path from "node:path"

const DEFAULT_DIR_NAME = "cf-app"

export function sanitizePackageName(rawName) {
  const slug = rawName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")

  return slug || DEFAULT_DIR_NAME
}

export function resolveTargetDir(cwd, arg) {
  const requested = arg && arg.trim().length > 0 ? arg.trim() : DEFAULT_DIR_NAME
  const targetPath = path.resolve(cwd, requested)

  return { path: targetPath, name: path.basename(targetPath) }
}

export function patchRootPackageJson(packageJsonText, projectName) {
  const pkg = JSON.parse(packageJsonText)
  pkg.name = sanitizePackageName(projectName)

  return JSON.stringify(pkg, null, 2) + "\n"
}
