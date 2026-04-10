import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MovieDetailScreen from '../screens/MovieDetailScreen';
import BookingScreen from '../screens/BookingScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{
          headerStyle: { backgroundColor: '#1E1E1E' },
          headerTintColor: '#E50914', // Netflix-like red
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#000000' } // Dark mode default
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Đang Chiếu' }} />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Hồ Sơ Của Tôi' }} />
        <Stack.Screen name="MovieDetail" component={MovieDetailScreen} options={{ title: 'Chi tiết phim', headerTransparent: true, headerTitle: '' }} />
        <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Chọn Suất Chiếu' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
