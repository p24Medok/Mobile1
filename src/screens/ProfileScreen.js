import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, TextInput } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../utils/ThemeContext';
import { getMangaList, saveProfilePhoto, getProfilePhoto } from '../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NICKNAME_KEY = '@user_nickname';

export default function ProfileScreen() {
  const { isDarkMode } = useContext(ThemeContext);
  const [profileImage, setProfileImage] = useState(null);
  const [nickname, setNickname] = useState('Твій Нікнейм');
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  
  const [stats, setStats] = useState({
    total: 0,
    read: 0,
    planned: 0,
    dropped: 0,
    avgRating: 0
  });

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    // Завантажуємо фото
    const savedPhoto = await getProfilePhoto();
    if (savedPhoto) setProfileImage(savedPhoto);

    // Завантажуємо нікнейм
    const savedNickname = await AsyncStorage.getItem(NICKNAME_KEY);
    if (savedNickname) setNickname(savedNickname);

    // Розрахунок статистики
    const list = await getMangaList();
    const read = list.filter(m => m.status === 'read').length;
    const planned = list.filter(m => m.status === 'planned').length;
    const dropped = list.filter(m => m.status === 'dropped').length;
    
    const ratedManga = list.filter(m => Number(m.rating) > 0);
    const avg = ratedManga.length > 0 
      ? (ratedManga.reduce((sum, m) => sum + Number(m.rating), 0) / ratedManga.length).toFixed(1) 
      : 0;

    setStats({
      total: list.length,
      read,
      planned,
      dropped,
      avgRating: avg
    });
  };

  const saveNickname = async () => {
    await AsyncStorage.setItem(NICKNAME_KEY, nickname);
    setIsEditingNickname(false);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setProfileImage(uri);
      await saveProfilePhoto(uri);
    }
  };

  const confirmDeletePhoto = () => {
    if (!profileImage) return;
    Alert.alert("Видалити фото?", "Ви впевнені?", [
      { text: "Скасувати", style: "cancel" },
      { text: "Видалити", style: "destructive", onPress: async () => {
        setProfileImage(null);
        await saveProfilePhoto('');
      }}
    ]);
  };

  const StatBlock = ({ label, value, color }) => (
    <View style={styles.statBlock}>
      <Text style={[styles.statValue, { color: color || (isDarkMode ? '#fff' : '#000') }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <ScrollView style={[styles.container, isDarkMode ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={pickImage} 
          onLongPress={confirmDeletePhoto}
          style={[styles.avatarContainer, { borderColor: isDarkMode ? '#333' : '#ddd' }]}
        >
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatar} />
          ) : (
            <Ionicons name="person" size={60} color="#888" />
          )}
          <View style={styles.cameraIcon}>
            <Ionicons name="camera" size={14} color="#fff" />
          </View>
        </TouchableOpacity>
        
        {/* НІКНЕЙМ (Редагований) */}
        <View style={styles.nicknameContainer}>
          {isEditingNickname ? (
            <View style={styles.editRow}>
              <TextInput 
                style={[styles.nicknameInput, isDarkMode ? styles.textWhite : styles.textBlack]}
                value={nickname}
                onChangeText={setNickname}
                autoFocus
                onBlur={saveNickname}
              />
              <TouchableOpacity onPress={saveNickname}>
                <Ionicons name="checkmark-circle" size={28} color="#4caf50" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setIsEditingNickname(true)} style={styles.editRow}>
              <Text style={[styles.name, isDarkMode ? styles.textWhite : styles.textBlack]}>
                {nickname}
              </Text>
              <Ionicons name="pencil-sharp" size={18} color="#2196F3" style={{ marginLeft: 8, marginTop: 15 }} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.card, isDarkMode ? styles.cardDark : styles.cardLight]}>
        <Text style={[styles.cardTitle, isDarkMode ? styles.textWhite : styles.textBlack]}>Загальний прогрес</Text>
        <View style={styles.statsGrid}>
          <StatBlock label="Всього" value={stats.total} />
          <StatBlock label="Прочитано" value={stats.read} color="#4caf50" />
          <StatBlock label="В планах" value={stats.planned} color="#03A9F4" />
          <StatBlock label="Кинуто" value={stats.dropped} color="#f44336" />
        </View>
      </View>

      <View style={[styles.card, isDarkMode ? styles.cardDark : styles.cardLight]}>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={24} color="#FFD700" />
          <View style={{ marginLeft: 15 }}>
            <Text style={[styles.ratingText, isDarkMode ? styles.textWhite : styles.textBlack]}>
              Середня оцінка: <Text style={{ color: '#FFD700' }}>{stats.avgRating}</Text>
            </Text>
            <Text style={styles.statLabel}>На основі оцінених творів</Text>
          </View>
        </View>
      </View>

      <Text style={styles.hint}>Довге натискання на фото для видалення</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgLight: { backgroundColor: '#f5f5f5' },
  bgDark: { backgroundColor: '#121212' },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 20 },
  avatarContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center', borderWidth: 2, position: 'relative' },
  avatar: { width: 116, height: 116, borderRadius: 58 },
  cameraIcon: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#2196F3', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  
  nicknameContainer: { minHeight: 50, justifyContent: 'center' },
  editRow: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 22, fontWeight: 'bold', marginTop: 15 },
  nicknameInput: { fontSize: 22, fontWeight: 'bold', marginTop: 15, borderBottomWidth: 1, borderBottomColor: '#2196F3', minWidth: 150, textAlign: 'center' },

  card: { margin: 15, padding: 20, borderRadius: 15, elevation: 2 },
  cardLight: { backgroundColor: '#fff' },
  cardDark: { backgroundColor: '#1c1c1e' },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 1 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  statBlock: { alignItems: 'center', width: '25%' },
  statValue: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { fontSize: 12, color: '#888', marginTop: 5 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { fontSize: 18, fontWeight: 'bold' },
  textWhite: { color: '#fff' },
  textBlack: { color: '#000' },
  hint: { textAlign: 'center', color: '#888', fontSize: 11, marginTop: 10 }
});