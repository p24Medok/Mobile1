import React, { useState, useContext } from 'react';
import { 
  View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, 
  TextInput, Alert, Dimensions, LayoutAnimation, KeyboardAvoidingView, Platform 
} from 'react-native';
import { ThemeContext } from '../utils/ThemeContext';
import { updateManga } from '../utils/storage';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const statusMap = {
  read: 'Прочитано',
  planned: 'В планах',
  dropped: 'Кинуто',
};

const typeMap = {
  manga: 'Манга',
  manhwa: 'Манхва',
  manhua: 'Маньхуа',
  '': 'Не вказано'
};

export default function MangaDetailsScreen({ route, navigation }) {
  const { manga } = route.params;
  const { isDarkMode } = useContext(ThemeContext);

  // Стейт для редагування
  const [status, setStatus] = useState(manga.status);
  const [rating, setRating] = useState(Number(manga.rating));
  const [type, setType] = useState(manga.type || '');
  const [newComment, setNewComment] = useState('');
  const [isTypeEdit, setIsTypeEdit] = useState(false);

  // Розбиваємо коментарі на масив для окремого видалення
  const notesArray = manga.comment ? manga.comment.split('\n\n').filter(n => n.trim() !== '') : [];

  const hasChanges = status !== manga.status || rating !== Number(manga.rating) || type !== (manga.type || '') || newComment.trim() !== '';

  const handleSave = async () => {
    let comment = manga.comment || '';
    if (newComment.trim()) {
      const date = new Date().toLocaleDateString('uk-UA');
      const separator = comment ? '\n\n' : '';
      comment = `[${date}]: ${newComment.trim()}` + separator + comment;
    }

    const updated = { ...manga, status, rating, type, comment };
    await updateManga(updated);
    Alert.alert("Збережено", "Зміни успішно застосовано!");
    setNewComment('');
    navigation.setParams({ manga: updated });
  };

  const deleteNote = (idx) => {
    Alert.alert("Видалити нотатку?", "Цей запис буде видалено назавжди.", [
      { text: "Скасувати", style: "cancel" },
      { text: "Видалити", style: "destructive", onPress: async () => {
        const updatedNotes = notesArray.filter((_, i) => i !== idx).join('\n\n');
        const updated = { ...manga, comment: updatedNotes };
        await updateManga(updated);
        navigation.setParams({ manga: updated });
      }}
    ]);
  };

  const StatusBtn = ({v, l, c}) => (
    <TouchableOpacity 
      onPress={()=>setStatus(v)} 
      style={[styles.statusBtn, { backgroundColor: status === v ? c : (isDarkMode ? '#2c2c2e' : '#e0e0e0') }]}
    >
      <Text style={{ color: status === v ? '#fff' : (isDarkMode ? '#aaa' : '#666'), fontWeight: 'bold' }}>{l}</Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : null}>
      <ScrollView style={[styles.container, isDarkMode ? styles.bgDark : styles.bgLight]} bounces={false}>
        
        {/* ПОСТЕР (Contain щоб не обрізався) */}
        <View style={[styles.posterContainer, isDarkMode ? {backgroundColor: '#000'} : {backgroundColor: '#ccc'}]}>
          {manga.posterUri ? (
            <Image source={{ uri: manga.posterUri }} style={styles.fullPoster} resizeMode="contain" />
          ) : (
            <Ionicons name="image-outline" size={60} color="#888" />
          )}
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, isDarkMode ? styles.textDark : styles.textLight]}>{manga.title}</Text>
          
          {/* ВИБІР ТИПУ */}
          <TouchableOpacity 
            style={styles.typeSelector} 
            onPress={() => { LayoutAnimation.easeInEaseOut(); setIsTypeEdit(!isTypeEdit); }}
          >
            <Text style={[styles.typeSubText, isDarkMode ? styles.textDarkDim : styles.textLightDim]}>
              Тип: <Text style={{fontWeight: 'bold', color: '#2196F3'}}>{typeMap[type]}</Text>
            </Text>
            <Ionicons name="pencil-outline" size={14} color="#2196F3" style={{marginLeft: 5}} />
          </TouchableOpacity>

          {isTypeEdit && (
            <View style={styles.typePickRow}>
              {[
                { label: 'Манга', value: 'manga', color: '#673ab7' },
                { label: 'Манхва', value: 'manhwa', color: '#ff9800' },
                { label: 'Маньхуа', value: 'manhua', color: '#00bcd4' }
              ].map(t => (
                <TouchableOpacity 
                  key={t.value} 
                  onPress={() => { setType(t.value); setIsTypeEdit(false); }}
                  style={[styles.typeChip, { backgroundColor: type === t.value ? t.color : (isDarkMode ? '#2c2c2e' : '#eee') }]}
                >
                  <Text style={{ color: type === t.value ? '#fff' : (isDarkMode ? '#aaa' : '#888'), fontWeight: 'bold' }}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* КАРТКА ОЦІНКИ ТА СТАТУСУ */}
          <View style={[styles.card, isDarkMode ? styles.cardDark : styles.cardLight]}>
            <Text style={[styles.cardTitle, isDarkMode ? styles.textDark : styles.textLight]}>Оцінка: {rating}/10</Text>
            <View style={styles.starsRow}>
              {[1,2,3,4,5,6,7,8,9,10].map(s => (
                <TouchableOpacity key={s} onPress={()=>setRating(s)}>
                  <Ionicons name={s <= rating ? "star" : "star-outline"} size={26} color="#FFD700" />
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.statusRow}>
              <StatusBtn v="planned" l="В планах" c="#03A9F4" />
              <StatusBtn v="read" l="Читаю" c="#4caf50" />
              <StatusBtn v="dropped" l="Кинуто" c="#f44336" />
            </View>
          </View>

          {/* НОВИЙ КОМЕНТАР */}
          <View style={[styles.card, isDarkMode ? styles.cardDark : styles.cardLight]}>
            <Text style={[styles.cardTitle, {textAlign: 'left', fontSize: 14}, isDarkMode ? styles.textDark : styles.textLight]}>Додати запис:</Text>
            <TextInput 
              style={[styles.input, isDarkMode ? styles.inputDark : styles.inputLight]} 
              multiline 
              placeholder="Які враження?" 
              placeholderTextColor="#888" 
              value={newComment} 
              onChangeText={setNewComment} 
            />
          </View>

          {/* ІСТОРІЯ НОТАТОК */}
          {notesArray.map((note, index) => (
            <View key={index} style={[styles.noteBlock, isDarkMode ? styles.cardDark : styles.cardLight]}>
              <Text style={[styles.noteText, isDarkMode ? styles.textDark : styles.textLight]}>{note}</Text>
              <TouchableOpacity onPress={() => deleteNote(index)}>
                <Ionicons name="trash-outline" size={20} color="red" />
              </TouchableOpacity>
            </View>
          ))}

          <View style={{height: 120}} />
        </View>
      </ScrollView>

      {/* КНОПКА ЗБЕРЕГТИ */}
      {hasChanges && (
        <View style={[styles.saveContainer, isDarkMode ? styles.bgDark : styles.bgLight]}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Зберегти зміни</Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgLight: { backgroundColor: '#f0f2f5' },
  bgDark: { backgroundColor: '#0a0a0a' },
  posterContainer: { width: width, height: 400, justifyContent: 'center', alignItems: 'center' },
  fullPoster: { width: '100%', height: '100%' },
  content: { padding: 15 },
  title: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 5 },
  typeSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  typeSubText: { fontSize: 14, fontStyle: 'italic' },
  typePickRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 20 },
  typeChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  card: { padding: 15, borderRadius: 15, marginBottom: 15, elevation: 2 },
  cardLight: { backgroundColor: '#fff' },
  cardDark: { backgroundColor: '#1c1c1e' },
  cardTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 15 },
  statusRow: { flexDirection: 'row', gap: 8 },
  statusBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  input: { minHeight: 80, textAlignVertical: 'top', padding: 10, borderRadius: 10, borderWidth: 1, marginTop: 10 },
  inputLight: { backgroundColor: '#f9f9f9', borderColor: '#eee' },
  inputDark: { backgroundColor: '#2c2c2e', borderColor: '#333', color: '#fff' },
  noteBlock: { flexDirection: 'row', padding: 15, borderRadius: 12, marginBottom: 10, alignItems: 'center' },
  noteText: { flex: 1, fontSize: 15, lineHeight: 22 },
  saveContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 15, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.1)' },
  saveBtn: { backgroundColor: '#4caf50', padding: 15, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  textDark: { color: '#fff' },
  textLight: { color: '#000' },
  textDarkDim: { color: '#aaa' },
  textLightDim: { color: '#666' },
});