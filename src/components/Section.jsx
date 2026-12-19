/**
 * Standard page section: anchor id for navigation/scroll-spy, tabIndex=-1
 * so navigateTo() can move focus here, consistent max-width and spacing.
 */
export default function Section({ id, labelledBy, className = '', children }) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={labelledBy}
      className={`relative mx-auto max-w-7xl px-5 py-24 sm:px-8 ${className}`}
    >
      {children}
    </section>
  )
}
