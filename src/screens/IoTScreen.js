import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';

export default function IoTScreen() {
  const { iot } = useAppData();

  const cards = [
    {
      icon: 'walk',
      title: 'Strava',
      value: `${iot.strava.stepsToday.toLocaleString()} langkah`,
      description: `Sinkron terakhir ${formatTime(iot.strava.syncedAt)}`,
      color: '#1d9bf0',
    },
    {
      icon: 'heart',
      title: 'Tekanan Darah',
      value: `${iot.bloodPressure.systolic}/${iot.bloodPressure.diastolic} mmHg`,
      description: `Detak jantung ${iot.bloodPressure.hr} bpm`,
      color: '#ef4444',
    },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Integrasi IoT</Text>
        <Text style={styles.subtitle}>
          Data dari perangkat terhubung digunakan untuk personalisasi tantangan kesehatan.
        </Text>

        {cards.map((card) => (
          <View key={card.title} style={styles.card}>
            <View style={[styles.iconWrapper, { backgroundColor: card.color }]}>
              <Ionicons name={card.icon} size={20} color="#ffffff" />
            </View>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardValue}>{card.value}</Text>
            <Text style={styles.cardDescription}>{card.description}</Text>
          </View>
        ))}
      </ScrollView>
      <FooterToolbar />
    </View>
  );
}

const formatTime = (value) => {
  try {
    const date = new Date(value);
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  } catch (error) {
    return value;
  }
};

const pad = (val) => val.toString().padStart(2, '0');

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f5fb',
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 140,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#64748b',
    marginBottom: 18,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  cardValue: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardDescription: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748b',
  },
});

