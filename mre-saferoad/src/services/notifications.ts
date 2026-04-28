import * as Notifications from 'expo-notifications';

type ScheduleResult = { ok: boolean; message: string };

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  const { status: asked } = await Notifications.requestPermissionsAsync();
  return asked === 'granted';
}

function parseDepartureDate(dateString: string): Date | null {
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
}

export async function schedulePreTripNotifications(departureDate: string): Promise<ScheduleResult> {
  const date = parseDepartureDate(departureDate);
  if (!date) return { ok: false, message: 'Date invalide' };
  if (date.getTime() < Date.now()) return { ok: false, message: 'La date de départ est passée' };
  const granted = await requestNotificationPermission();
  if (!granted) return { ok: false, message: 'Permission refusée' };

  const offsets = [
    { days: 7, body: 'J-7 : vérifie assurance, CT, billets bateau, passeports.' },
    { days: 3, body: 'J-3 : pression pneus, niveaux, kit sécurité, documents prêts.' },
    { days: 1, body: 'J-1 : repos suffisant, charge téléphone, eau/snacks pour le trajet.' },
  ];

  const now = new Date();
  for (const offset of offsets) {
    const when = new Date(date);
    when.setDate(when.getDate() - offset.days);
    if (when > now) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'SafeRoad', body: offset.body },
        trigger: when,
      });
    }
  }
  return { ok: true, message: 'Rappels programmés' };
}

export async function scheduleDrivingReminders(): Promise<ScheduleResult> {
  const granted = await requestNotificationPermission();
  if (!granted) return { ok: false, message: 'Permission refusée' };
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Pause sécurité', body: 'Pause toutes les 2h : hydrate-toi et étirements 5 min.' },
    trigger: { seconds: 2 * 60 * 60, repeats: true },
  });
  return { ok: true, message: 'Rappel 2h programmé (répétitif)' };
}

export async function listScheduled(): Promise<Notifications.Notification[]> {
  return Notifications.getAllScheduledNotificationsAsync();
}

export async function cancelAll(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function cancelById(identifier: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(identifier);
}
