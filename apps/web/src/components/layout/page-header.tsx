type Props = {
  title: string
  description?: React.ReactNode
}

export function PageHeader({ title, description }: Props) {
  return (
    <div className="mb-6 space-y-1 sm:mb-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      {description && <p className="text-sm text-muted-foreground sm:text-base">{description}</p>}
    </div>
  )
}
