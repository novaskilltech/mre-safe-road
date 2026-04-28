import React, { useMemo, useState } from 'react';
import { Text, StyleSheet, TextInput, Alert, ActivityIndicator, View } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import PrimaryButton from '../components/PrimaryButton';
import { palette } from '../theme/colors';
import { useTripStore } from '../state/tripStore';
import SecondaryButton from '../components/SecondaryButton';
import HydrationGate from '../components/HydrationGate';
import { generateTripPlan, TripPlanResponse } from '../services/tripPlan';

export default function PrepareTripScreen() {
  const { form, setField, reset, hydrated } = useTripStore();
  const [plan, setPlan] = useState<TripPlanResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const summary = useMemo(
    () =>
      `Trajet depuis ${form.originCountry}, départ ${form.departureDate}, ${form.passengers} passagers, véhicule ${form.vehicleType}.`,
    [form]
  );

  return (
    <HydrationGate hydrated={hydrated} message="Chargement des données locales…">
      <Screen>
        <SectionTitle label="Préparer mon voyage" />
        <Card style={styles.card}>
          <Text style={styles.label}>Pays de départ</Text>
          <TextInput
            style={styles.input}
            value={form.originCountry}
            onChangeText={(v) => setField('originCountry', v)}
            testID="input-origin"
          />

          <Text style={styles.label}>Date de départ</Text>
          <TextInput style={styles.input} value={form.departureDate} onChangeText={(v) => setField('departureDate', v)} testID="input-date" />

          <TextInput
            style={styles.input}
            value={form.passengers}
            onChangeText={(v) => setField('passengers', v)}
            keyboardType="numeric"
            testID="input-passengers"
          />

          <Text style={styles.label}>Type de véhicule</Text>
          <TextInput style={styles.input} value={form.vehicleType} onChangeText={(v) => setField('vehicleType', v)} testID="input-vehicle" />

          <PrimaryButton
            label={loading ? 'Génération…' : 'Générer le plan'}
            testID="btn-generate"
            onPress={async () => {
              if (!form.departureDate.trim()) {
                Alert.alert('Date requise', 'Renseigne une date de départ valide.');
                return;
              }
              try {
                setLoading(true);
                const result = await generateTripPlan(form);
                setPlan(result);
                Alert.alert('Plan prêt', 'Plan généré et sauvegardé en local.');
              } catch (e) {
                Alert.alert('Erreur', 'Impossible de générer le plan pour le moment.');
              } finally {
                setLoading(false);
              }
            }}
          />
          <SecondaryButton label="Réinitialiser" testID="btn-reset" onPress={reset} />
        </Card>

        <Card>
          <SectionTitle label="Plan de préparation" />
          {loading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={palette.primary} />
              <Text style={styles.loadingText}>Génération du plan…</Text>
            </View>
          )}
          {!loading && plan && (
            <>
              <Text style={styles.summary}>{plan.summary}</Text>
              {plan.sections.map((section) => (
                <View key={section.title} style={styles.section}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  {section.items.map((item) => (
                    <Text key={item} style={styles.item}>
                      • {item}
                    </Text>
                  ))}
                </View>
              ))}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Conseils</Text>
                {plan.tips.map((tip) => (
                  <Text key={tip} style={styles.item}>
                    • {tip}
                  </Text>
                ))}
              </View>
            </>
          )}
          {!loading && !plan && (
            <>
              <Text style={styles.item}>Génère un plan pour voir les sections adaptées.</Text>
              <Text style={styles.summary}>{summary}</Text>
            </>
          )}
        </Card>
      </Screen>
    </HydrationGate>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  label: {
    color: palette.muted,
    fontSize: 14,
  },
  input: {
    backgroundColor: '#1C2533',
    borderRadius: 10,
    padding: 12,
    color: palette.text,
    borderWidth: 1,
    borderColor: palette.border,
  },
  item: {
    color: palette.text,
    marginBottom: 6,
    lineHeight: 20,
  },
  section: { marginTop: 8 },
  sectionTitle: { color: palette.text, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  summary: {
    color: palette.muted,
    marginTop: 8,
  },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  loadingText: { color: palette.text },
});
