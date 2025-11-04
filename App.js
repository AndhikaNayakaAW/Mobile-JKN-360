import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen';
import JobProfileScreen from './src/screens/JobProfileScreen';
import FollowUpScreen from './src/screens/FollowUpScreen';
import GamificationScreen from './src/screens/GamificationScreen';
import IoTScreen from './src/screens/IoTScreen';
import GateScreen from './src/screens/GateScreen';
import ActivityReportScreen from './src/screens/ActivityReportScreen';
import MoreMenuScreen from './src/screens/MoreMenuScreen';
import PlaceholderScreen from './src/screens/PlaceholderScreen';
import { AppDataProvider } from './src/context/AppDataContext';

const Stack = createNativeStackNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#ffffff',
  },
};

const screenOptions = {
  headerShadowVisible: false,
  headerBackTitleVisible: false,
  headerTintColor: '#0f172a',
  headerTitleStyle: { fontWeight: '700' },
};

export default function App() {
  return (
    <AppDataProvider>
      <NavigationContainer theme={navigationTheme}>
        <StatusBar style="light" />
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen name="Beranda" component={HomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Gamifikasi" component={GamificationScreen} />
          <Stack.Screen name="Profil Pekerjaan" component={JobProfileScreen} />
          <Stack.Screen name="Follow-Up MCU" component={FollowUpScreen} />
          <Stack.Screen name="Integrasi IoT" component={IoTScreen} />
          <Stack.Screen name="Gate NFNE" component={GateScreen} />
          <Stack.Screen name="Laporan Aktivitas" component={ActivityReportScreen} />
          <Stack.Screen name="Menu Lainnya" component={MoreMenuScreen} />
          <Stack.Screen
            name="Logout"
            component={PlaceholderScreen}
            options={{ title: 'Logout' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AppDataProvider>
  );
}
