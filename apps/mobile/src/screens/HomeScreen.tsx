import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { UserRole } from '@appointment/shared';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export const HomeScreen = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation();

  const getRoleMessage = () => {
    switch (user?.role) {
      case UserRole.CUSTOMER:
        return 'Book and manage your appointments';
      case UserRole.SERVICE_PROVIDER:
        return 'Manage your schedule and appointments';
      case UserRole.MANAGER:
        return 'Oversee appointments and providers';
      case UserRole.ADMIN:
        return 'Manage the entire system';
      default:
        return '';
    }
  };

  const customerCards = [
    {
      icon: 'calendar',
      title: 'Book Appointment',
      description: 'Schedule a new appointment',
      color: '#0ea5e9',
      screen: 'BookAppointment',
    },
    {
      icon: 'time',
      title: 'My Appointments',
      description: 'View your upcoming appointments',
      color: '#10b981',
      screen: 'Appointments',
    },
    {
      icon: 'location',
      title: 'Find Locations',
      description: 'Search for locations and providers',
      color: '#8b5cf6',
      screen: 'Locations',
    },
  ];

  const providerCards = [
    {
      icon: 'calendar',
      title: 'My Appointments',
      description: 'View scheduled appointments',
      color: '#0ea5e9',
      screen: 'Appointments',
    },
    {
      icon: 'time',
      title: 'Manage Schedule',
      description: 'Set working hours and time off',
      color: '#10b981',
      screen: 'Schedule',
    },
  ];

  const cards = user?.role === UserRole.CUSTOMER ? customerCards : providerCards;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome back,</Text>
        <Text style={styles.nameText}>{user?.firstName}!</Text>
        <Text style={styles.roleText}>{getRoleMessage()}</Text>
      </View>

      <View style={styles.cardsContainer}>
        {cards.map((card, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => navigation.navigate(card.screen as never)}
          >
            <View style={[styles.iconContainer, { backgroundColor: card.color + '20' }]}>
              <Ionicons name={card.icon as any} size={32} color={card.color} />
            </View>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardDescription}>{card.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.helpCard}>
        <Text style={styles.helpTitle}>Need Help?</Text>
        <Text style={styles.helpText}>
          Check out our guide or contact support for assistance.
        </Text>
        <TouchableOpacity style={styles.helpButton}>
          <Text style={styles.helpButtonText}>View Documentation</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: 'white',
  },
  welcomeText: {
    fontSize: 20,
    color: '#6b7280',
  },
  nameText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  roleText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 8,
  },
  cardsContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  helpCard: {
    margin: 16,
    padding: 24,
    backgroundColor: '#0ea5e9',
    borderRadius: 12,
  },
  helpTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 16,
    color: 'white',
    marginBottom: 16,
    opacity: 0.9,
  },
  helpButton: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  helpButtonText: {
    color: '#0ea5e9',
    fontSize: 16,
    fontWeight: '600',
  },
});

