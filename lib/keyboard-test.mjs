export function isEditableTarget(target) {
  if (!target) return false;
  return Boolean(
    target.isContentEditable ||
    target.closest?.('input, textarea, select, button, [contenteditable="true"]'),
  );
}

export function suppressLayoutKeyEvent(event, layoutCodes) {
  if (!layoutCodes.includes(event.code)) return false;
  event.preventDefault();
  event.stopPropagation();
  return true;
}

export function applyKeyDown(event, testedCodes, layoutCodes) {
  if (event.repeat || event.isEditable || !layoutCodes.includes(event.code) || testedCodes.has(event.code)) {
    return testedCodes;
  }
  return new Set([...testedCodes, event.code]);
}

export function getTestedCount(testedCodes, layoutCodes) {
  let count = 0;
  for (const code of layoutCodes) if (testedCodes.has(code)) count += 1;
  return count;
}
