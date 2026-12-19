import {
  registerSheetShowListener,
  showSheet,
} from '@khafagaa/react-native-sheet-pro';

let locked = false;

export const setLocked = (value: boolean) => {
  locked = value;
};

// SheetHandler asks this before it shows a sheet, and skips the sheet on true.
// It then sets the key back to false, so with a plain storage such as MMKV only
// the next sheet is blocked. Ignoring `set` keeps the lock on until setLocked.
export const lockStorage = { getBoolean: () => locked, set: () => {} };

// showSheet does not say whether it was blocked, but the listener only runs
// when a sheet really opens
export const tryToOpen = (type: string, props?: object) => {
  let opened = false;
  const off = registerSheetShowListener(() => {
    opened = true;
  });
  showSheet({ type, props });
  off();
  return opened;
};
