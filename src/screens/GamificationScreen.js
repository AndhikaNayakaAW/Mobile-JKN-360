import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';

export default function GamificationScreen() {
  const { missionsToday, missionStats, toggleMission, startDailyChallenge } = useAppData();

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.heading}>Gamifikasi</Text>
          <View style={styles.statsPill}>
            <Ionicons name="flame" size={18} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.statsText}>{missionStats.streak} hari streak</Text>
          </View>
        </View>
        <Text style={styles.pointsLabel}>{missionStats.points} poin terkumpul</Text>
        <Text style={styles.badgeLabel}>{missionStats.badge}</Text>

        <TouchableOpacity style={styles.startButton} activeOpacity={0.85} onPress={startDailyChallenge}>
          <Ionicons name="play-circle" size={20} color="#ffffff" style={{ marginRight: 8 }} />
          <Text style={styles.startButtonText}>Aktifkan Misi Hari Ini</Text>
        </TouchableOpacity>

        <View style={styles.missionList}>
          {missionsToday.map((mission) => {
            const done = Boolean(mission.done);
            return (
              <TouchableOpacity
                key={mission.id}
                style={[styles.missionCard, done && styles.missionCardDone]}
                activeOpacity={0.85}
                onPress={() => toggleMission(mission.id)}
              >
                <View style={styles.missionHeader}>
                  <Ionicons
                    name={done ? 'checkmark-circle' : 'radio-button-off'}
                    size={22}
                    color={done ? '#34d399' : '#94a3b8'}
                  />
                  <Text style={[styles.missionTitle, done && styles.missionTitleDone]}>
                    {mission.label}
                  </Text>
                </View>
                <View style={styles.missionFooter}>
                  <Text style={styles.missionPoints}>+{mission.points} poin</Text>
                  <Text style={styles.missionAction}>{done ? 'Selesai' : 'Tandai selesai'}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
      <FooterToolbar />
    </View>
  );
}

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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  statsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1d9bf0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },
  statsText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  pointsLabel: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2d3d',
  },
  badgeLabel: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748b',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f8ae3',
    borderRadius: 16,
    paddingVertical: 14,
    marginTop: 18,
  },
  startButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  missionList: {
    marginTop: 20,
  },
  missionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  missionCardDone: {
    backgroundColor: '#f0fdf4',
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  missionTitle: {
    marginLeft: 10,
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2d3d',
    flex: 1,
  },
  missionTitleDone: {
    color: '#16a34a',
    textDecorationLine: 'line-through',
  },
  missionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  missionPoints: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1d9bf0',
  },
  missionAction: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0f8ae3',
  },
});

