import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import firebase from '../firebase';
import * as Notifications from 'expo-notifications';
const auth = firebase.auth;
const firestore = firebase.firestore;

export default function BookingScreen({ route, navigation }) {
  const { movie, showtime, theater } = route.params;
  const [quantity, setQuantity] = useState(1);
  const [booking, setBooking] = useState(false);

  const increase = () => setQuantity(q => q + 1);
  const decrease = () => setQuantity(q => (q > 1 ? q - 1 : 1));

  const totalPrice = quantity * showtime.price;

  const handleBook = async () => {
    setBooking(true);
    try {
      const user = auth().currentUser;
      if (!user) {
        Alert.alert('Lỗi', 'Bạn cần đăng nhập để đặt vé');
        return;
      }

      // Lưu vé lên Firestore
      const ticketRef = firestore().collection('tickets').doc();
      await ticketRef.set({
        id: ticketRef.id,
        userId: user.uid,
        userName: user.displayName || user.email,
        movieId: movie.id,
        movieTitle: movie.title,
        theaterId: theater.id,
        theaterName: theater.name,
        showtimeId: showtime.id,
        time: showtime.time,
        quantity,
        totalPrice,
        bookingTime: firebase.firestore.FieldValue.serverTimestamp()
      });

      // Lên lịch Push Notification nhắc nhở
      // Nhắc nhở trước giờ chiếu 10 phút, hoặc đúng giờ nếu thời gian quá sát
      const showTimeDate = new Date(showtime.time);
      let triggerDate = new Date(showTimeDate.getTime() - 10 * 60000); // Trừ 10 phút
      if (triggerDate < new Date()) {
        triggerDate = new Date(Date.now() + 60000); // Nếu ngày đã qua hoặc quá sát, set 1 phút sau để test!
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎥 Sắp đến giờ chiếu rồi!',
          body: `Phim ${movie.title} tại ${theater.name} sẽ bắt đầu lúc ${showTimeDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}. Nhấn để xem vé!`,
          data: { ticketId: ticketRef.id },
          sound: "default"
        },
        trigger: { date: triggerDate },
      });

      Alert.alert(
        'Thành Công!',
        'Vé của bạn đã được đặt. Đã tự động lên lịch Gửi Thông Báo nhắc nhở sắp đến giờ chiếu!',
        [{ text: 'Về Trang Chủ', onPress: () => navigation.navigate('Home') }]
      );

    } catch (e) {
      console.error(e);
      Alert.alert('Lỗi', 'Không thể đặt vé: ' + e.message);
    } finally {
      setBooking(false);
    }
  };

  const d = new Date(showtime.time);
  const dateStr = d.toLocaleDateString('vi-VN');
  const timeStr = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={styles.container}>
      <View style={styles.movieInfo}>
        <Image source={{ uri: movie.posterUrl }} style={styles.poster} />
        <View style={styles.movieTextGroup}>
          <Text style={styles.movieTitle}>{movie.title}</Text>
          <Text style={styles.theaterName}>{theater.name}</Text>
          <Text style={styles.timeStr}>{timeStr} - {dateStr}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.label}>Số lượng vé:</Text>
        <View style={styles.quantityRow}>
          <TouchableOpacity style={styles.btnQuantity} onPress={decrease}>
            <Text style={styles.btnText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantityNum}>{quantity}</Text>
          <TouchableOpacity style={styles.btnQuantity} onPress={increase}>
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>Tạm Tính:</Text>
          <Text style={styles.totalPrice}>{totalPrice.toLocaleString()} đ</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.bookButton} 
        onPress={handleBook}
        disabled={booking}
      >
        {booking ? <ActivityIndicator color="#FFF" /> : <Text style={styles.bookButtonText}>XÁC NHẬN ĐẶT VÉ</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  movieInfo: { flexDirection: 'row', backgroundColor: '#1E1E1E', borderRadius: 12, padding: 16, marginBottom: 30 },
  poster: { width: 80, height: 120, borderRadius: 8 },
  movieTextGroup: { flex: 1, marginLeft: 16, justifyContent: 'center' },
  movieTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginBottom: 8 },
  theaterName: { fontSize: 16, color: '#E50914', marginBottom: 8 },
  timeStr: { fontSize: 14, color: '#AAA' },
  body: { flex: 1 },
  label: { fontSize: 18, color: '#FFF', marginBottom: 16 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 40 },
  btnQuantity: { backgroundColor: '#333', width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  quantityNum: { color: '#FFF', fontSize: 24, marginHorizontal: 30, fontWeight: 'bold' },
  summaryBox: { backgroundColor: '#1E1E1E', padding: 20, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { color: '#FFF', fontSize: 18 },
  totalPrice: { color: '#E50914', fontSize: 24, fontWeight: 'bold' },
  bookButton: { backgroundColor: '#E50914', padding: 18, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  bookButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});
