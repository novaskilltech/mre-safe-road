import React from 'react';
import { Text, TouchableOpacity, StyleSheet, GestureResponderEvent } from 'react-native';
import { palette } from '../theme/colors';

type Props = {
  label: string;
  onPress?: (event: GestureResponderEvent) => void;
  testID?: string;
};

export default function SecondaryButton({ label, onPress, testID }: Props) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress} activeOpacity={0.8} testID={testID}>
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderColor: palette.primary,
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  label: {
    color: palette.text,
    fontWeight: '600',
    fontSize: 16,
  },
});
