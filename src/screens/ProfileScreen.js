import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import firebase from '../firebase';
const auth = firebase.auth;
const storage = firebase.storage;
const firestore = firebase.firestore;

export default function ProfileScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const user = auth().currentUser;
  
  // Trạng thái cục bộ cho avatar
  const [avatar, setAvatar] = useState(null);

  useEffect(() => {
    if (user?.photoURL) {
      setAvatar(user.photoURL);
    }
  }, [user]);

  const handlePickImage = async () => {
    // Xin quyền truy cập thư viện ảnh
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Lỗi", "Cần quyền truy cập thư viện ảnh để tải lên avatar!");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!pickerResult.canceled) {
      uploadImage(pickerResult.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    setLoading(true);
    try {
      // 1. Chuyển đổi URI file ảnh thành Blob (dữ liệu nhị phân)
      const response = await fetch(uri);
      const blob = await response.blob();

      // 2. Định nghĩa thư mục con trên Firebase Storage
      const filename = `avatars/${user.uid}`;
      const reference = storage().ref().child(filename);

      // 3. Tải lên Storage
      await reference.put(blob);

      // 4. Lấy link URL tải về của bức ảnh
      const downloadURL = await reference.getDownloadURL();

      // 5. Cập nhật hồ sơ Firebase Auth
      await user.updateProfile({
        photoURL: downloadURL
      });

      // 6. Cập nhật hồ sơ trong Bảng Firestore `users`
      await firestore().collection('users').doc(user.uid).update({
        photoURL: downloadURL
      });

      setAvatar(downloadURL);
      Alert.alert("Thành công!", "Ảnh đại diện đã được cập nhật.");
      
    } catch (e) {
      console.error(e);
      Alert.alert("Lỗi", "Upload ảnh thất bại: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await auth().signOut();
      navigation.replace('Login');
    } catch (e) {
      console.log(e);
    }
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePickImage} disabled={loading}>
          <Image 
            source={avatar ? { uri: avatar } : { uri: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png' }} 
            style={styles.avatar} 
          />
          <View style={styles.editIconBadge}>
            <Text style={styles.editIconText}>📷</Text>
          </View>
        </TouchableOpacity>
        
        <Text style={styles.name}>{user.displayName || "Người dùng"}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>

      <View style={styles.body}>
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#E50914" />
            <Text style={{color:'#fff', marginTop:10}}>Đang tải ảnh lên...</Text>
          </View>
        )}
        
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>ĐĂNG XUẤT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', alignItems: 'center' },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 40 },
  avatar: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: '#E50914' },
  editIconBadge: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#E50914', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#000' },
  editIconText: { fontSize: 16 },
  name: { fontSize: 26, fontWeight: 'bold', color: '#FFF', marginTop: 16 },
  email: { fontSize: 16, color: '#AAA', marginTop: 4 },
  body: { flex: 1, width: '100%', padding: 20, alignItems: 'center' },
  logoutBtn: { backgroundColor: '#333', paddingVertical: 14, paddingHorizontal: 40, borderRadius: 8, marginTop: 'auto', marginBottom: 40, width: '100%', alignItems: 'center' },
  logoutBtnText: { color: '#E50914', fontSize: 16, fontWeight: 'bold' },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 10 }
});
