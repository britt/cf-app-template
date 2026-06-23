import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { WidgetList } from "../widget-list"
import type { Widget } from "@app/core"

const widget = (over: Partial<Widget> = {}): Widget => ({
  id: "w_1",
  slug: "gadget",
  name: "Gadget",
  createdAt: 1,
  updatedAt: 1,
  ...over,
})

describe("WidgetList", () => {
  it("shows an empty state when there are no widgets", () => {
    render(<WidgetList widgets={[]} />)
    expect(screen.getByText(/no widgets yet/i)).toBeInTheDocument()
  })

  it("renders a card per widget with its name and slug", () => {
    render(<WidgetList widgets={[widget(), widget({ id: "w_2", slug: "thing", name: "Thing" })]} />)
    expect(screen.getByText("Gadget")).toBeInTheDocument()
    expect(screen.getByText("gadget")).toBeInTheDocument()
    expect(screen.getByText("Thing")).toBeInTheDocument()
    expect(screen.getByText("thing")).toBeInTheDocument()
  })
})
