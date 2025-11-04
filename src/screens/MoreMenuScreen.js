import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';

const items = [
  { icon: 'person-add', label: 'Integrasi HCIS (Coming Soon)' },
  { icon: 'medkit', label: 'Rujukan SATUSEHAT' },
  { icon: 'document-text', label: 'Kebijakan K3 dan SOP' },
  { icon: 'chatbox-ellipses', label: 'Konsultasi Virtual' },
];

export default function MoreMenuScreen() {
  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Menu Lainnya</Text>
        <Text style={styles.subtitle}>
          Fitur tambahan akan menghubungkan ke ekosistem Mobile JKN dan HCIS.
        </Text>

        <View style={styles.card}>
          {items.map((item) => (
            <View key={item.icon} style={styles.row}>
              <Ionicons name={item.icon} size={20} color="#1d9bf0" style={{ marginRight: 12 }} />
              <Text style={styles.label}>{item.label}</Text>
            </View>
          ))}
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
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  label: {
    fontSize: 14,
    color: '#1f2d3d',
    fontWeight: '600',
  },
});

