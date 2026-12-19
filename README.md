# Sheet Library

A flexible, reusable sheet/modal library for React Native. Supports bottom sheets, middle popups, and top toasts. **Position your sheet content anywhere** — top, center, or bottom — using `justifyContent` in your component styles.

**[Try it in your browser with Expo Snack](https://snack.expo.dev/?name=Sheet%20Pro%20demo&platform=web&sdkVersion=57.0.0&supportedPlatforms=web&dependencies=%40khafagaa%2Freact-native-sheet-pro%2Creact-native-gesture-handler%2Creact-native-reanimated%2Creact-native-worklets%2Creact-native-safe-area-context&files=%7B%22App.tsx%22%3A%7B%22type%22%3A%22CODE%22%2C%22url%22%3A%22https%3A%2F%2Fraw.githubusercontent.com%2Fkhafagaa%2Freact-native-sheet-pro%2Fmain%2Fdocs%2Fsnack%2FApp.tsx%22%7D%2C%22PropsTab.tsx%22%3A%7B%22type%22%3A%22CODE%22%2C%22url%22%3A%22https%3A%2F%2Fraw.githubusercontent.com%2Fkhafagaa%2Freact-native-sheet-pro%2Fmain%2Fdocs%2Fsnack%2FPropsTab.tsx%22%7D%2C%22sheets.tsx%22%3A%7B%22type%22%3A%22CODE%22%2C%22url%22%3A%22https%3A%2F%2Fraw.githubusercontent.com%2Fkhafagaa%2Freact-native-sheet-pro%2Fmain%2Fdocs%2Fsnack%2Fsheets.tsx%22%7D%2C%22lock.ts%22%3A%7B%22type%22%3A%22CODE%22%2C%22url%22%3A%22https%3A%2F%2Fraw.githubusercontent.com%2Fkhafagaa%2Freact-native-sheet-pro%2Fmain%2Fdocs%2Fsnack%2Flock.ts%22%7D%7D)**: every sheet type and every prop, with nothing to install.

<img src="https://raw.githubusercontent.com/khafagaa/react-native-sheet-pro/main/docs/images/demo.gif" width="300" alt="Sheets opening, closing by drag, scrolling, and a locked sheet blocking a second one" />

## Installation

```bash
npm install @khafagaa/react-native-sheet-pro
```

OR

```bash
yarn add @khafagaa/react-native-sheet-pro
```

### Dependencies

Your React Native app must install these itself. They are optional peer dependencies, so npm and yarn neither add them nor warn when one is missing:

```bash
# npm
npm install react-native-gesture-handler react-native-reanimated

# or yarn
yarn add react-native-gesture-handler react-native-reanimated
```

Add these only for the features that use them:

- `@react-native-community/blur` for `blur: true`. Without it the plain dark backdrop is used.
- `react-native-safe-area-context` for `useSheetInsets`. Without it the insets are 0.

### React Native & Reanimated Compatibility

| React Native      | Reanimated | Worklets | Babel plugin                     |
| ----------------- | ---------- | -------- | -------------------------------- |
| **0.74** (Legacy) | 3.x        | —        | `react-native-reanimated/plugin` |
| **0.78–0.82**     | 4.1.x      | 0.5.x    | `react-native-worklets/plugin`   |
| **0.80–0.84**     | 4.2.x      | 0.7.x    | `react-native-worklets/plugin`   |

**RN 0.74:** Use Reanimated 3.x. No `react-native-worklets` needed. Use `react-native-reanimated/plugin` in Babel.

**RN 0.78–0.82 (e.g. 0.79):** Use Reanimated 4.1.x + Worklets 0.5.x:

```bash
yarn add react-native-reanimated@^4.1.0 react-native-worklets@^0.5.0
```

**RN 0.80+:** Use Reanimated 4.2.x + Worklets 0.7.x:

```bash
yarn add react-native-reanimated@^4.2.0 react-native-worklets@^0.7.0
```

For Reanimated 4.x, add the worklets plugin to `babel.config.js` (as a separate plugin, not inside module-resolver):

```javascript
plugins: [
  'react-native-worklets/plugin',
  // ... other plugins like module-resolver
];
```

## Quick Start

### 1. Define Your Enums

```typescript
// enums.ts
export enum SheetEnums {
  ALERT = 'Alert',
  CONFIRM = 'Confirm',
  TOAST = 'Toast',
}
```

### 2. Create Your Sheet Components

```typescript
// sheets/AlertSheet.tsx
const AlertSheet = ({title, message, onClose}) => (
  <View style={styles.container}>
    <Text>{title}</Text>
    <Text>{message}</Text>
    <Button title="Close" onPress={onClose} />
  </View>
);
```

### 3. Set Up in App

```typescript
import {SheetHandler, SheetHandlerRef} from '@khafagaa/react-native-sheet-pro';

<SheetHandler
  ref={SheetHandlerRef}
  sheetEnums={SheetEnums}
  sheetComponents={{
    [SheetEnums.ALERT]: AlertSheet,
    [SheetEnums.CONFIRM]: ConfirmSheet,
  }}
  defaultSheetConfig={{
    [SheetEnums.ALERT]: {disablePan: false, blur: true},
    [SheetEnums.CONFIRM]: {disablePan: true, blur: true},
  }}
/>;
```

### 4. Show Sheets

```typescript
import {showSheet, hideSheet} from '@khafagaa/react-native-sheet-pro';

// Show
showSheet({
  type: SheetEnums.ALERT,
  props: {
    title: 'Hello',
    message: 'World',
    onClose: () => hideSheet(),
  },
});

// Hide
hideSheet();
```

## Position Examples

You can place sheet content anywhere on the screen by using `justifyContent` in your component's container style. Here are three sample components for each position:

### 1. Top Sheet (`flex-start`)

Content anchored at the top of the modal. Ideal for banners, notifications, or top-aligned actions.

```tsx
// TopSheetExample.tsx
import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {hideSheet} from '@khafagaa/react-native-sheet-pro';

const TopSheetExample = () => (
  <SafeAreaView style={styles.container}>
    <View style={styles.content}>
      <Text style={styles.title}>Top Sheet</Text>
      <Text style={styles.subtitle}>Content at flex-start</Text>
      <TouchableOpacity onPress={() => hideSheet()}>
        <Text style={styles.button}>Close</Text>
      </TouchableOpacity>
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start', // ← Top position
    alignItems: 'center',
    paddingTop: 48,
  },
  content: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    minWidth: 280,
    alignItems: 'center',
  },
  title: {fontSize: 18, fontWeight: '600', marginBottom: 8},
  subtitle: {fontSize: 14, color: '#666', marginBottom: 16},
  button: {fontSize: 16, color: '#007AFF', fontWeight: '500'},
});
```

![Top Sheet](docs/images/top-sheet.png)

---

### 2. Center Sheet (`center`)

Content centered in the modal. Ideal for dialogs, confirmations, or alerts.

```tsx
// CenterSheetExample.tsx
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {hideSheet} from '@khafagaa/react-native-sheet-pro';

const CenterSheetExample = () => (
  <View style={styles.container}>
    <View style={styles.content}>
      <Text style={styles.title}>Center Sheet</Text>
      <Text style={styles.subtitle}>Content at center</Text>
      <TouchableOpacity onPress={() => hideSheet()}>
        <Text style={styles.button}>Close</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center', // ← Center position
    alignItems: 'center',
  },
  content: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    minWidth: 280,
    alignItems: 'center',
  },
  title: {fontSize: 18, fontWeight: '600', marginBottom: 8},
  subtitle: {fontSize: 14, color: '#666', marginBottom: 16},
  button: {fontSize: 16, color: '#007AFF', fontWeight: '500'},
});
```

![Center Sheet](docs/images/center-sheet.png)

---

### 3. Bottom Sheet (`flex-end`)

Content anchored at the bottom. Ideal for action sheets, toasts, or bottom-anchored content.

```tsx
// BottomSheetExample.tsx
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {hideSheet} from '@khafagaa/react-native-sheet-pro';

const BottomSheetExample = () => (
  <View style={styles.container}>
    <View style={styles.content}>
      <Text style={styles.title}>Bottom Sheet</Text>
      <Text style={styles.subtitle}>Content at flex-end</Text>
      <TouchableOpacity onPress={() => hideSheet()}>
        <Text style={styles.button}>Close</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end', // ← Bottom position
  },
  content: {
    backgroundColor: 'white',
    padding: 44,
    borderRadius: 16,
    minWidth: 280,
    alignItems: 'center',
  },
  title: {fontSize: 18, fontWeight: '600', marginBottom: 8},
  subtitle: {fontSize: 14, color: '#666', marginBottom: 16},
  button: {fontSize: 16, color: '#007AFF', fontWeight: '500'},
});
```

![Bottom Sheet](docs/images/bottom-sheet.png)

---

### Registering all three

In this project, the sheet setup lives in **`App.tsx`** → **`AppWrapper`** → **`BottomSheetWrapper`**. Add the position examples (Top, Center, Bottom) to your `SheetHandler` in `BottomSheetWrapper`:

```tsx
import {
  SheetHandler,
  SheetHandlerRef,
  TopSheetExample,
  CenterSheetExample,
  BottomSheetExample,
} from '@khafagaa/react-native-sheet-pro';

enum SheetEnums {
  TOP = 'Top',
  CENTER = 'Center',
  BOTTOM = 'Bottom',
}

<SheetHandler
  ref={SheetHandlerRef}
  sheetEnums={SheetEnums}
  sheetComponents={{
    [SheetEnums.TOP]: TopSheetExample,
    [SheetEnums.CENTER]: CenterSheetExample,
    [SheetEnums.BOTTOM]: BottomSheetExample,
  }}
/>;
```

## Pause Functionality

The pause feature lets you **block the next sheet from showing** when needed. Use it when another part of your app needs to prevent sheets from appearing (e.g. during navigation, transitions, or critical flows).

### Purpose

- **Navigation**: Block sheets during screen transitions
- **Critical UI**: Prevent sheets when another overlay or flow is active
- **Flow control**: Temporarily suppress sheet display in specific scenarios

### How it works

1. Set the pause flag **before** the sheet would normally show
2. The next `showSheet()` call is **blocked** and the flag is cleared
3. Later `showSheet()` calls work as usual

### Setup

Pass `storageHelper` and `pauseStorageKey` to `SheetHandler`:

```tsx
import {appStorage} from '@helpers/mmkv';
import {AppStorageEnums} from '@constants/enums';

<SheetHandler
  storageHelper={{
    getBoolean: (key: string) => appStorage.getBoolean(key) ?? false,
    set: (key: string, value: boolean) => appStorage.set(key, value),
  }}
  pauseStorageKey={AppStorageEnums.PAUSE_ALL_BOTTOM_SHEET}
  // ... other props
/>;
```

### Usage

**To block the next sheet:**

```tsx
import {appStorage} from '@helpers/mmkv';
import {AppStorageEnums} from '@constants/enums';

// Before navigation or when you want to block the next sheet
appStorage.set(AppStorageEnums.PAUSE_ALL_BOTTOM_SHEET, true);
navigation.navigate('SomeScreen');
```

**Example: block during navigation**

```tsx
const onNavigateAway = () => {
  appStorage.set(AppStorageEnums.PAUSE_ALL_BOTTOM_SHEET, true);
  navigation.navigate('OtherScreen');
};
```

If a sheet tries to show right before or during this navigation, it will be blocked and the flag will be cleared automatically.

## Benefits of `sheetEnums`

The `sheetEnums` prop enables validation that helps catch configuration errors early:

1. **Missing component check** — The library compares `sheetEnums` with `sheetComponents`. If an enum value has no matching component, an **alert** is shown listing the missing ones (e.g. "No component provided for sheet enum: AlertSheet").

2. **Wrong type at runtime** — If you call `showSheet({ type: 'UnknownType' })` with a type that has no component, a **toast** appears: "No component found for sheet type" instead of a blank or broken sheet.

![Sheet Warning - Missing Component](docs/images/sheet-warning-missing-component.png)

![No component found - Toast](docs/images/sheet-no-component-toast.png)

## API Reference

### SheetHandler Props

| Prop                 | Type                     | Required | Description                                                                           |
| -------------------- | ------------------------ | -------- | ------------------------------------------------------------------------------------- |
| `sheetEnums`         | `Record<string, T>`      | ✅       | Your enum object. Used to validate `sheetComponents` and surface missing/wrong types. |
| `sheetComponents`    | `Record<T, Component>`   | ✅       | Mapping of enum to components                                                         |
| `defaultSheetConfig` | `Record<T, SheetConfig>` | ❌       | Default config per sheet                                                              |
| `animated`           | `boolean`                | ❌       | Slide every sheet in and out (default: false)                                         |
| `openDuration`       | `number`                 | ❌       | Slide-in time of every sheet in ms (default: 350)                                     |
| `closeDuration`      | `number`                 | ❌       | Slide-out time of every sheet in ms (default: 300)                                    |
| `storageHelper`      | `{getBoolean, set}`      | ❌       | Storage for pause functionality                                                       |
| `pauseStorageKey`    | `string`                 | ❌       | Storage key (default: 'PAUSE_ALL_SHEETS')                                             |

### SheetConfig

```typescript
{
  disablePan?: boolean;  // Disable swipe-to-close (default: false)
  blur?: boolean;        // Use blur backdrop (default: false)
  animated?: boolean;    // Slide in and out (default: false)
  openDuration?: number;   // Slide-in time in ms (default: 350)
  closeDuration?: number;  // Slide-out time in ms (default: 300)
  avoidKeyboard?: boolean; // Lift the content above the keyboard (default: false)
}
```

`disablePan` locks the sheet: no drag, no backdrop tap and no Android back. To lock or unlock a `Sheet` that is already open, call `show()` on its ref again with the new `disablePanGestureHandler`. Pass the other options again too: each `show()` replaces them all, so leaving out `avoidKeyboard` turns it off.

### Drag From the Header Only

By default the whole sheet drags. If the content scrolls, wrap the header in `SheetDragHandle`: only the header drags then, and the content scrolls freely.

```tsx
import {SheetDragHandle} from '@khafagaa/react-native-sheet-pro';

const FormSheet = () => (
  <View style={styles.container}>
    <View style={styles.content}>
      <SheetDragHandle>
        <Text style={styles.title}>Title</Text>
      </SheetDragHandle>
      <ScrollView>{/* ... */}</ScrollView>
    </View>
  </View>
);
```

### Animation Speed

The speeds apply to sheets with `animated: true`. Opening starts fast and lands softly; closing is the reverse. Closing by drag carries on at the finger's speed instead (150–300 ms). A drag closes the sheet after 150 px, or sooner with a quick flick.

**All sheets:** set it on `SheetHandler`. **One sheet:** set it in `defaultSheetConfig`, or in one `showSheet` call.

```tsx
<SheetHandler
  ref={SheetHandlerRef}
  sheetEnums={SheetEnums}
  sheetComponents={sheetComponents}
  animated
  openDuration={350}
  closeDuration={300}
  defaultSheetConfig={{
    [SheetEnums.CONFIRM]: {openDuration: 200},
    [SheetEnums.ALERT]: {animated: false},
  }}
/>;

showSheet({type: SheetEnums.CONFIRM, props: {openDuration: 600}});
```

The `showSheet` call wins, then `defaultSheetConfig`, then the `SheetHandler` props.

**`Sheet` with a ref, without `SheetHandler`:** pass the speed to `show()`, or call `setSheetDefaults` once at startup for all of them.

```tsx
import {setSheetDefaults} from '@khafagaa/react-native-sheet-pro';

setSheetDefaults({openDuration: 500, closeDuration: 250});
sheetRef.current?.show({animated: true, openDuration: 200});
```

### Keyboard and Safe Area

Set `avoidKeyboard: true` for sheets with inputs. Let the content shrink (`flexShrink: 1`) so a tall form still fits above the keyboard. To keep it below the status bar, add `paddingTop: top` (from `useSheetInsets`) to the outer container.

`useSheetInsets` gives the safe area insets for padding inside the sheet. Its `bottom` is 0 while the sheet is above the keyboard:

```tsx
import {useSheetInsets} from '@khafagaa/react-native-sheet-pro';

const {bottom} = useSheetInsets();
<View style={[styles.content, {paddingBottom: 16 + bottom}]} />;
```

### Sheet Listeners

Subscribe to sheet show/hide events for analytics, state sync, or pause/resume logic:

```typescript
import {
  registerSheetShowListener,
  registerSheetHideListener,
} from '@khafagaa/react-native-sheet-pro';

useEffect(() => {
  const unsubscribeShow = registerSheetShowListener(sheetState => {
    if (!sheetState?.type) return;
    // Sheet opened: track analytics, pause video, etc.
  });

  const unsubscribeHide = registerSheetHideListener(() => {
    // Sheet closed: resume video, refresh data, reset form
  });

  return () => {
    unsubscribeShow();
    unsubscribeHide();
  };
}, []);
```

**Demo:** See `src/hooks/useSheetListenersDemo.ts` in this project for a working example.

### Override Config Per Call

```typescript
showSheet({
  type: SheetEnums.ALERT,
  props: {
    title: 'Hello',
    // Override config
    disablePanGestureHandler: false,
    blur: true,
  },
});
```

## Exports

```typescript
import {
  // Helper functions (recommended)
  showSheet,
  hideSheet,
  getCurrentSheet,

  // Main components
  SheetHandler,
  SheetHandlerRef,
  Sheet,
  SheetDragHandle,
  useSheetInsets,
  setSheetDefaults,

  // Factory (for advanced usage)
  createSheetLibrary,

  // Listeners
  registerSheetShowListener,
  registerSheetHideListener,

  // Types
  SheetConfig,
  SheetShowOptions,
  CurrentSheetState,
  SheetHandlerRefType,
  SheetProviderProps,
  ShowSheetParams,
} from '@khafagaa/react-native-sheet-pro';
```
