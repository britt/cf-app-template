import { describe, it, expect } from "vitest"
import { slugify } from "../slug"

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("My First Widget")).toBe("my-first-widget")
  })
  it("collapses runs of non-alphanumerics into a single hyphen", () => {
    expect(slugify("a  --  b!!!c")).toBe("a-b-c")
  })
  it("trims leading and trailing hyphens", () => {
    expect(slugify("  !Hello!  ")).toBe("hello")
  })
  it("returns an empty string when there are no alphanumerics", () => {
    expect(slugify("!!!")).toBe("")
  })
})
