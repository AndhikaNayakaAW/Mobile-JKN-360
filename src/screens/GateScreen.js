import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';

export default function GateScreen() {
  const { gateRules, gateStatus, verifyGate, mcu } = useAppData();
  const [verifying, setVerifying] = useState(false);
  const [localResult, setLocalResult] = useState(gateStatus);

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const result = await verifyGate();
      setLocalResult(result);
    } finally {
      setVerifying(false);
    }
  };

  const riskColor = mcu.riskLevel === 'Tinggi' ? '#ef4444' : mcu.riskLevel === 'Sedang' ? '#fbbf24' : '#34d399';

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Gate NFNE</Text>
        <Text style={styles.subtitle}>
          No Follow Up, No Entry. Selesaikan kontrol sesuai paket MCU untuk akses area kerja.
        </Text>

        <View style={styles.statusCard}>
          <View style={[styles.statusBadge, { backgroundColor: riskColor }]}>
            <Ionicons name="warning" size={16} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.statusBadgeText}>Risk: {mcu.riskLevel}</Text>
          </View>
          <Text style={styles.statusLabel}>Status Gate</Text>
          <Text
            style={[
              styles.statusValue,
              localResult.status === 'Lolos Gate' ? styles.statusPositive : styles.statusNegative,
            ]}
          >
            {localResult.status}
          </Text>
          <Text style={styles.statusMeta}>
            Cek terakhir: {localResult.checkedAt ? formatDateTime(localResult.checkedAt) : 'Belum ada'}
          </Text>
          {localResult.reasons && localResult.reasons.length > 0 ? (
            <View style={styles.reasonWrapper}>
              {localResult.reasons.map((reason, idx) => (
                <Text key={idx} style={styles.reasonText}>
                  • {reason}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={styles.reasonText}>Semua kriteria terpenuhi.</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Kriteria Lolos Gate</Text>
        <View style={styles.criteriaCard}>
          <CriteriaRow
            icon="list-circle"
            label="Tugas follow-up selesai minimal 80%"
            value={`${Math.round((gateRules.minTasksDonePct || 0) * 100)}%`}
          />
          <CriteriaRow
            icon="shield-checkmark"
            label="Hasil MCU tervalidasi oleh klinik"
            value={gateStatus.status === 'Belum Diverifikasi' ? 'Wajib' : 'Terpantau'}
          />
          <CriteriaRow
            icon="time"
            label="Pengukuran kesehatan terbaru ≤ 14 hari"
            value={`${gateRules.maxDaysSinceMeasure} hari`}
          />
        </View>

        <TouchableOpacity
          style={[styles.verifyButton, verifying && styles.verifyButtonDisabled]}
          activeOpacity={0.85}
          onPress={handleVerify}
          disabled={verifying}
        >
          <Ionicons name="checkmark-circle" size={20} color="#ffffff" style={{ marginRight: 10 }} />
          <Text style={styles.verifyButtonText}>
            {verifying ? 'Memeriksa...' : 'Verifikasi Gate Sekarang'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <FooterToolbar />
    </View>
  );
}

const CriteriaRow = ({ icon, label, value }) => (
  <View style={styles.criteriaRow}>
    <View style={styles.criteriaLeft}>
      <Ionicons name={icon} size={20} color="#1d9bf0" style={{ marginRight: 10 }} />
      <Text style={styles.criteriaLabel}>{label}</Text>
    </View>
    <Text style={styles.criteriaValue}>{value}</Text>
  </View>
);

const formatDateTime = (value) => {
  try {
    const date = new Date(value);
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
  statusCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  statusBadgeText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  statusLabel: {
    marginTop: 12,
    fontSize: 13,
    color: '#64748b',
  },
  statusValue: {
    marginTop: 6,
    fontSize: 20,
    fontWeight: '700',
  },
  statusPositive: {
    color: '#16a34a',
  },
  statusNegative: {
    color: '#dc2626',
  },
  statusMeta: {
    marginTop: 4,
    fontSize: 12,
    color: '#94a3b8',
  },
  reasonWrapper: {
    marginTop: 12,
  },
  reasonText: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
  },
  sectionTitle: {
    marginTop: 24,
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  criteriaCard: {
    marginTop: 12,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
  },
  criteriaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  criteriaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 12,
  },
  criteriaLabel: {
    fontSize: 13,
    color: '#1f2d3d',
  },
  criteriaValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1d9bf0',
  },
  verifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1d9bf0',
    borderRadius: 16,
    paddingVertical: 14,
    marginTop: 24,
  },
  verifyButtonDisabled: {
    opacity: 0.7,
  },
  verifyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});

