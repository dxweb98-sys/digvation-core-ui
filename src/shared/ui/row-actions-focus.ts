/**
 * Closes a row dialog and puts focus back on that row's ⋯ button (marked with
 * `data-row-actions={id}`). DDataTable renders each row twice — desktop table
 * and mobile card — so the visible button is used.
 */
export function closeAndRefocus(rowId: string | undefined, close: () => void) {
  close();
  if (!rowId) return;
  requestAnimationFrame(() => {
    const buttons = [...document.querySelectorAll<HTMLElement>(`[data-row-actions="${rowId}"]`)];
    // Without layout (tests), no button has an offsetParent: take the first.
    (buttons.find((button) => button.offsetParent !== null) ?? buttons[0])?.focus();
  });
}
