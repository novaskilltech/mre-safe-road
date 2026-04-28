import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { palette } from '../theme/colors';

type Props = {
  label: string;
  note?: string;
  checked?: boolean;
  onToggle?: () => void;
};

export default function ChecklistItem({ label, note, checked = false, onToggle }: Props) {
  return (
    <TouchableOpacity style={styles.row} activeOpacity={0.8} onPress={onToggle}>
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <Ionicons name="checkmark" size={16} color="#0B0B0B" />}
      </View>
      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.background,
  },
  checkboxChecked: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  texts: { flex: 1 },
  label: {
    color: palette.text,
    fontWeight: '700',
    fontSize: 16,
  },
  note: {
    color: palette.muted,
    fontSize: 14,
    marginTop: 2,
  },
});
