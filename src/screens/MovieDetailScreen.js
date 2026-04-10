import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions, Alert } from 'react-native';
import firebase from '../firebase';
const firestore = firebase.firestore;

const { width, height } = Dimensions.get('window');

export default function MovieDetailScreen({ route, navigation }) {
  const { movie } = route.params;
  const [showtimes, setShowtimes] = useState([]);
  const [theaters, setTheaters] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const theatersSnapshot = await firestore().collection('theaters').get();
        const theatersMap = {};
        theatersSnapshot.docs.forEach(doc => {
          theatersMap[doc.id] = doc.data();
        });
        setTheaters(theatersMap);

        const showtimesSnapshot = await firestore()
          .collection('showtimes')
          .where('movieId', '==', movie.id)
          .get();
          
        const times = showtimesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        times.sort((a, b) => a.time - b.time);
        setShowtimes(times);
      } catch (error) {
        console.error(error);
        Alert.alert('Lỗi', 'Không thể tải dữ liệu rạp chiếu: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [movie]);

  const onBookShowtime = (showtime) => {
    navigation.navigate('Booking', { 
      movie, 
      showtime, 
      theater: theaters[showtime.theaterId] 
    });
  };

  const renderShowtime = (showtime) => {
    const d = new Date(showtime.time);
    const dateStr = d.toLocaleDateString('vi-VN');
    const timeStr = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    return (
      <TouchableOpacity 
        key={showtime.id} 
        style={styles.showtimeCard}
        onPress={() => onBookShowtime(showtime)}
      >
        <Text style={styles.showtimeTime}>{timeStr} - {dateStr}</Text>
        <Text style={styles.showtimePrice}>{showtime.price.toLocaleString()} đ</Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container} bounces={false}>
      <Image source={{ uri: movie.posterUrl }} style={styles.headerImage} />
      <View style={styles.overlay} />

      <View style={styles.content}>
        <Text style={styles.title}>{movie.title}</Text>
        <Text style={styles.duration}>⏳ Thời lượng: {movie.duration}</Text>
        
        <Text style={styles.sectionTitle}>Nội Dung Phim</Text>
        <Text style={styles.description}>{movie.description}</Text>

        <Text style={styles.sectionTitle}>Suất Chiếu Hiện Tại</Text>
        {loading ? (
          <ActivityIndicator color="#E50914" />
        ) : showtimes.length === 0 ? (
          <Text style={styles.description}>Chưa có lịch chiếu cho phim này.</Text>
        ) : (
          <View style={styles.theatersContainer}>
            {Object.keys(theaters).map(theaterId => {
              const timesForTheater = showtimes.filter(s => s.theaterId === theaterId);
              if (timesForTheater.length === 0) return null;
              
              return (
                <View key={theaterId} style={styles.theaterBlock}>
                  <Text style={styles.theaterName}>{theaters[theaterId].name}</Text>
                  <Text style={styles.theaterAddress}>{theaters[theaterId].address}</Text>
                  <View style={styles.timesRow}>
                    {timesForTheater.map(s => renderShowtime(s))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  headerImage: { width: width, height: height * 0.5, resizeMode: 'cover' },
  overlay: { ...StyleSheet.absoluteFillObject, height: height * 0.5, backgroundColor: 'rgba(0,0,0,0.4)' },
  content: { padding: 20, marginTop: -40, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: '#000', minHeight: height * 0.6 },
  title: { fontSize: 28, fontWeight: '900', color: '#FFF', marginBottom: 8 },
  duration: { fontSize: 14, color: '#AAA', marginBottom: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF', marginBottom: 10, marginTop: 10 },
  description: { fontSize: 15, lineHeight: 24, color: '#DDD', marginBottom: 20 },
  theatersContainer: { marginTop: 10 },
  theaterBlock: { marginBottom: 24 },
  theaterName: { fontSize: 18, fontWeight: 'bold', color: '#E50914' },
  theaterAddress: { fontSize: 14, color: '#888', marginBottom: 12, marginTop: 4 },
  timesRow: { flexDirection: 'row', flexWrap: 'wrap' },
  showtimeCard: { backgroundColor: '#1E1E1E', borderWidth: 1, borderColor: '#333', padding: 10, borderRadius: 8, marginRight: 10, marginBottom: 10, alignItems: 'center', minWidth: 100 },
  showtimeTime: { color: '#FFF', fontWeight: 'bold', fontSize: 14, marginBottom: 4 },
  showtimePrice: { color: '#AAA', fontSize: 12 }
});
