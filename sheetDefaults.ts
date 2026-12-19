export type SheetDefaults = {
  // Slide in, in milliseconds
  openDuration: number;
  // Slide out, in milliseconds
  closeDuration: number;
};

const defaults: SheetDefaults = {openDuration: 350, closeDuration: 300};

export const getSheetDefaults = (): Readonly<SheetDefaults> => defaults;

/**
 * Set the animation speed of every sheet in the app. Call it once at startup.
 * A sheet's own `openDuration` / `closeDuration` still wins. Takes effect the
 * next time a sheet is shown.
 */
export const setSheetDefaults = ({
  openDuration,
  closeDuration,
}: Partial<SheetDefaults>) => {
  if (openDuration !== undefined) defaults.openDuration = openDuration;
  if (closeDuration !== undefined) defaults.closeDuration = closeDuration;
};
