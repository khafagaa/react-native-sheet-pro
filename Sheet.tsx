import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {Modal, Pressable, useWindowDimensions} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolate,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {BlurView} from './optionalDependencies';
import {SheetDragContext} from './SheetDragHandle';
import {getSheetDefaults} from './sheetDefaults';
import {styles} from './styles';
import {SheetRef} from './types';
import {useKeyboardOverlap} from './useKeyboardOverlap';
import {SheetKeyboardContext} from './useSheetInsets';

// A drag closes the sheet past this distance, or when released faster than this
const CLOSE_DISTANCE = 150;
const CLOSE_VELOCITY = 800;

type SheetProps = {
  children?: React.ReactNode;
  onHide?: () => void;
};

const Sheet = forwardRef<SheetRef, SheetProps>(({children, onHide}, ref) => {
  //* Local State
  const {height} = useWindowDimensions();
  const [visible, setVisible] = useState(false);
  const [disableClose, setDisableClose] = useState(false);
  const [showBlur, setShowBlur] = useState(false);
  const [handleCount, setHandleCount] = useState(0);
  // True from show() until the first hide, so onHide runs once per opening
  const isOpen = useRef(false);
  // True while hide() slides the sheet out, so a second tap cannot restart it
  const isHiding = useRef(false);
  const animated = useRef(false);
  const closeDuration = useRef(0);
  const [avoidKeyboard, setAvoidKeyboard] = useState(false);
  const [layoutHeight, setLayoutHeight] = useState(height);
  const keyboardOverlap = useKeyboardOverlap(
    visible && avoidKeyboard,
    layoutHeight,
  );

  //* Gesture and Animation Variables
  let translateY = useSharedValue(0);
  const context = useSharedValue({y: 0});
  const disableCloseShared = useSharedValue(false);
  const contentOpacity = useSharedValue(0);
  // Set while the sheet slides out, so a touch cannot drag it back
  const isClosing = useSharedValue(false);

  //* Snap points configuration as shared values
  const snapClosed = useSharedValue(height);
  const snapOpen = useSharedValue(0);
  const snapThreshold = useSharedValue(Math.min(height * 0.3, CLOSE_DISTANCE));

  // Follow rotation and window resizing
  useEffect(() => {
    snapClosed.value = height;
    snapThreshold.value = Math.min(height * 0.3, CLOSE_DISTANCE);
  }, [height, snapClosed, snapThreshold]);

  //* Stable callback functions
  const hideSheet = useCallback(() => {
    if (!isOpen.current) return;
    isOpen.current = false;
    isHiding.current = false;
    // eslint-disable-next-line react-compiler/react-compiler
    contentOpacity.value = 0;
    setShowBlur(false);
    setVisible(false);
    onHide?.();
  }, [onHide, contentOpacity]);

  const closeModal = useCallback(() => {
    if (!isOpen.current || isHiding.current) return;
    if (!animated.current) {
      hideSheet();
      return;
    }
    isHiding.current = true;
    isClosing.value = true;
    translateY.value = withTiming(
      snapClosed.value,
      // Mirrors the opening. The slide covers the whole screen, so a slow start
      // keeps a short sheet in view for most of it.
      {duration: closeDuration.current, easing: Easing.in(Easing.cubic)},
      finished => {
        'worklet';
        if (finished) {
          runOnJS(hideSheet)();
        }
      },
    );
  }, [hideSheet, isClosing, translateY, snapClosed]);

  //* Enhanced gesture handler with proper snap points using new Gesture API
  // A gesture can only be attached to one view, so the sheet and the drag
  // handle each get their own
  const createPanGesture = (enabled: boolean) =>
    Gesture.Pan()
      .enabled(enabled)
      .onStart(() => {
        'worklet';
        // Store the starting position when gesture begins
        context.value = {y: translateY.value};
      })
      .onUpdate(event => {
        'worklet';
        if (disableCloseShared.value || isClosing.value) return;

        // Allow dragging in both directions but with constraints
        const newTranslateY = context.value.y + event.translationY;

        if (newTranslateY < 0) {
          // Add resistance when trying to drag above
          translateY.value = newTranslateY * 0.1;
        } else {
          translateY.value = newTranslateY;
        }
      })
      .onEnd(event => {
        'worklet';
        if (isClosing.value) return;
        if (disableCloseShared.value) {
          translateY.value = withSpring(snapOpen.value, {
            damping: 10,
            stiffness: 500,
          });
          return;
        }

        const {velocityY} = event;
        const finalPosition = translateY.value + velocityY * 0.1;
        if (finalPosition > snapThreshold.value || velocityY > CLOSE_VELOCITY) {
          // Carry on at the finger's speed: this curve starts at
          // 2 * distance / duration
          const distance = snapClosed.value - translateY.value;
          const duration =
            velocityY > 0
              ? Math.min(Math.max((2000 * distance) / velocityY, 150), 300)
              : 300;
          isClosing.value = true;
          translateY.value = withTiming(
            snapClosed.value,
            {duration, easing: Easing.out(Easing.quad)},
            finished => {
              'worklet';
              if (finished) {
                runOnJS(hideSheet)();
              }
            },
          );
        } else {
          translateY.value = withSpring(snapOpen.value, {
            damping: 45,
            stiffness: 500,
          });
        }
      });

  const hasHandle = handleCount > 0;
  const panGesture = createPanGesture(!disableClose && !hasHandle);
  const handleGesture = createPanGesture(!disableClose && hasHandle);

  const registerHandle = useCallback(() => {
    setHandleCount(count => count + 1);
    return () => setHandleCount(count => count - 1);
  }, []);

  //* Animated styles with backdrop opacity
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{translateY: translateY.value}],
      opacity: contentOpacity.value,
    };
  });

  const backdropStyle = useAnimatedStyle(() => {
    const opacityValue = interpolate(
      translateY.value,
      [0, snapClosed.value],
      [0.5, 0],
      Extrapolate.CLAMP,
    );

    return {
      opacity: opacityValue,
    };
  });

  //* Ref Imperative Functions
  useImperativeHandle(
    ref,
    () => ({
      show: props => {
        const shouldDisableClose = !!props?.disablePanGestureHandler;
        setDisableClose(shouldDisableClose);
        disableCloseShared.value = shouldDisableClose;
        setShowBlur(!!props?.blur);

        setAvoidKeyboard(!!props?.avoidKeyboard);
        animated.current = !!props?.animated;
        const defaults = getSheetDefaults();
        closeDuration.current = props?.closeDuration ?? defaults.closeDuration;

        const slideIn = animated.current && !isOpen.current;
        isClosing.value = false;
        isHiding.current = false;
        isOpen.current = true;
        if (slideIn) {
          // Start off-screen; the delay lets the modal mount first
          translateY.value = snapClosed.value;
          translateY.value = withDelay(
            50,
            withTiming(snapOpen.value, {
              duration: props?.openDuration ?? defaults.openDuration,
              // Fast start, soft landing
              easing: Easing.out(Easing.cubic),
            }),
          );
        } else {
          translateY.value = snapOpen.value;
        }
        setVisible(true);
        contentOpacity.value = withDelay(50, withTiming(1, {duration: 1}));
        // contentOpacity.value = withDelay(100, withTiming(1, {duration: 1}));
      },
      hide: closeModal,
    }),
    [
      closeModal,
      disableCloseShared,
      isClosing,
      snapClosed,
      snapOpen,
      translateY,
      contentOpacity,
    ],
  );

  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={visible}
      onRequestClose={() => !disableClose && closeModal()}
      statusBarTranslucent>
      <GestureHandlerRootView
        style={styles.overlay}
        onLayout={event => setLayoutHeight(event.nativeEvent.layout.height)}>
        {/* Blur or Animated backdrop */}
        {showBlur && BlurView ? (
          <BlurView
            style={styles.blurBackdrop}
            blurType={'dark'}
            blurAmount={1}
          />
        ) : (
          <Animated.View style={[styles.backdrop, backdropStyle]} />
        )}

        {/* Backdrop pressable */}
        <Pressable
          style={styles.backdropPressable}
          onPress={() => !disableClose && closeModal()}
        />

        {/* Sheet container */}
        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              styles.contentWrapper,
              animatedStyle,
              {paddingBottom: keyboardOverlap},
            ]}
            pointerEvents="box-none">
            <SheetDragContext.Provider value={{handleGesture, registerHandle}}>
              <SheetKeyboardContext.Provider value={keyboardOverlap > 0}>
                {children}
              </SheetKeyboardContext.Provider>
            </SheetDragContext.Provider>
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
});

export default Sheet;
