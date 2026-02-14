import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useAuth } from '../hooks/useAuth';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import JobBoardScreen from '../screens/JobBoardScreen';
import JobDetailScreen from '../screens/JobDetailScreen';
import CreateJobScreen from '../screens/CreateJobScreen';
import PrintersScreen from '../screens/PrintersScreen';
import AddPrinterScreen from '../screens/AddPrinterScreen';
import MessagesScreen from '../screens/MessagesScreen';

const AuthStack = createNativeStackNavigator();
const MainTab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function TabNavigator() {
  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: () => {
          const labels: Record<string, string> = {
            Home: '🏠',
            Jobs: '📋',
            Printers: '🖨',
            Messages: '💬',
          };
          return <Text style={{ fontSize: 20 }}>{labels[route.name] || '•'}</Text>;
        },
        tabBarActiveTintColor: '#2563eb',
        headerShown: false,
      })}
    >
      <MainTab.Screen name="Home" component={DashboardScreen} />
      <MainTab.Screen name="Jobs" component={JobBoardScreen} />
      <MainTab.Screen name="Printers" component={PrintersScreen} />
      <MainTab.Screen name="Messages" component={MessagesScreen} />
    </MainTab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <NavigationContainer>
      {user ? (
        <RootStack.Navigator>
          <RootStack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
          <RootStack.Screen name="JobDetail" component={JobDetailScreen} options={{ title: 'Job Details' }} />
          <RootStack.Screen name="CreateJob" component={CreateJobScreen} options={{ title: 'Post Job' }} />
          <RootStack.Screen name="AddPrinter" component={AddPrinterScreen} options={{ title: 'Add Printer' }} />
        </RootStack.Navigator>
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}
