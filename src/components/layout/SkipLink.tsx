export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#contenu"
      className="visually-hidden focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:h-auto focus:w-auto focus:overflow-visible focus:rounded-md focus:bg-deep focus:px-4 focus:py-3 focus:text-on-brand focus:[clip:auto]"
    >
      {label}
    </a>
  )
}
