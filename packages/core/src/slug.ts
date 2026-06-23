/**
 * Derive a kebab-case slug from a free-text name. Lowercases, replaces every
 * run of non-alphanumeric characters with a single hyphen, and trims leading
 * and trailing hyphens. Returns "" when the input has no alphanumerics —
 * `widgetInputSchema` rejects such names up front so an empty slug is never
 * persisted.
 */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
