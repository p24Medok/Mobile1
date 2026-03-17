import React, { useContext } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { ThemeContext } from '../utils/ThemeContext';

export default function SettingsScreen() {
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);

  return (
    // Динамічно змінюємо стиль фону залежно від теми
    <View style={[styles.container, isDarkMode ? styles.darkContainer : styles.lightContainer]}>
      <Text style={[styles.title, isDarkMode ? styles.darkText : styles.lightText]}>
        Налаштування
      </Text>
      
      <View style={styles.settingRow}>
        <Text style={[styles.settingText, isDarkMode ? styles.darkText : styles.lightText]}>
          Темна тема
        </Text>
        <Switch 
          value={isDarkMode} 
          onValueChange={toggleTheme} 
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={isDarkMode ? '#2196F3' : '#f4f3f4'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  lightContainer: { backgroundColor: '#fff' },
  darkContainer: { backgroundColor: '#121212' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderColor: '#ccc' },
  settingText: { fontSize: 18 },
  lightText: { color: '#000' },
  darkText: { color: '#fff' },
});