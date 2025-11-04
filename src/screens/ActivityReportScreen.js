import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';

export default function ActivityReportScreen() {
  const { activityReport } = useAppData();

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Laporan Aktivitas</Text>
        <Text style={styles.subtitle}>Rekap langkah, tekanan darah, dan gula darah terakhir.</Text>

        <View style={styles.table}>
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.cell, styles.headerCell, styles.colWide]}>Waktu</Text>
            <Text style={[styles.cell, styles.headerCell]}>Langkah</Text>
            <Text style={[styles.cell, styles.headerCell]}>Tekanan Darah</Text>
            <Text style={[styles.cell, styles.headerCell]}>Gula Darah</Text>
          </View>

          {activityReport.map((entry) => (
            <View key={entry.id} style={styles.row}>
              <Text style={[styles.cell, styles.colWide]}>{formatDateTime(entry.timestamp)}</Text>
              <Text style={styles.cell}>{entry.steps.toLocaleString()}</Text>
              <Text style={styles.cell}>{entry.bloodPressure}</Text>
              <Text style={styles.cell}>{entry.glucose}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <FooterToolbar />
    </View>
  );
}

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
    marginTop: 6,
    fontSize: 14,
    color: '#64748b',
    marginBottom: 18,
  },
  table: {
    borderRadius: 18,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerRow: {
    backgroundColor: '#f8fafc',
  },
  cell: {
    flex: 1,
    fontSize: 12,
    color: '#1f2d3d',
  },
  headerCell: {
    fontWeight: '700',
    textTransform: 'uppercase',
    fontSize: 11,
    color: '#475569',
  },
  colWide: {
    flex: 1.2,
  },
});

