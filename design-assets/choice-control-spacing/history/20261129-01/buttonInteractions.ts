/** Keep selection/callout suppression on UI controls, never on document content. */
export const BUTTON_CONTROL_SELECTOR = 'button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"], [data-button-control]'
const EDITABLE_SELECTOR = 'input:not([type="button"]):not([type="submit"]):not([type="reset"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [data-allow-selection]'

export function installButtonInteractionGuards(doc: Document = document) {
  const protectControl = (event: Event) => {
    const target = event.composedPath().find((node): node is Element => node instanceof Element)
    if (!target || target.closest(EDITABLE_SELECTOR) || !target.closest(BUTTON_CONTROL_SELECTOR)) return
    event.preventDefault()
  }
  for (const type of ['selectstart', 'contextmenu', 'dragstart']) doc.addEventListener(type, protectControl, true)
  return () => {
    for (const type of ['selectstart', 'contextmenu', 'dragstart']) doc.removeEventListener(type, protectControl, true)
  }
}
