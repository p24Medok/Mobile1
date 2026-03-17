import React, { useContext } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from './src/screens/HomeScreen';
import AddMangaScreen from './src/screens/AddMangaScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import MangaDetailsScreen from './src/screens/MangaDetailsScreen';
import SettingsScreen from './src/screens/SettingsScreen'; // Імпортуємо новий екран

import { ThemeProvider, ThemeContext } from './src/utils/ThemeContext'; // Імпортуємо контекст

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="HomeList" component={HomeScreen} options={{ title: 'Моя Бібліотека' }} />
      <Stack.Screen name="Details" component={MangaDetailsScreen} options={{ title: 'Деталі' }} />
    </Stack.Navigator>
  );
}

// Виносимо логіку навігації в окремий компонент, щоб мати доступ до ThemeContext
function Navigation() {
  const { isDarkMode } = useContext(ThemeContext);

  return (
    // Змінюємо тему самої навігації (колір шапки, вкладок)
    <NavigationContainer theme={isDarkMode ? DarkTheme : DefaultTheme}>
      <Tab.Navigator screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'book';
          else if (route.name === 'Add') iconName = 'add-circle';
          else if (route.name === 'Profile') iconName = 'person';
          else if (route.name === 'Settings') iconName = 'settings'; // Іконка шестірні
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: isDarkMode ? '#90caf9' : '#2196F3',
        tabBarInactiveTintColor: 'gray',
        headerStyle: { backgroundColor: isDarkMode ? '#1e1e1e' : '#fff' },
        headerTintColor: isDarkMode ? '#fff' : '#000',
        tabBarStyle: { backgroundColor: isDarkMode ? '#1e1e1e' : '#fff' }
      })}>
        <Tab.Screen name="Home" component={HomeStack} options={{ headerShown: false, title: 'Бібліотека' }} />
        <Tab.Screen name="Add" component={AddMangaScreen} options={{ title: 'Додати' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Профіль' }} />
        <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Налаштування' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Navigation />
    </ThemeProvider>
  );
}