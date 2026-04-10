import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import firebase from '../firebase';
const auth = firebase.auth;
const firestore = firebase.firestore;

const sampleMovies = [
  {
    id: 'm1',
    title: 'Dune: Part Two',
    description: 'Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BODdjMjM3ZGItMThhNy00ZTEzLTgxZWQtMjc3NDI4Yzc5YWRiXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    duration: '166 phút'
  },
  {
    id: 'm2',
    title: 'Godzilla x Kong',
    description: 'Hai siêu Titan cổ đại, Godzilla và Kong, đụng độ trong một trận chiến hoành tráng.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BZTUxMDlkYzEtYWI5OS00NTcxLWEwZGYtYmJhZDFlYTE4MDI3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    duration: '115 phút'
  },
  {
    id: 'm3',
    title: 'Lật Mặt 7',
    description: 'Một câu chuyện cảm động về tình cảm gia đình, tình yêu và sự hy sinh của người mẹ.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNWUwY2Y0MDMtNTFlMC00MThhLWE1YmMtNThmOTRjZjZiZjBiXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    duration: '138 phút'
  },
  {
    id: 'm4',
    title: 'Kung Fu Panda 4',
    description: 'Po đang chuẩn bị trở thành thủ lĩnh tinh thần của Thung lũng Bình Yên và huấn luyện chiến binh mới.',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BODBiMDRkZDgtZTVkMy00YTdiLWJlNjktMDEyNmUwOTEwMzFlXkEyXkFqcGdeQXVyMTE0MzQwMjgz._V1_FMjpg_UX1000_.jpg',
    duration: '94 phút'
  }
];

export default function HomeScreen({ navigation }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity style={styles.logoutBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.logoutText}>👤 Hồ Sơ</Text>
        </TouchableOpacity>
      ),
    });

    const unsubscribe = firestore()
      .collection('movies')
      .onSnapshot(
        querySnapshot => {
          if (!querySnapshot) return;
          const moviesData = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          }));
          setMovies(moviesData);
          setLoading(false);
          setErrorMsg('');
        },
        error => {
          console.error(error);
          setLoading(false);
          if(error.code === 'permission-denied') {
            setErrorMsg('Chưa cấp quyền Firestore. Hãy chỉnh Rules thành allow read, write: if true;');
          } else {
            setErrorMsg('Không thể tải dữ liệu: ' + error.message);
          }
        }
      );

    return () => unsubscribe();
  }, [navigation]);

  const handleLogout = async () => {
    try {
      await auth().signOut();
      navigation.replace('Login');
    } catch (e) {
      console.log(e);
    }
  };

  const initData = async () => {
    try {
      setLoading(true);
      const batch = firestore().batch();
      sampleMovies.forEach(movie => {
        const ref = firestore().collection('movies').doc(movie.id);
        batch.set(ref, movie);
      });
      
      const theaters = [
        { id: 't1', name: 'CGV Vincom', address: 'Quận 1, TP.HCM' }
      ];
      theaters.forEach(t => {
        const ref = firestore().collection('theaters').doc(t.id);
        batch.set(ref, t);
      });

      // Tạo giờ chiếu lúc 11h30 hôm nay
      const showtime1130 = new Date();
      showtime1130.setHours(11, 30, 0, 0);

      const showtimes = [
        { id: 's1', movieId: 'm1', theaterId: 't1', time: showtime1130.getTime(), price: 120000 },
        { id: 's2', movieId: 'm2', theaterId: 't1', time: showtime1130.getTime() + 7200000, price: 100000 },
        { id: 's3', movieId: 'm3', theaterId: 't1', time: showtime1130.getTime() + 3600000, price: 90000 },
        { id: 's4', movieId: 'm4', theaterId: 't1', time: showtime1130.getTime() + 5400000, price: 90000 },
      ];
      
      showtimes.forEach(s => {
        const ref = firestore().collection('showtimes').doc(s.id);
        batch.set(ref, s);
      });

      await batch.commit();
      Alert.alert('Thành công', 'Đã khởi tạo dữ liệu mẫu (Có suất 11h30 hôm nay)');
    } catch (error) {
      console.error(error);
      Alert.alert('Lỗi', 'Cần vào Firebase -> Firestore -> Rules sửa thành allow read, write: if true; \nChi tiết lỗi: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderMovie = ({ item }) => (
    <TouchableOpacity 
      style={styles.movieCard}
      onPress={() => navigation.navigate('MovieDetail', { movie: item })}
      activeOpacity={0.8}
    >
      <Image source={{ uri: item.posterUrl }} style={styles.poster} />
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle}>{item.title}</Text>
        <Text style={styles.movieDuration}>⏳ {item.duration}</Text>
        <TouchableOpacity 
          style={styles.bookBtn}
          onPress={() => navigation.navigate('MovieDetail', { movie: item })}
        >
          <Text style={styles.bookBtnText}>Đặt Vé</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerParams}>
        <ActivityIndicator size="large" color="#E50914" />
        <Text style={{color: '#fff', marginTop: 10}}>Đang tải danh sách phim...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {errorMsg ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, {color: '#E50914', textAlign: 'center', marginHorizontal: 20}]}>{errorMsg}</Text>
        </View>
      ) : movies.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Chưa có phim nào.</Text>
          <TouchableOpacity style={styles.initBtn} onPress={initData}>
            <Text style={styles.initBtnText}>Khởi tạo Dữ liệu mẫu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={item => item.id}
          renderItem={renderMovie}
          contentContainerStyle={styles.listContainer}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centerParams: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  listContainer: { padding: 16 },
  movieCard: {
    flexDirection: 'row', backgroundColor: '#1E1E1E', borderRadius: 12, marginBottom: 16, overflow: 'hidden'
  },
  poster: { width: 120, height: 180, resizeMode: 'cover' },
  movieInfo: { flex: 1, padding: 16, justifyContent: 'space-between' },
  movieTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF', marginBottom: 8 },
  movieDuration: { fontSize: 14, color: '#AAA', marginBottom: 16 },
  bookBtn: { backgroundColor: '#E50914', paddingVertical: 10, borderRadius: 6, alignItems: 'center' },
  bookBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  logoutBtn: { marginRight: 10 },
  logoutText: { color: '#E50914', fontWeight: 'bold' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#FFF', fontSize: 18, marginBottom: 20 },
  initBtn: { backgroundColor: '#E50914', padding: 12, borderRadius: 8 },
  initBtnText: { color: '#FFF', fontWeight: 'bold' }
});
