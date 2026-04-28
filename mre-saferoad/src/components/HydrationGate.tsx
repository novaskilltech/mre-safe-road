import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Card from './Card';
import Screen from './Screen';
import { palette } from '../theme/colors';

type Props = {
  hydrated: boolean;
  message?: string;
  skeleton?: ReactNode;
  children: ReactNode;
};

export default function HydrationGate({ hydrated, message = 'Chargement des données…', skeleton, children }: Props) {
  if (!hydrated) {
    if (skeleton) {
      return <>{skeleton}</>;
    }
    return (
      <Screen>
        <Card>
          <View style={styles.row}>
            <ActivityIndicator color={palette.primary} />
            <Text style={styles.text}>{message}</Text>
          </View>
        </Card>
      </Screen>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { color: palette.text, fontSize: 16 },
});
