import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { palette } from '../theme/colors';

type Props = {
  label: string;
  onPress?: () => void;
};

export default function Tag({ label, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.tag} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.text}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tag: {
    backgroundColor: '#1C2533',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: palette.border,
    marginRight: 8,
    marginBottom: 8,
  },
  text: {
    color: palette.text,
    fontWeight: '600',
  },
});
