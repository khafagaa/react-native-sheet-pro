import {useEffect, useState} from 'react';
import {Keyboard, Platform} from 'react-native';

/**
 * How much of the sheet's window the keyboard covers. Measured against the
 * window's own height, so it is 0 where Android already resized the window.
 */
export const useKeyboardOverlap = (enabled: boolean, windowHeight: number) => {
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(
      ios ? 'keyboardWillShow' : 'keyboardDidShow',
      event => setKeyboardTop(event.endCoordinates.screenY),
    );
    const hide = Keyboard.addListener(
      ios ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardTop(null),
    );
    return () => {
      show.remove();
      hide.remove();
      setKeyboardTop(null);
    };
  }, [enabled]);

  return keyboardTop === null ? 0 : Math.max(0, windowHeight - keyboardTop);
};
