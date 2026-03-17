import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@manga_list';

export const saveManga = async (newManga) => {
  try {
    const existingData = await getMangaList();
    const updatedData = [...existingData, newManga];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
  } catch (e) {
    console.error('Помилка збереження', e);
  }
};

export const getMangaList = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Помилка читання', e);
    return [];
  }
};

// НОВА ФУНКЦІЯ ВИДАЛЕННЯ
export const deleteManga = async (id) => {
  try {
    const existingData = await getMangaList();
    // Фільтруємо масив: залишаємо всі елементи, крім того, який треба видалити
    const updatedData = existingData.filter(manga => manga.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
  } catch (e) {
    console.error('Помилка видалення', e);
  }
};
// НОВА ФУНКЦІЯ ОНОВЛЕННЯ
export const updateManga = async (updatedManga) => {
  try {
    const existingData = await getMangaList();
    // Проходимось по масиву. Якщо id збігається — замінюємо об'єкт, якщо ні — залишаємо старий
    const newData = existingData.map(item => 
      item.id === updatedManga.id ? updatedManga : item
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  } catch (e) {
    console.error('Помилка оновлення', e);
  }
};
const PROFILE_PHOTO_KEY = '@profile_photo';

// Зберегти фото профілю
export const saveProfilePhoto = async (uri) => {
  try {
    await AsyncStorage.setItem(PROFILE_PHOTO_KEY, uri);
  } catch (e) {
    console.error('Помилка збереження фото профілю', e);
  }
};

// Отримати фото профілю
export const getProfilePhoto = async () => {
  try {
    return await AsyncStorage.getItem(PROFILE_PHOTO_KEY);
  } catch (e) {
    console.error('Помилка отримання фото профілю', e);
    return null;
  }
};