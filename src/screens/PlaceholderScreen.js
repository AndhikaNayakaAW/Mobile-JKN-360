import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import FooterToolbar from '../components/FooterToolbar';

export default function PlaceholderScreen({ route }) {
  const displayTitle = route?.params?.title || route?.name || 'Coming Soon';

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.title}>{displayTitle}</Text>
        <Text style={styles.subtitle}>Halaman ini masih dalam pengembangan.</Text>
      </View>
      <FooterToolbar />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2d3d',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
});
