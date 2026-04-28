import React from 'react';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { enableScreens } from 'react-native-screens';
import HomeScreen from '../screens/HomeScreen';
import PrepareTripScreen from '../screens/PrepareTripScreen';
import ChecklistScreen from '../screens/ChecklistScreen';
import AssistantScreen from '../screens/AssistantScreen';
import EmergencyScreen from '../screens/EmergencyScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { palette } from '../theme/colors';

export type RootTabParamList = {
  Home: undefined;
  Prepare: undefined;
  Checklist: undefined;
  Assistant: { preset?: string } | undefined;
  Emergency: undefined;
  Profile: undefined;
};

enableScreens(true);

const Tab = createBottomTabNavigator<RootTabParamList>();

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: palette.background,
    card: palette.surface,
    text: palette.text,
    border: palette.border,
    primary: palette.primary,
  },
};

const iconForRoute = (route: keyof RootTabParamList) => {
  switch (route) {
    case 'Home':
      return 'home';
    case 'Prepare':
      return 'clipboard-outline';
    case 'Checklist':
      return 'checkbox-outline';
    case 'Assistant':
      return 'chatbubble-ellipses-outline';
    case 'Emergency':
      return 'alert-circle-outline';
    case 'Profile':
      return 'person-circle-outline';
    default:
      return 'ellipse';
  }
};

export default function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: palette.primary,
          tabBarInactiveTintColor: palette.muted,
          tabBarStyle: { backgroundColor: palette.surface, borderTopColor: palette.border },
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={iconForRoute(route.name)} size={size} color={color} />
          ),
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Accueil' }} />
        <Tab.Screen name="Prepare" component={PrepareTripScreen} options={{ title: 'Préparer' }} />
        <Tab.Screen name="Checklist" component={ChecklistScreen} options={{ title: 'Check-list' }} />
        <Tab.Screen name="Assistant" component={AssistantScreen} options={{ title: 'Assistant IA' }} />
        <Tab.Screen name="Emergency" component={EmergencyScreen} options={{ title: 'Urgence' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
