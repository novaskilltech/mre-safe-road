import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import RootNavigator from './src/navigation/RootNavigator';
import { useAuthStore } from './src/state/authStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const ensureUser = useAuthStore((s) => s.ensureUser);

  useEffect(() => {
    ensureUser();
  }, [ensureUser]);

  return <RootNavigator />;
}
