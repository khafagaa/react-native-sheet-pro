import {createContext, useContext} from 'react';
import {SafeAreaInsetsContext} from './optionalDependencies';

// True while the sheet is lifted above the keyboard
export const SheetKeyboardContext = createContext(false);

const NO_INSETS = {top: 0, right: 0, bottom: 0, left: 0};

/**
 * Safe area insets for the content of a sheet. `bottom` is 0 while
 * `avoidKeyboard` holds the sheet above the keyboard, which already covers it.
 * Needs react-native-safe-area-context and its provider; otherwise all are 0.
 */
export const useSheetInsets = () => {
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const aboveKeyboard = useContext(SheetKeyboardContext);
  return aboveKeyboard ? {...insets, bottom: 0} : insets;
};
