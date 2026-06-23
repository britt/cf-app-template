import type { Widget } from "@app/core"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

// Presentational component: takes already-loaded data and renders it. Keeping
// data fetching out of the component makes it trivial to unit-test and to show
// in Storybook with fixture data.
export function WidgetList({ widgets }: { widgets: Widget[] }) {
  if (widgets.length === 0) {
    return <p className="text-sm text-muted-foreground">No widgets yet. Create one above.</p>
  }

  return (
    <ul className="flex flex-col gap-3">
      {widgets.map((widget) => (
        <li key={widget.id}>
          <Card>
            <CardHeader>
              <CardTitle>{widget.name}</CardTitle>
              <CardDescription>{widget.slug}</CardDescription>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  )
}
