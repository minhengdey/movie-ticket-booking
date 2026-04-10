import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBSSprmqOo5jWpVg7qIFT0ROAGC3qG3sRE",
  authDomain: "movie-ticket-booking-44afd.firebaseapp.com",
  projectId: "movie-ticket-booking-44afd",
  storageBucket: "movie-ticket-booking-44afd.firebasestorage.app",
  messagingSenderId: "348532247261",
  appId: "1:348532247261:android:aa8ca3178db4945ff2a934"
};

// Khởi tạo Firebase nếu chưa được khởi tạo
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export default firebase;
