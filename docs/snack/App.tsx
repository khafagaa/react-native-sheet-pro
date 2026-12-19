import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  registerSheetHideListener,
  registerSheetShowListener,
  SheetHandler,
  SheetHandlerRef,
  showSheet,
} from '@khafagaa/react-native-sheet-pro';
import { lockStorage, setLocked } from './lock';
import { PropsTab } from './PropsTab';
import { sheetComponents, Sheets } from './sheets';

// Time of one slide, changed in steps of 50 ms
const Timing = ({
  title,
  value,
  onChange,
}: {
  title: string;
  value: number;
  onChange: (value: number) => void;
}) => (
  <View style={s.option}>
    <Text style={s.rowText}>{title}</Text>
    <View style={s.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: less`}
        style={s.step}
        onPress={() => onChange(Math.max(50, value - 50))}
      >
        <Text style={s.stepText}>−</Text>
      </Pressable>
      <Text style={s.time}>{`${value} ms`}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: more`}
        style={s.step}
        onPress={() => onChange(Math.min(2000, value + 50))}
      >
        <Text style={s.stepText}>+</Text>
      </Pressable>
    </View>
  </View>
);

const Row = ({ title, onPress }: { title: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" style={s.row} onPress={onPress}>
    <Text style={s.rowText}>{title}</Text>
  </Pressable>
);

type SheetEvent = { listener: string; openSheet: string | null };

// Shows what the two listeners reported last
const ListenerCard = ({ event }: { event: SheetEvent | null }) => {
  const openSheet = event?.openSheet;
  return (
    <View style={[s.card, openSheet ? s.cardOpen : null]}>
      <View style={[s.dot, openSheet ? s.dotOpen : null]} />
      <View style={s.cardBody}>
        <Text style={s.cardTitle}>
          {openSheet ? `${openSheet} sheet` : 'No sheet open'}
        </Text>
        <Text style={s.cardCode} numberOfLines={1} adjustsFontSizeToFit>
          {event ? `${event.listener}()` : 'Waiting for a listener…'}
        </Text>
      </View>
      <View style={[s.badge, openSheet ? s.badgeOpen : null]}>
        <Text style={[s.badgeText, openSheet ? s.badgeTextOpen : null]}>
          {openSheet ? 'OPEN' : 'CLOSED'}
        </Text>
      </View>
    </View>
  );
};

const App = () => {
  const [tab, setTab] = useState<'Sheets' | 'Props'>('Sheets');
  const [event, setEvent] = useState<SheetEvent | null>(null);
  const [animated, setAnimated] = useState(true);
  // The library's defaults
  const [openDuration, setOpenDuration] = useState(350);
  const [closeDuration, setCloseDuration] = useState(300);

  const open = (type: Sheets) =>
    showSheet({ type, props: { openDuration, closeDuration } });

  // The listeners hear every sheet, wherever it was opened from
  useEffect(() => {
    const offShow = registerSheetShowListener(({ type }) =>
      setEvent({ listener: 'registerSheetShowListener', openSheet: type }),
    );
    const offHide = registerSheetHideListener(() => {
      setLocked(false);
      setEvent({ listener: 'registerSheetHideListener', openSheet: null });
    });
    return () => {
      offShow();
      offHide();
    };
  }, []);

  return (
    <GestureHandlerRootView style={s.root}>
      <SafeAreaProvider>
        <SafeAreaView style={s.root}>
          {/* Outside the ScrollView, so it stays in view */}
          <View style={s.top}>
            <Text style={s.heading}>Sheet playground</Text>
            <ListenerCard event={event} />
          </View>
          <ScrollView contentContainerStyle={s.content}>
            <View style={s.tabs}>
              {(['Sheets', 'Props'] as const).map(name => (
                <Pressable
                  key={name}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: name === tab }}
                  style={[s.tab, name === tab && s.activeTab]}
                  onPress={() => setTab(name)}
                >
                  <Text style={[s.rowText, name === tab && s.activeTabText]}>
                    {name}
                  </Text>
                </Pressable>
              ))}
            </View>
            {tab === 'Props' ? (
              <PropsTab />
            ) : (
              <>
                <View style={s.option}>
                  <Text style={s.rowText}>Animated</Text>
                  <Switch
                    accessibilityLabel="Animated"
                    value={animated}
                    onValueChange={setAnimated}
                  />
                </View>
                {animated && (
                  <>
                    <Timing
                      title="Opening time"
                      value={openDuration}
                      onChange={setOpenDuration}
                    />
                    <Timing
                      title="Closing time"
                      value={closeDuration}
                      onChange={setCloseDuration}
                    />
                  </>
                )}
                <Row
                  title="Open short sheet"
                  onPress={() => open(Sheets.Short)}
                />
                <Row
                  title="Open scrolling sheet"
                  onPress={() => open(Sheets.Scroll)}
                />
                <Row
                  title="Open form sheet"
                  onPress={() => open(Sheets.Form)}
                />
                <Row
                  title="Open locked alert"
                  onPress={() => open(Sheets.Alert)}
                />
                <Row title="Open top sheet" onPress={() => open(Sheets.Top)} />
              </>
            )}
          </ScrollView>
        </SafeAreaView>
        <SheetHandler
          ref={SheetHandlerRef}
          sheetEnums={Sheets}
          sheetComponents={sheetComponents}
          animated={animated}
          storageHelper={lockStorage}
          defaultSheetConfig={{
            [Sheets.Form]: { avoidKeyboard: true },
            [Sheets.Alert]: { animated: false, disablePan: true },
            [Sheets.Top]: { animated: false },
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F2F7' },
  content: { padding: 16, paddingTop: 0, gap: 12 },
  heading: { fontSize: 28, fontWeight: '700', color: '#111' },
  top: { padding: 16, paddingBottom: 12, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E1E1E8',
    backgroundColor: 'white',
  },
  cardOpen: { borderColor: '#0A7', backgroundColor: '#E6F8F2' },
  cardBody: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 17, fontWeight: '600', color: '#111' },
  cardCode: {
    fontSize: 11,
    color: '#5F6368',
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#B4B4BC' },
  dotOpen: { backgroundColor: '#0A7' },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#ECECF1',
  },
  badgeOpen: { backgroundColor: '#007A55' },
  badgeText: { fontSize: 12, fontWeight: '700', color: '#5F6368' },
  badgeTextOpen: { color: 'white' },
  activeTab: { backgroundColor: '#0A7' },
  activeTabText: { color: 'white', fontWeight: '600' },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'white',
    alignItems: 'center',
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  step: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#B8EBDD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 22, color: '#111' },
  time: { width: 72, fontSize: 16, color: '#111', textAlign: 'center' },
  row: { backgroundColor: 'white', borderRadius: 12, padding: 16 },
  rowText: { fontSize: 16, color: '#111' },
});
