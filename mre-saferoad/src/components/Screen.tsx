import React, { ReactNode } from 'react';
import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { palette } from '../theme/colors';

type Props = {
  children: ReactNode;
  padded?: boolean;
};

export default function Screen({ children, padded = true }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={[styles.container, padded ? styles.padded : undefined]}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background },
  container: {
    flexGrow: 1,
    backgroundColor: palette.background,
  },
  padded: {
    padding: 16,
    gap: 12,
  },
});
