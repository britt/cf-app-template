import { describe, expect, it } from "vitest"
import path from "node:path"
import { patchRootPackageJson, resolveTargetDir, sanitizePackageName } from "../scaffold.js"

describe("sanitizePackageName", () => {
  it("lowercases and hyphenates spaces", () => {
    expect(sanitizePackageName("My Cool App")).toBe("my-cool-app")
  })

  it("strips characters invalid in an npm package name", () => {
    expect(sanitizePackageName("Widget_Factory!!")).toBe("widget-factory")
  })

  it("trims leading and trailing separators", () => {
    expect(sanitizePackageName("--foo--")).toBe("foo")
  })

  it("falls back to a default when nothing survives sanitization", () => {
    expect(sanitizePackageName("???")).toBe("cf-app")
  })

  it("falls back to a default for an empty string", () => {
    expect(sanitizePackageName("   ")).toBe("cf-app")
  })
})

describe("resolveTargetDir", () => {
  it("resolves a relative arg against cwd", () => {
    const result = resolveTargetDir("/home/user", "my-app")
    expect(result).toEqual({ path: path.resolve("/home/user", "my-app"), name: "my-app" })
  })

  it("defaults to cf-app when no arg is given", () => {
    const result = resolveTargetDir("/home/user", undefined)
    expect(result).toEqual({ path: path.resolve("/home/user", "cf-app"), name: "cf-app" })
  })

  it("defaults to cf-app when the arg is blank", () => {
    const result = resolveTargetDir("/home/user", "   ")
    expect(result).toEqual({ path: path.resolve("/home/user", "cf-app"), name: "cf-app" })
  })

  it("resolves an absolute arg as-is", () => {
    const result = resolveTargetDir("/home/user", "/tmp/my-app")
    expect(result).toEqual({ path: "/tmp/my-app", name: "my-app" })
  })
})

describe("patchRootPackageJson", () => {
  it("replaces the name field and preserves other fields", () => {
    const input = JSON.stringify({ name: "app-template", version: "0.1.0", private: true })
    const output = patchRootPackageJson(input, "My New App")

    expect(JSON.parse(output)).toEqual({
      name: "my-new-app",
      version: "0.1.0",
      private: true,
    })
  })

  it("ends with a trailing newline", () => {
    const input = JSON.stringify({ name: "app-template" })
    expect(patchRootPackageJson(input, "foo").endsWith("\n")).toBe(true)
  })
})
