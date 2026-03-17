import React, { useState, useContext } from 'react';
import { View, Text, TextInput, StyleSheet, Image, ScrollView, Alert, TouchableOpacity, LayoutAnimation } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { saveManga } from '../utils/storage';
import { ThemeContext } from '../utils/ThemeContext';

const schema = yup.object({
  title: yup.string().required('Назва обов\'язкова'),
  status: yup.string().required('Оберіть статус'),
  type: yup.string(),
  rating: yup.number().typeError('Поставте оцінку').min(1, 'Мінімум 1 зірка').required('Поставте оцінку'),
  comment: yup.string(),
});

const typeOptions = [
  { l: 'Манга', v: 'manga' },
  { l: 'Манхва', v: 'manhwa' },
  { l: 'Маньхуа', v: 'manhua' },
  { l: 'Не вказано', v: '' }
];

const statusOptions = [
  { l: 'В планах', v: 'planned' },
  { l: 'Прочитано', v: 'read' },
  { l: 'Кинуто', v: 'dropped' },
];

export default function AddMangaScreen({ navigation }) {
  const [image, setImage] = useState(null);
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const { isDarkMode } = useContext(ThemeContext);

  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema), 
    defaultValues: { title: '', status: 'planned', type: '', rating: 0, comment: '' }
  });

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({ 
      mediaTypes: ImagePicker.MediaTypeOptions.Images, 
      allowsEditing: true, 
      aspect: [3, 4], 
      quality: 1 
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const onSubmit = async (data) => {
    if (!image) { Alert.alert("Увага", "Додайте постер"); return; }
    await saveManga({ id: Date.now().toString(), ...data, posterUri: image });
    Alert.alert('Успіх', 'Додано!');
    reset(); setImage(null);
    navigation.navigate('Home', { screen: 'HomeList' });
  };

  return (
    <ScrollView style={[styles.container, isDarkMode ? styles.bgDark : styles.bgLight]}>
      <TouchableOpacity onPress={pickImage} style={[styles.imagePicker, isDarkMode ? styles.pD : styles.pL]}>
        {image ? <Image source={{ uri: image }} style={styles.image} /> : <Ionicons name="add" size={40} color="#888" />}
      </TouchableOpacity>

      <Text style={[styles.label, isDarkMode && {color:'#fff'}]}>Назва:</Text>
      <Controller control={control} name="title" render={({ field: { onChange, value } }) => (
        <TextInput style={[styles.input, isDarkMode ? styles.inputDark : styles.inputLight]} onChangeText={onChange} value={value} placeholder="Назва..." placeholderTextColor="#888" />
      )} />
      {errors.title && <Text style={styles.error}>{errors.title.message}</Text>}

      {/* ОНОВЛЕНИЙ ВИБІР ТИПУ */}
      <Text style={[styles.label, isDarkMode && {color:'#fff'}]}>Тип (необов'язково):</Text>
      <Controller control={control} name="type" render={({ field: { onChange, value } }) => (
        <View>
          <TouchableOpacity 
            style={[styles.input, isDarkMode ? styles.inputDark : styles.inputLight, styles.pickerButton]} 
            onPress={() => { LayoutAnimation.easeInEaseOut(); setIsTypeOpen(!isTypeOpen); setIsStatusOpen(false); }}
          >
            <Text style={{color: isDarkMode ? '#fff':'#000'}}>{typeOptions.find(o=>o.v===value)?.l || 'Не вказано'}</Text>
            <Ionicons name={isTypeOpen ? "chevron-up" : "chevron-down"} size={20} color={isDarkMode ? "#fff" : "#888"} />
          </TouchableOpacity>
          {isTypeOpen && (
            <View style={[styles.dropdown, isDarkMode ? styles.inputDark : styles.inputLight]}>
              {typeOptions.map(o => (
                <TouchableOpacity key={o.v} style={styles.opt} onPress={() => { onChange(o.v); setIsTypeOpen(false); }}>
                  <Text style={{color: isDarkMode ? '#fff':'#555'}}>{o.l}</Text>
                  {value === o.v && <Ionicons name="checkmark" size={18} color="#2196F3" />}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )} />

      {/* ОНОВЛЕНИЙ ВИБІР СТАТУСУ */}
      <Text style={[styles.label, isDarkMode && {color:'#fff'}]}>Статус:</Text>
      <Controller control={control} name="status" render={({ field: { onChange, value } }) => (
        <View>
          <TouchableOpacity 
            style={[styles.input, isDarkMode ? styles.inputDark : styles.inputLight, styles.pickerButton]} 
            onPress={() => { LayoutAnimation.easeInEaseOut(); setIsStatusOpen(!isStatusOpen); setIsTypeOpen(false); }}
          >
            <Text style={{color: isDarkMode ? '#fff':'#000'}}>{statusOptions.find(o=>o.v===value)?.l || 'Оберіть статус'}</Text>
            <Ionicons name={isStatusOpen ? "chevron-up" : "chevron-down"} size={20} color={isDarkMode ? "#fff" : "#888"} />
          </TouchableOpacity>
          {isStatusOpen && (
            <View style={[styles.dropdown, isDarkMode ? styles.inputDark : styles.inputLight]}>
              {statusOptions.map(o => (
                <TouchableOpacity key={o.v} style={styles.opt} onPress={() => { onChange(o.v); setIsStatusOpen(false); }}>
                  <Text style={{color: isDarkMode ? '#fff':'#555'}}>{o.l}</Text>
                  {value === o.v && <Ionicons name="checkmark" size={18} color="#2196F3" />}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )} />

      <Text style={[styles.label, isDarkMode && {color:'#fff'}]}>Оцінка:</Text>
      <Controller control={control} name="rating" render={({ field: { onChange, value } }) => (
        <View style={styles.starsContainer}>
          <View style={styles.starsRow}>
            {[1,2,3,4,5,6,7,8,9,10].map(s => (
              <TouchableOpacity key={s} onPress={()=>onChange(s)}>
                <Ionicons name={s<=value?"star":"star-outline"} size={26} color={s<=value?"#FFD700":"#888"} />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.ratingValue, {color: value > 0 ? '#FFD700' : '#888'}]}>
            {value > 0 ? value : '-'}
          </Text>
        </View>
      )} />
      {errors.rating && <Text style={styles.error}>{errors.rating.message}</Text>}

      <Text style={[styles.label, isDarkMode && {color:'#fff'}]}>Коментар:</Text>
      <Controller control={control} name="comment" render={({ field: { onChange, value } }) => (
        <TextInput style={[styles.input, styles.textArea, isDarkMode ? styles.inputDark : styles.inputLight]} multiline onChangeText={onChange} value={value} placeholder="Твої враження..." placeholderTextColor="#888" />
      )} />

      <View style={styles.btnRow}>
        <TouchableOpacity style={[styles.btn, {backgroundColor:'#ff5252'}]} onPress={()=>{reset(); setImage(null);}}><Text style={styles.btnT}>Очистити</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.btn, {backgroundColor:'#2196F3'}]} onPress={handleSubmit(onSubmit)}><Text style={styles.btnT}>Зберегти</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  bgLight: { backgroundColor: '#fff' },
  bgDark: { backgroundColor: '#121212' },
  imagePicker: { width: 120, height: 160, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', borderRadius: 10, marginBottom: 20, borderWidth: 1, borderStyle: 'dashed' },
  pL: { backgroundColor: '#eee', borderColor: '#ccc' },
  pD: { backgroundColor: '#1e1e1e', borderColor: '#444' },
  image: { width: 120, height: 160, borderRadius: 10 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15 },
  input: { borderWidth: 1, padding: 12, borderRadius: 8, marginTop: 5 },
  inputLight: { borderColor: '#ccc' },
  inputDark: { borderColor: '#444', color: '#fff' },
  pickerButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dropdown: { marginTop: 2, borderRadius: 8, borderWidth: 1, borderColor: '#ccc', overflow: 'hidden' },
  opt: { padding: 12, borderBottomWidth: 0.5, borderColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  error: { color: 'red', fontSize: 12 },
  btn: { flex: 1, padding: 15, borderRadius: 10, alignItems: 'center' },
  btnT: { color: '#fff', fontWeight: 'bold' },
  textArea: { height: 80, textAlignVertical: 'top' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 30, marginBottom: 50 },
  starsContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 10, justifyContent: 'space-between' },
  starsRow: { flexDirection: 'row', flex: 1, flexWrap: 'wrap' },
  ratingValue: { fontSize: 24, fontWeight: 'bold', marginLeft: 15, minWidth: 30, textAlign: 'right' }
});