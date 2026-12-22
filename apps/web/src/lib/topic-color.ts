/** Stable hue per topic name, so each topic keeps its color everywhere. */
export function topicHue(name: string) {
  let hash = 0
  for (const ch of name.toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return hash % 360
}

export function topicColorStyle(name: string): React.CSSProperties {
  return { "--topic-hue": topicHue(name) } as React.CSSProperties
}
