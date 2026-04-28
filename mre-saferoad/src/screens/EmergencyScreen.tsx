import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import PrimaryButton from '../components/PrimaryButton';
import { palette } from '../theme/colors';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { RootTabParamList } from '../navigation/RootNavigator';

const scenarios = [
  {
    label: 'Accident',
    steps: [
      'Sécurise : warnings, gilet, sortir côté passager.',
      'Mettre à l’abri derrière la barrière.',
      'Appeler secours (112/190) et assistance.',
      'Ne pas déplacer les blessés sauf danger immédiat.',
      'Installer triangle si autorisé et sécurisant.',
    ],
  },
  {
    label: 'Panne',
    steps: [
      'Warnings + gilet, sortie côté passager.',
      'Derrière la glissière, jamais sur la chaussée.',
      'Appeler assistance + donner localisation.',
      'Triangle si autorisé/sécurisé.',
      'Aucune réparation lourde sur BAU.',
    ],
  },
  {
    label: 'Conflit / contrôle',
    steps: [
      'Rester calme, moteur coupé, mains visibles.',
      'Documents prêts, aucune contestation sur place.',
      'Filmer la scène si légal et sûr.',
      'Contacter l’assistance ou le consulat si besoin.',
      'Demander l’IA pour reformuler les étapes.',
    ],
  },
  {
    label: 'Fatigue extrême',
    steps: [
      'S’arrêter immédiatement dans une zone sûre.',
      'Hydratation, étirements 5 min.',
      'Micro-sieste 15–20 min avant de reprendre.',
      'Changer de conducteur si possible.',
      'Reprendre uniquement si vigilance OK.',
    ],
  },
];

export default function EmergencyScreen() {
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();

  return (
    <Screen>
      <SectionTitle label="Urgence – Que faire si…" />
      {scenarios.map((scenario) => (
        <Card key={scenario.label} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.label}>{scenario.label}</Text>
            <PrimaryButton
              label="Demander à l’IA"
              onPress={() =>
                navigation.navigate('Assistant' as never, {
                  preset: `Que faire en cas de ${scenario.label.toLowerCase()} ?`,
                } as never)
              }
            />
          </View>
          {scenario.steps.map((step, index) => (
            <Text key={step} style={styles.step}>
              {index + 1}) {step}
            </Text>
          ))}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  label: { color: palette.text, fontSize: 18, fontWeight: '700' },
  step: { color: palette.text, lineHeight: 20 },
});
