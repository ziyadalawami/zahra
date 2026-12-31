/**
 * Which keys a number field takes, by its `inputMode` (field review 2026-12-31). Digits are taken in
 * both scripts. A key with a longer name (Backspace, ArrowLeft) isn't text and always passes.
 */
const TYPED: Record<string, RegExp> = {
  numeric: /^[0-9٠-٩۰-۹]$/,
  decimal: /^[0-9٠-٩۰-۹.,٫٬]$/,
  tel: /^[0-9٠-٩۰-۹+ -]$/,
};

export function takesKey(inputMode: string, key: string): boolean {
  const typed = TYPED[inputMode];
  return !typed || [...key].length !== 1 || typed.test(key);
}
