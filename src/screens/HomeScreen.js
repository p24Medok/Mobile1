import React, { useState, useCallback, useContext, useRef } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Alert, 
  TextInput, Modal, Animated, Dimensions, TouchableWithoutFeedback,
  LayoutAnimation, Platform, UIManager // Додано для анімацій
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMangaList, deleteManga } from '../utils/storage';
import { ThemeContext } from '../utils/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

// Увімкнення анімацій для Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width } = Dimensions.get('window');
const statusMap = { read: 'Прочитано', planned: 'В планах', dropped: 'Кинуто' };
const typeMap = { manga: 'Манга', manhwa: 'Манхва', manhua: 'Маньхуа', '': 'Тип не вказано' };

const getRatingColor = (rating) => {
  const r = Number(rating);
  if (r >= 1 && r <= 3) return '#ff5252';
  if (r >= 4 && r <= 6) return '#FFC107';
  if (r >= 7 && r <= 9) return '#4caf50';
  if (r === 10) return '#9c27b0';
  return '#FFD700'; 
};

export default function HomeScreen({ navigation }) {
  const [mangaList, setMangaList] = useState([]);
  const { isDarkMode } = useContext(ThemeContext);
  const [filter, setFilter] = useState('all'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('default');
  const slideAnim = useRef(new Animated.Value(width)).current;

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await getMangaList();
    // Анімація при кожному завантаженні або зміні фільтра
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMangaList(data);
  };

  const openModal = () => {
    setModalVisible(true);
    Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  };

  const closeModal = () => {
    Animated.timing(slideAnim, { toValue: width, duration: 250, useNativeDriver: true }).start(() => setModalVisible(false));
  };

  const clearFilters = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTypeFilter('all');
    setSortOrder('default');
  };

  const handleDelete = (id, title) => {
    Alert.alert("Видалення", `Видалити "${title}"?`, [
      { text: "Скасувати", style: "cancel" },
      { text: "Видалити", style: "destructive", onPress: async () => { 
          // Анімація "згортання" списку при видаленні
          LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
          await deleteManga(id); 
          loadData(); 
        } 
      }
    ]);
  };

  let processedManga = [...mangaList];
  if (searchQuery) processedManga = processedManga.filter(m => m.title.toLowerCase().includes(searchQuery.toLowerCase()));
  if (filter !== 'all') processedManga = processedManga.filter(m => m.status === filter);
  if (typeFilter !== 'all') processedManga = processedManga.filter(m => m.type === typeFilter);
  if (sortOrder === 'asc') processedManga.sort((a, b) => a.title.localeCompare(b.title));
  else if (sortOrder === 'desc') processedManga.sort((a, b) => b.title.localeCompare(a.title));

  const getFilterButtonStyle = (f) => {
    if (filter !== f) return isDarkMode ? styles.filterBtnDark : styles.filterBtnLight;
    if (f === 'all') return { backgroundColor: '#FFC107' };
    if (f === 'read') return { backgroundColor: '#4caf50' };
    if (f === 'planned') return { backgroundColor: '#03A9F4' };
    if (f === 'dropped') return { backgroundColor: '#f44336' };
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={[styles.card, isDarkMode ? styles.cardDark : styles.cardLight]} onPress={() => navigation.navigate('Details', { manga: item })} activeOpacity={0.8}>
      <Image source={item.posterUri ? { uri: item.posterUri } : null} style={styles.poster} />
      <View style={styles.info}>
        <Text style={[styles.title, isDarkMode ? styles.textDark : styles.textLight]} numberOfLines={1}>{item.title}</Text>
        <Text style={{color: '#2196F3', fontSize: 13}}>{typeMap[item.type] || 'Тип не вказано'}</Text>
        <Text style={isDarkMode ? styles.textDarkDim : styles.textLightDim}>Оцінка: <Text style={{ color: getRatingColor(item.rating), fontWeight: 'bold' }}>{item.rating}</Text></Text>
        <Text style={isDarkMode ? styles.textDarkDim : styles.textLightDim}>Статус: {statusMap[item.status]}</Text>
      </View>
      <TouchableOpacity onPress={() => handleDelete(item.id, item.title)} style={styles.delBtn}>
        <Ionicons name="trash-outline" size={22} color="red" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, isDarkMode ? styles.bgDark : styles.bgLight]}>
      <View style={[styles.header, isDarkMode ? styles.cardDark : styles.cardLight]}>
        <View style={[styles.searchBar, isDarkMode ? styles.bgDark : styles.bgLight]}>
          <Ionicons name="search" size={18} color="#888" />
          <TextInput 
            style={[styles.searchInput, isDarkMode ? styles.textDark : styles.textLight]} 
            placeholder="Знайти..." 
            value={searchQuery} 
            onChangeText={(text) => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setSearchQuery(text);
            }}
            placeholderTextColor="#888"
          />
        </View>
        <TouchableOpacity onPress={openModal} style={{marginLeft: 15}}>
          <Ionicons name="options-outline" size={28} color={isDarkMode ? "#fff" : "#000"} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabsRow}>
        {['all', 'read', 'planned', 'dropped'].map(f => (
          <TouchableOpacity key={f} onPress={() => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setFilter(f);
          }} style={[styles.tab, getFilterButtonStyle(f)]}>
            <Text style={{color: filter === f ? '#fff' : (isDarkMode ? '#fff' : '#000'), fontSize: 11, fontWeight: 'bold'}}>
              {f === 'all' ? 'Всі' : statusMap[f]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList data={processedManga} keyExtractor={item => item.id} renderItem={renderItem} />

      <Modal visible={isModalVisible} transparent={true} animationType="none">
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <Animated.View style={[styles.drawer, isDarkMode ? styles.cardDark : styles.cardLight, { transform: [{ translateX: slideAnim }] }]}>
                <View style={styles.drawerHeader}>
                  <Text style={[styles.drawerTitle, isDarkMode ? styles.textDark : styles.textLight]}>Фільтри</Text>
                  <TouchableOpacity onPress={closeModal}><Ionicons name="close" size={30} color={isDarkMode ? "#fff" : "#000"} /></TouchableOpacity>
                </View>

                <Text style={[styles.subTitle, isDarkMode ? styles.textDarkDim : styles.textLightDim]}>Сортування:</Text>
                <View style={styles.column}>
                  {[{ l: 'А - Я', v: 'asc' }, { l: 'Я - А', v: 'desc' }, { l: 'За датою', v: 'default' }].map(o => (
                    <TouchableOpacity 
                      key={o.v} 
                      onPress={() => {
                        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                        setSortOrder(o.v);
                      }} 
                      style={[styles.squareBtn, sortOrder === o.v ? { backgroundColor: '#2196F3' } : (isDarkMode ? styles.filterBtnDark : styles.filterBtnLight)]}
                    >
                      <Text style={[styles.btnText, sortOrder === o.v ? {color: '#fff'} : (isDarkMode ? styles.textDark : styles.textLight)]}>{o.l}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.subTitle, { marginTop: 25 }, isDarkMode ? styles.textDarkDim : styles.textLightDim]}>Тип твору:</Text>
                <View style={styles.column}>
                  {[{ l: 'Манга', v: 'manga', c: '#673ab7' }, { l: 'Манхва', v: 'manhwa', c: '#ff9800' }, { l: 'Маньхуа', v: 'manhua', c: '#00bcd4' }, { l: 'Всі', v: 'all', c: '#9e9e9e' }].map(o => (
                    <TouchableOpacity 
                      key={o.v} 
                      onPress={() => {
                        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                        setTypeFilter(o.v);
                      }} 
                      style={[styles.squareBtn, typeFilter === o.v ? { backgroundColor: o.c } : (isDarkMode ? styles.filterBtnDark : styles.filterBtnLight)]}
                    >
                      <Text style={[styles.btnText, typeFilter === o.v ? {color: '#fff'} : (isDarkMode ? styles.textDark : styles.textLight)]}>{o.l}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity onPress={clearFilters} style={styles.resetBtn}>
                   <Text style={{color: '#fff', fontWeight: 'bold'}}>Очистити все</Text>
                </TouchableOpacity>
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgLight: { backgroundColor: '#f5f5f5' },
  bgDark: { backgroundColor: '#121212' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 15, elevation: 2 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, height: 40, borderRadius: 20 },
  searchInput: { flex: 1, marginLeft: 10 },
  tabsRow: { flexDirection: 'row', padding: 10, justifyContent: 'space-between' },
  tab: { flex: 1, marginHorizontal: 3, paddingVertical: 8, borderRadius: 5, alignItems: 'center', backgroundColor: '#e0e0e0' },
  filterBtnLight: { backgroundColor: '#e0e0e0' },
  filterBtnDark: { backgroundColor: '#2c2c2e' },
  card: { flexDirection: 'row', margin: 10, borderRadius: 10, overflow: 'hidden', elevation: 2 },
  cardLight: { backgroundColor: '#fff' },
  cardDark: { backgroundColor: '#1c1c1e' },
  poster: { width: 80, height: 110, backgroundColor: '#eee' },
  info: { flex: 1, padding: 12 },
  title: { fontSize: 18, fontWeight: 'bold' },
  delBtn: { padding: 15, justifyContent: 'center' },
  textDark: { color: '#fff' },
  textLight: { color: '#000' },
  textDarkDim: { color: '#aaa' },
  textLightDim: { color: '#666' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', flexDirection: 'row' },
  drawer: { width: '80%', height: '100%', padding: 20, paddingTop: 50 },
  drawerHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  drawerTitle: { fontSize: 24, fontWeight: 'bold' },
  subTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 10 },
  column: { gap: 10 },
  squareBtn: { padding: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontWeight: 'bold', fontSize: 16 },
  resetBtn: { marginTop: 'auto', backgroundColor: '#ff5252', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 }
});