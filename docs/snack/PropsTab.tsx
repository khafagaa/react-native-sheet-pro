import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { showSheet } from '@khafagaa/react-native-sheet-pro';
import { setLocked } from './lock';
import { Sheets } from './sheets';

type Item = {
  name: string;
  about: string;
  // Each one is a button that opens a sheet with that setting
  tries: { label: string; run: () => void }[];
};

const open = (type: string, props?: object) => () => showSheet({ type, props });

// A short sheet that shows the setting it was opened with
const withProps = (label: string, props: object) => ({
  label,
  run: open(Sheets.Short, { text: label, ...props }),
});

const ITEMS: Item[] = [
  {
    name: 'animated',
    about: 'Slide in and out, or appear at once.',
    tries: [
      withProps('animated: true', { animated: true }),
      withProps('animated: false', { animated: false }),
    ],
  },
  {
    name: 'openDuration / closeDuration',
    about: 'Speed of the slide, in milliseconds. Defaults: 350 and 300.',
    tries: [
      withProps('150 / 150', {
        animated: true,
        openDuration: 150,
        closeDuration: 150,
      }),
      withProps('350 / 300 (default)', { animated: true }),
      withProps('1000 / 1000', {
        animated: true,
        openDuration: 1000,
        closeDuration: 1000,
      }),
    ],
  },
  {
    name: 'blur',
    about:
      'Blurred backdrop. Needs @react-native-community/blur; without it (as in Expo Go) the plain backdrop is used.',
    tries: [
      withProps('blur: true', { blur: true }),
      withProps('blur: false', { blur: false }),
    ],
  },
  {
    name: 'disablePan',
    about:
      'Locks the sheet open: no drag, no tap outside, no Android back. In showSheet it is called disablePanGestureHandler.',
    tries: [
      withProps('disablePan: true', { disablePanGestureHandler: true }),
      withProps('disablePan: false', { disablePanGestureHandler: false }),
    ],
  },
  {
    name: 'avoidKeyboard',
    about: 'Lifts the sheet above the keyboard. Tap the input to compare.',
    tries: [
      {
        label: 'avoidKeyboard: true',
        run: open(Sheets.Form, { avoidKeyboard: true }),
      },
      {
        label: 'avoidKeyboard: false',
        run: open(Sheets.Form, { avoidKeyboard: false }),
      },
    ],
  },
  {
    name: 'defaultSheetConfig',
    about:
      'Settings for one sheet type. The alert is set to {animated: false, disablePan: true}, so showSheet needs no props.',
    tries: [{ label: 'Open the alert', run: open(Sheets.Alert) }],
  },
  {
    name: 'storageHelper / pauseStorageKey',
    about:
      'Blocks other sheets from opening over this one. Open the first sheet, then try to open a second.',
    tries: [
      {
        label: 'Locked',
        run: () => {
          showSheet({ type: Sheets.Lock });
          setLocked(true);
        },
      },
      { label: 'Not locked', run: open(Sheets.Lock) },
    ],
  },
  {
    name: 'registerSheetShowListener / HideListener',
    about:
      'Runs your code when any sheet opens or closes. Watch the black bar at the top of the screen.',
    tries: [
      { label: 'Open the short sheet', run: open(Sheets.Short) },
      { label: 'Open the form sheet', run: open(Sheets.Form) },
    ],
  },
  {
    name: 'getCurrentSheet',
    about: 'Tells you which sheet is open right now.',
    tries: [{ label: 'Open and ask', run: open(Sheets.Current) }],
  },
  {
    name: 'SheetDragHandle',
    about: 'Only the header drags the sheet, so the list can scroll.',
    tries: [{ label: 'Open the scrolling sheet', run: open(Sheets.Scroll) }],
  },
  {
    name: 'sheetEnums / sheetComponents',
    about:
      'Your sheet types and the component for each. A type with no component shows a message instead of crashing.',
    tries: [{ label: 'Open an unknown type', run: open('Unknown') }],
  },
];

export const PropsTab = () => {
  const [expanded, setExpanded] = useState<string | null>(null);

  return ITEMS.map(({ name, about, tries }) => {
    const isOpen = name === expanded;
    return (
      <View key={name} style={s.item}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen }}
          style={s.header}
          onPress={() => setExpanded(isOpen ? null : name)}
        >
          <Text style={s.name}>{name}</Text>
          <Text style={s.arrow}>{isOpen ? '▲' : '▼'}</Text>
        </Pressable>
        {isOpen && (
          <View style={s.body}>
            <Text style={s.about}>{about}</Text>
            {tries.map(({ label, run }) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                style={s.try}
                onPress={run}
              >
                <Text style={s.tryText}>{label}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    );
  });
};

const s = StyleSheet.create({
  item: { backgroundColor: 'white', borderRadius: 12 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    gap: 8,
  },
  name: { flex: 1, fontSize: 16, fontWeight: '600', color: '#111' },
  arrow: { fontSize: 12, color: '#666' },
  body: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  about: { fontSize: 14, color: '#555' },
  try: {
    backgroundColor: '#B8EBDD',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  tryText: { fontSize: 16, color: '#111' },
});
