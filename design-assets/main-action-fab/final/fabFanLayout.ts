/** Fan offsets use CSS coordinates: positive x is right, positive y is down. */
export function fabFanOffsets(
  rect: { left: number; top: number; width: number; height: number },
  viewport: { width: number; height: number },
  count: number,
  minTop = 16,
) {
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  const horizontal = centerX < viewport.width / 2 ? 1 : -1
  const above = centerY - minTop
  const below = viewport.height - 16 - centerY
  const vertical = above >= 118 || above >= below ? -1 : 1
  const step = count <= 1 ? 0 : (count === 2 ? Math.PI / 4 : Math.PI / 2 / (count - 1))
  const radius = count <= 2 ? 94 : Math.max(94, 62 / (2 * Math.sin(step / 2)))
  return Array.from({ length: count }, (_, index) => {
    const angle = count === 1 ? Math.PI / 4 : count === 2 ? Math.PI / 8 + index * step : index * step
    return { x: horizontal * Math.cos(angle) * radius, y: vertical * Math.sin(angle) * radius }
  })
}
