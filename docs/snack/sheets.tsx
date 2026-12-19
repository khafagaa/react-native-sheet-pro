import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {
  getCurrentSheet,
  hideSheet,
  SheetDragHandle,
  useSheetInsets,
} from '@khafagaa/react-native-sheet-pro';
import {tryToOpen} from './lock';

export enum Sheets {
  Short = 'Short',
  Scroll = 'Scroll',
  Form = 'Form',
  Alert = 'Alert',
  Top = 'Top',
  Current = 'Current',
  Lock = 'Lock',
}

const Button = ({
  title,
  onPress = hideSheet,
}: {
  title: string;
  onPress?: () => void;
}) => (
  <Pressable accessibilityRole="button" style={s.button} onPress={onPress}>
    <Text style={s.buttonText}>{title}</Text>
  </Pressable>
);

// `text` arrives from showSheet({type, props: {text}})
const ShortSheet = ({
  text = 'Drag anywhere, flick down, or tap outside.',
}: {
  text?: string;
}) => {
  const {bottom} = useSheetInsets();
  return (
    <View style={s.bottom} pointerEvents="box-none">
      <View style={[s.panel, {paddingBottom: bottom + 16}]}>
        <View style={s.grabber} />
        <Text style={s.title}>Short sheet</Text>
        <Text style={s.text}>{text}</Text>
        <Button title="Close" />
      </View>
    </View>
  );
};

// Drags by its header only, so the list can scroll
const ScrollSheet = () => {
  const {bottom} = useSheetInsets();
  return (
    <View style={s.bottom} pointerEvents="box-none">
      <View style={[s.panel, s.tall]}>
        <SheetDragHandle>
          <View style={s.grabber} />
          <Text style={s.title}>Scrolling sheet</Text>
        </SheetDragHandle>
        <ScrollView contentContainerStyle={{paddingBottom: bottom + 16}}>
          {Array.from({length: 30}, (_, i) => (
            <Text key={i} style={s.row}>{`Row ${i + 1}`}</Text>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

const FormSheet = () => {
  const {bottom} = useSheetInsets();
  return (
    <View style={s.bottom} pointerEvents="box-none">
      <View style={[s.panel, {paddingBottom: bottom + 16}]}>
        <View style={s.grabber} />
        <Text style={s.title}>Form sheet</Text>
        <TextInput accessibilityLabel="Name" placeholder="Name" style={s.input} />
        <Button title="Save" />
      </View>
    </View>
  );
};

const AlertSheet = () => (
  <View style={s.center} pointerEvents="box-none">
    <View style={s.card}>
      <Text style={s.title}>Locked alert</Text>
      <Text style={s.text}>Only the button closes this one.</Text>
      <Button title="OK" />
    </View>
  </View>
);

const TopSheet = () => {
  const {top} = useSheetInsets();
  return (
    <View style={s.top} pointerEvents="box-none">
      <View style={[s.card, {marginTop: top + 8}]}>
        <Text style={s.title}>Top sheet</Text>
        <Button title="Close" />
      </View>
    </View>
  );
};

const CurrentSheet = () => {
  const {bottom} = useSheetInsets();
  const [current, setCurrent] = useState('not asked yet');
  return (
    <View style={s.bottom} pointerEvents="box-none">
      <View style={[s.panel, {paddingBottom: bottom + 16}]}>
        <View style={s.grabber} />
        <Text style={s.title}>Which sheet is open?</Text>
        <Text style={s.text}>{`getCurrentSheet().type: ${current}`}</Text>
        <Button
          title="Ask getCurrentSheet()"
          onPress={() => setCurrent(String(getCurrentSheet().type))}
        />
        <Button title="Close" />
      </View>
    </View>
  );
};

const LockSheet = () => {
  const {bottom} = useSheetInsets();
  const [blocked, setBlocked] = useState(0);
  return (
    <View style={s.bottom} pointerEvents="box-none">
      <View style={[s.panel, {paddingBottom: bottom + 16}]}>
        <View style={s.grabber} />
        <Text style={s.title}>First sheet</Text>
        <Text style={s.text}>
          {blocked
            ? `Blocked: the other sheet could not open (${blocked})`
            : 'Try to open another sheet on top of this one.'}
        </Text>
        <Button
          title="Open another sheet"
          onPress={() => {
            const opened = tryToOpen(Sheets.Short, {
              text: 'Not locked, so this sheet replaced the first one.',
            });
            if (!opened) setBlocked(count => count + 1);
          }}
        />
        <Button title="Close" />
      </View>
    </View>
  );
};

export const sheetComponents = {
  [Sheets.Short]: ShortSheet,
  [Sheets.Scroll]: ScrollSheet,
  [Sheets.Form]: FormSheet,
  [Sheets.Alert]: AlertSheet,
  [Sheets.Top]: TopSheet,
  [Sheets.Current]: CurrentSheet,
  [Sheets.Lock]: LockSheet,
};

const s = StyleSheet.create({
  bottom: {flex: 1, justifyContent: 'flex-end'},
  center: {flex: 1, justifyContent: 'center', padding: 24},
  top: {flex: 1, justifyContent: 'flex-start', padding: 16},
  panel: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    gap: 12,
  },
  tall: {height: '70%', paddingBottom: 0},
  card: {backgroundColor: 'white', borderRadius: 20, padding: 20, gap: 12},
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#C7C7CC',
    marginBottom: 8,
  },
  title: {fontSize: 20, fontWeight: '600', textAlign: 'center', color: '#111'},
  text: {fontSize: 16, textAlign: 'center', color: '#555'},
  row: {fontSize: 16, paddingVertical: 14, color: '#111'},
  input: {borderWidth: 1, borderColor: '#C7C7CC', borderRadius: 12, padding: 14, fontSize: 16, color: '#111'},
  button: {backgroundColor: '#0A7', borderRadius: 12, padding: 14, alignItems: 'center'},
  buttonText: {color: 'white', fontSize: 16, fontWeight: '600'},
});
