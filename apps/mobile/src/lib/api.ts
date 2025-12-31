import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Determine the correct API URL based on platform
const getApiBaseUrl = () => {
  // For development, you may need to change this based on your setup:
  // - iOS Simulator: use 'localhost' or your computer's IP
  // - Android Emulator: use '10.0.2.2' (Android's special alias for host machine)
  // - Physical Device: use your computer's local network IP (e.g., '192.168.1.x')
  
  if (__DEV__) {
    if (Platform.OS === 'android') {
      // Android emulator
      return 'http://10.0.2.2:3000/api';
    } else {
      // iOS simulator or physical device
      // For iOS simulator, localhost works
      // For physical device, replace with your computer's IP address
      // Example: return 'http://192.168.1.100:3000/api';
      return 'http://localhost:3000/api';
    }
  }
  
  // Production API URL
  return 'https://your-production-api.com/api';
};

const API_BASE_URL = getApiBaseUrl();

console.log('📱 Mobile App - API Base URL:', API_BASE_URL);

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('token');
      await SecureStore.deleteItemAsync('user');
    }
    return Promise.reject(error);
  }
);

export default api;

