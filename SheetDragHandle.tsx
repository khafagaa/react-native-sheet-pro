import React, {createContext, useContext, useLayoutEffect} from 'react';
import {StyleProp, View, ViewStyle} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';

type SheetDragContextValue = {
  // Pan gesture that moves the sheet, for the handle to attach
  handleGesture: ReturnType<typeof Gesture.Pan>;
  // Tells the sheet that a handle is mounted. Returns the cleanup.
  registerHandle: () => () => void;
};

export const SheetDragContext = createContext<SheetDragContextValue | null>(
  null,
);

export interface SheetDragHandleProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Wrap the sheet's header with this to drag the sheet from the header only.
 * While it is mounted, the rest of the sheet no longer drags, so a scroll view
 * in the content scrolls freely. Outside a sheet it renders a plain view.
 */
const SheetDragHandle = ({children, style}: SheetDragHandleProps) => {
  const drag = useContext(SheetDragContext);
  const registerHandle = drag?.registerHandle;

  useLayoutEffect(() => registerHandle?.(), [registerHandle]);

  // collapsable={false} keeps the native view the gesture attaches to on Android
  const handle = (
    <View collapsable={false} style={style}>
      {children}
    </View>
  );

  return drag ? (
    <GestureDetector gesture={drag.handleGesture}>{handle}</GestureDetector>
  ) : (
    handle
  );
};

export default SheetDragHandle;
