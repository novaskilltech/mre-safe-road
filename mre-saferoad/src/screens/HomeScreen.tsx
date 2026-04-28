import React, { useState } from 'react';
import { Text, StyleSheet, View, Alert, ScrollView, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import SectionTitle from '../components/SectionTitle';
import { palette } from '../theme/colors';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { RootTabParamList } from '../navigation/RootNavigator';
import { schedulePreTripNotifications, scheduleDrivingReminders, cancelAll, listScheduled, cancelById } from '../services/notifications';
import { useTripStore } from '../state/tripStore';
import { showToast } from '../utils/toast';
import { useProfileStore } from '../state/profileStore';
import { useChecklistStore, equipmentSeed, vehicleSeed } from '../state/checklistStore';

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();
  const { form } = useTripStore();
  const { vehicles, selectedVehicleId } = useProfileStore();
  const { records } = useChecklistStore();
  const [scheduled, setScheduled] = useState<{ id: string; title?: string; body?: string }[]>([]);

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const key = selectedVehicleId ?? form.vehicleType ?? 'default';
  const record = records[key] ?? { equipment: equipmentSeed, vehicle: vehicleSeed };
  const total = record.equipment.length + record.vehicle.length;
  const checked = record.equipment.filter((i) => i.checked).length + record.vehicle.filter((i) => i.checked).length;
  const done = checked === total && total > 0;

  return (
    <Screen>
      <Text style={styles.title}>MRE SafeRoad</Text>
      <Text style={styles.subtitle}>
        Prépare ton trajet Europe ↔ Maroc avec des rappels sécurité, check-lists et un coach IA.
      </Text>

      <Card style={styles.card}>
        <SectionTitle label="Accès rapide" />
        <PrimaryButton label="Préparer mon voyage" onPress={() => navigation.navigate('Prepare')} />
        <PrimaryButton label="Assistant IA SafeRoad" onPress={() => navigation.navigate('Assistant')} />
        <SecondaryButton label="Check-list sécurité" onPress={() => navigation.navigate('Checklist')} />
        <SecondaryButton label="Urgence / Que faire si…" onPress={() => navigation.navigate('Emergency')} />
        <Text style={styles.status}>
          Check-list ({selectedVehicle?.label ?? 'par défaut'}): {done ? 'complète' : `${checked}/${total}`} 
        </Text>
      </Card>

      <Card>
        <SectionTitle label="Notifications à venir" />
        <View style={styles.row}>
          <View style={styles.dot} />
          <Text style={styles.text}>J-7 : vérifie assurance, CT, billets bateau, passeports.</Text>
        </View>
        <View style={styles.row}>
          <View style={styles.dot} />
          <Text style={styles.text}>J-3 : pression pneus, niveaux, kit sécurité, documents.</Text>
        </View>
        <View style={styles.row}>
          <View style={styles.dot} />
          <Text style={styles.text}>Pendant le trajet : pause toutes les 2h, hydrate-toi.</Text>
        </View>
        <PrimaryButton
          label="Programmer rappels départ"
          onPress={async () => {
            const result = await schedulePreTripNotifications(form.departureDate);
            if (result.ok) showToast(result.message);
            else Alert.alert('Notifications', result.message);
          }}
        />
        <SecondaryButton
          label="Activer rappel pause 2h"
          onPress={async () => {
            const result = await scheduleDrivingReminders();
            if (result.ok) showToast(result.message);
            else Alert.alert('Notifications', result.message);
          }}
        />
        <SecondaryButton
          label="Annuler toutes les notifications"
          onPress={async () => {
            await cancelAll();
            showToast('Notifications annulées');
          }}
        />
        <SecondaryButton
          label="Actualiser les notifications planifiées"
          onPress={async () => {
            const list = await listScheduled();
            setScheduled(
              list.map((n) => ({
                id: n.identifier,
                title: n.content.title,
                body: n.content.body,
              }))
            );
            showToast(`Planifiées: ${list.length}`);
          }}
        />
        {scheduled.length > 0 && (
          <ScrollView style={styles.notifList}>
            {scheduled.map((n) => (
              <View key={n.id} style={styles.notifRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.text}>{n.title ?? 'Notification'}</Text>
                  <Text style={styles.muted}>{n.body}</Text>
                </View>
                <TouchableOpacity
                  onPress={async () => {
                    await cancelById(n.id);
                    setScheduled((prev) => prev.filter((i) => i.id !== n.id));
                    showToast('Notification annulée');
                  }}
                >
                  <Text style={styles.link}>Annuler</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.muted,
    marginTop: 6,
    marginBottom: 12,
    fontSize: 16,
  },
  card: {
    gap: 10,
  },
  text: {
    color: palette.text,
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primary,
    marginTop: 6,
  },
  notifList: {
    maxHeight: 200,
    marginTop: 8,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  muted: { color: palette.muted, fontSize: 12 },
  link: { color: palette.primary, fontWeight: '700' },
});
