import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { palette } from '../theme/colors';

type Props = {
  label: string;
};

export default function SectionTitle({ label }: Props) {
  return <Text style={styles.title}>{label}</Text>;
}

const styles = StyleSheet.create({
  title: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
});
