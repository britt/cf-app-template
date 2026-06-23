import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { WidgetList } from "./widget-list"

const meta = {
  title: "Widgets/WidgetList",
  component: WidgetList,
} satisfies Meta<typeof WidgetList>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  args: { widgets: [] },
}

export const WithWidgets: Story = {
  args: {
    widgets: [
      { id: "w_1", slug: "gadget", name: "Gadget", createdAt: 1, updatedAt: 1 },
      { id: "w_2", slug: "doohickey", name: "Doohickey", createdAt: 2, updatedAt: 2 },
    ],
  },
}
