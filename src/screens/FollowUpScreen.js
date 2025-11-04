import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';

const statusColors = {
  Tinggi: '#f87171',
  Sedang: '#facc15',
  Rendah: '#34d399',
};

export default function FollowUpScreen() {
  const { mcu, toggleMcuTask } = useAppData();

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.heading}>Follow-Up MCU</Text>
          <View style={[styles.badge, { backgroundColor: statusColors[mcu.riskLevel] || '#cbd5f5' }]}>
            <Text style={styles.badgeText}>Risk: {mcu.riskLevel}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <InfoRow label="Status verifikasi" value={mcu.verified ? 'Tervalidasi' : 'Belum sah'} />
          <InfoRow label="Paket MCU" value={mcu.paket} />
          <InfoRow label="Diagnosis utama" value={`${mcu.icd10} · ${mcu.diagnosis}`} />
          <InfoRow label="MCU terakhir" value={formatDate(mcu.lastMCU)} />
          <InfoRow label="Kontrol berikutnya" value={formatDate(mcu.nextFollowUp)} />
        </View>

        <Text style={styles.sectionTitle}>Tugas Follow-Up</Text>
        <View style={styles.tasksCard}>
          {mcu.tasks.map((task) => {
            const done = Boolean(task.done);
            return (
              <TouchableOpacity
                key={task.id}
                style={[styles.taskRow, done && styles.taskRowDone]}
                activeOpacity={0.85}
                onPress={() => toggleMcuTask(task.id)}
              >
                <Ionicons
                  name={done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={22}
                  color={done ? '#34d399' : '#94a3b8'}
                  style={styles.taskIcon}
                />
                <Text style={[styles.taskLabel, done && styles.taskLabelDone]}>{task.label}</Text>
                <Text style={styles.taskAction}>{done ? 'Selesai' : 'Tandai selesai'}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
      <FooterToolbar />
    </View>
  );
}

const InfoRow = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const formatDate = (value) => {
  if (!value) return '-';
  try {
    const date = new Date(value);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch (error) {
    return value;
  }
};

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
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    marginTop: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748b',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2d3d',
  },
  sectionTitle: {
    marginTop: 26,
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  tasksCard: {
    marginTop: 12,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingVertical: 10,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  taskRowDone: {
    backgroundColor: '#f0fdf4',
  },
  taskIcon: {
    marginRight: 12,
  },
  taskLabel: {
    flex: 1,
    fontSize: 14,
    color: '#1f2d3d',
  },
  taskLabelDone: {
    textDecorationLine: 'line-through',
    color: '#16a34a',
  },
  taskAction: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1d9bf0',
  },
});

