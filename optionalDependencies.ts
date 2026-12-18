import React from 'react';

// Metro skips a missing package only when the require is inside a try block.
// Declared here because the app may not have types for `require`.
declare const require: (name: string) => any;

type Insets = {top: number; right: number; bottom: number; left: number};

let BlurView: React.ComponentType<any> | null = null;
try {
  BlurView = require('@react-native-community/blur').BlurView ?? null;
} catch {
  // Not installed: `blur: true` falls back to the plain backdrop
}

let SafeAreaInsetsContext: React.Context<Insets | null> =
  React.createContext<Insets | null>(null);
try {
  SafeAreaInsetsContext =
    require('react-native-safe-area-context').SafeAreaInsetsContext ??
    SafeAreaInsetsContext;
} catch {
  // Not installed: the insets are 0
}

export {BlurView, SafeAreaInsetsContext};
