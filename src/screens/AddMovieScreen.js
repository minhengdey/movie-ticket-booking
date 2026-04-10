import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Image, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import firebase from '../firebase';

const firestore = firebase.firestore;
const storage = firebase.storage;

export default function AddMovieScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [posterUri, setPosterUri] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Lỗi", "Cần quyền truy cập thư viện ảnh!");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [2, 3], // Aspect ratio for movie poster
      quality: 0.6,
    });

    if (!pickerResult.canceled) {
      setPosterUri(pickerResult.assets[0].uri);
    }
  };

  const handleSaveMovie = async () => {
    if (!title || !description || !duration || !posterUri) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ tên phim, tóm tắt, thời lượng và chọn ảnh poster!');
      return;
    }

    setLoading(true);
    try {
      // 1. Chuyển URI ảnh thành Blob
      const response = await fetch(posterUri);
      const blob = await response.blob();

      // 2. Upload ảnh lên Firebase Storage
      const filename = `movie_posters/movie_${Date.now()}`;
      const reference = storage().ref().child(filename);
      await reference.put(blob);

      // 3. Lấy Download URL
      const downloadURL = await reference.getDownloadURL();

      // 4. Lưu thông tin phim vào báo Firestore
      const movieRef = firestore().collection('movies').doc();
      await movieRef.set({
        id: movieRef.id,
        title: title,
        description: description,
        duration: duration,
        posterUrl: downloadURL,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      Alert.alert("Thành công", "Đã thêm phim mới!", [
        { text: "Tuyệt vời", onPress: () => navigation.goBack() }
      ]);

    } catch (e) {
      console.error(e);
      Alert.alert('Lỗi', 'Không thể thêm phim: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.headerTitle}>Thêm Phim Mới</Text>
        
        <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage} disabled={loading}>
          {posterUri ? (
            <Image source={{ uri: posterUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.placeholderBg}>
              <Text style={styles.placeholderText}>📸 Chọn ảnh Poster</Text>
            </View>
          )}
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Tên Phim (VD: Lật Mặt 7)"
          placeholderTextColor="#888"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
          placeholder="Tóm tắt nội dung..."
          placeholderTextColor="#888"
          multiline
          value={description}
          onChangeText={setDescription}
        />
        <TextInput
          style={styles.input}
          placeholder="Thời lượng (VD: 120 phút)"
          placeholderTextColor="#888"
          value={duration}
          onChangeText={setDuration}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveMovie} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>LƯU PHIM</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#000',
    flexGrow: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 20,
    marginTop: 10,
  },
  imagePicker: {
    width: 160,
    height: 240, // 2:3 ratio
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
    marginBottom: 24,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#888',
    fontSize: 14,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  input: {
    width: '100%',
    backgroundColor: '#1E1E1E',
    color: '#FFF',
    padding: 16,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
  },
  saveBtn: {
    width: '100%',
    backgroundColor: '#E50914',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  }
});
