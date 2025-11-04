import React, { useMemo } from 'react';
import {
  Image,
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';

const assets = {
  gamifikasi: require('../../assets/images/gamafikasi.png'),
  mcu: require('../../assets/images/mcu.png'),
  iot: require('../../assets/images/IoT.png'),
  gate: require('../../assets/images/pekerja.png'),
  aktivitas: require('../../assets/images/aktivitas.png'),
  lainnya: require('../../assets/images/lainya.png'),
  strava: require('../../assets/images/strava.png'),
  logojkn: require('../../assets/images/logojkn.png'),
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const { loading, mcu, missionsToday, missionStats, iot } = useAppData();

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator size="large" color="#1d9bf0" />
        <Text style={styles.loadingText}>Menyiapkan data...</Text>
      </View>
    );
  }

  const activeMission = useMemo(
    () => missionsToday.find((mission) => !mission.done) || missionsToday[0],
    [missionsToday]
  );

  const topFeatures = [
    {
      title: 'Gamifikasi',
      icon: assets.gamifikasi,
      navigateTo: 'Gamifikasi',
    },
    {
      title: 'Profil Pekerjaan',
      iconName: 'briefcase-outline',
      navigateTo: 'Profil Pekerjaan',
    },
    {
      title: 'Follow-Up MCU',
      icon: assets.mcu,
      navigateTo: 'Follow-Up MCU',
      badge: `Risk: ${mcu.riskLevel}`,
    },
    {
      title: 'Integrasi IoT',
      icon: assets.iot,
      navigateTo: 'Integrasi IoT',
    },
  ];

  const bottomFeatures = [
    {
      title: 'Gate NFNE',
      icon: assets.gate,
      navigateTo: 'Gate NFNE',
    },
    {
      title: 'Follow-Up MCU',
      icon: assets.mcu,
      navigateTo: 'Follow-Up MCU',
      badge: `Risk: ${mcu.riskLevel}`,
    },
    {
      title: 'Laporan Aktivitas',
      icon: assets.aktivitas,
      navigateTo: 'Laporan Aktivitas',
    },
    {
      title: 'Menu Lainnya',
      icon: assets.lainnya,
      navigateTo: 'Menu Lainnya',
    },
  ];

  const partnerCards = [
    {
      title: 'STRAVA',
      subtitle: `${iot.strava.stepsToday.toLocaleString()} langkah`,
      meta: `Sinkron ${formatTime(iot.strava.syncedAt)}`,
      icon: assets.strava,
    },
    {
      title: `${iot.bloodPressure.systolic}/${iot.bloodPressure.diastolic} mmHg`,
      subtitle: 'Detak Jantung',
      meta: `${iot.bloodPressure.hr} bpm`,
      iconName: 'pulse-outline',
    },
  ];

  const handleFeaturePress = (feature) => {
    if (feature.externalUrl) {
      Linking.openURL(feature.externalUrl).catch(() => navigation.navigate(feature.navigateTo));
      return;
    }
    navigation.navigate(feature.navigateTo);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#0aa4ff', '#5ecbff']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerRow}>
            <Image source={assets.logojkn} style={styles.logo} resizeMode="contain" />
            <Text style={styles.versionText}>v4.13.2</Text>
          </View>
          <View style={styles.coachCard}>
            <View style={styles.coachRow}>
              <Image source={assets.gate} style={styles.coachAvatar} />
              <View style={styles.coachContent}>
                <Text style={styles.coachTitle}>AI Health Coach</Text>
                <Text style={styles.coachMessage}>
                  Hai, waktunya beraktivitas. Siap ‘Jalan 5.000 Langkah’ hari ini?
                </Text>
                {activeMission ? (
                  <Text style={styles.missionHighlight}>Misi aktif: {activeMission.label}</Text>
                ) : null}
              </View>
            </View>
            <TouchableOpacity
              style={styles.primaryButton}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Gamifikasi')}
            >
              <Text style={styles.primaryButtonText}>Mulai Tantangan</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.sectionCard}>
          <View style={styles.featureRow}>
            {topFeatures.map((feature) => (
              <FeatureButton
                key={feature.title}
                feature={feature}
                onPress={() => handleFeaturePress(feature)}
              />
            ))}
          </View>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Terhubung dengan</Text>
          <Text style={styles.sectionTitle}>Terhubung dengan</Text>
        </View>
        <View style={styles.partnerRow}>
          {partnerCards.map((card, index) => (
            <PartnerCard
              key={card.title}
              card={card}
              style={index === 0 ? styles.partnerCardLeft : styles.partnerCardRight}
            />
          ))}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.featureRow}>
            {bottomFeatures.map((feature) => (
              <FeatureButton
                key={feature.title}
                feature={feature}
                onPress={() => handleFeaturePress(feature)}
              />
            ))}
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Ringkasan Risiko</Text>
          <View style={styles.summaryRow}>
            <SummaryItem label="Risk okupasi" value={mcu.riskLevel} />
            <SummaryItem label="Paket MCU" value={mcu.paket} />
            <SummaryItem label="Tantangan aktif" value={`${missionStats.points} poin`} />
          </View>
          <Text style={styles.summaryCaption}>
            Lengkapi biodata pekerjaan untuk personalisasi paket MCU dan follow-up.
          </Text>
        </View>
      </ScrollView>
      <FooterToolbar />
    </View>
  );
}

const FeatureButton = ({ feature, onPress }) => (
  <TouchableOpacity style={styles.featureButton} activeOpacity={0.85} onPress={onPress}>
    <View style={styles.featureIconWrapper}>
      {feature.iconName ? (
        <Ionicons name={feature.iconName} size={32} color="#1d9bf0" />
      ) : (
        <Image source={feature.icon} style={styles.featureIcon} resizeMode="contain" />
      )}
    </View>
    <Text style={styles.featureLabel}>{feature.title}</Text>
    {feature.badge ? (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{feature.badge}</Text>
      </View>
    ) : null}
  </TouchableOpacity>
);

const PartnerCard = ({ card, style }) => (
  <View style={[styles.partnerCard, style]}>
    <View style={styles.partnerIconWrapper}>
      {card.icon ? (
        <Image source={card.icon} style={styles.partnerIcon} resizeMode="contain" />
      ) : (
        <Ionicons name={card.iconName} size={24} color="#1d9bf0" />
      )}
    </View>
    <Text style={styles.partnerTitle}>{card.title}</Text>
    <Text style={styles.partnerSubtitle}>{card.subtitle}</Text>
    <Text style={styles.partnerMeta}>{card.meta}</Text>
  </View>
);

const SummaryItem = ({ label, value }) => (
  <View style={styles.summaryItem}>
    <Text style={styles.summaryItemLabel}>{label}</Text>
    <Text style={styles.summaryItemValue}>{value}</Text>
  </View>
);

const formatTime = (isoString) => {
  try {
    const date = new Date(isoString);
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  } catch (error) {
    return isoString;
  }
};

const pad = (val) => val.toString().padStart(2, '0');

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f5fb',
  },
  loadingState: {
    flex: 1,
    backgroundColor: '#f2f5fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 140,
  },
  headerGradient: {
    paddingTop: 56,
    paddingHorizontal: 24,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    width: 100,
    height: 36,
  },
  versionText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  coachCard: {
    marginTop: 18,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  coachRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  coachAvatar: {
    width: 56,
    height: 56,
    marginRight: 12,
  },
  coachContent: {
    flex: 1,
  },
  coachTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
    color: '#1f2d3d',
  },
  coachMessage: {
    fontSize: 14,
    color: '#394b59',
    lineHeight: 20,
  },
  missionHighlight: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: '#1d9bf0',
  },
  primaryButton: {
    marginTop: 16,
    backgroundColor: '#1d9bf0',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
  sectionCard: {
    marginHorizontal: 24,
    marginTop: 18,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  featureButton: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  featureIconWrapper: {
    backgroundColor: '#f6f7fb',
    borderRadius: 20,
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  featureIcon: {
    width: 40,
    height: 40,
  },
  featureLabel: {
    fontSize: 12,
    color: '#1f2d3d',
    textAlign: 'center',
    fontWeight: '600',
  },
  badge: {
    marginTop: 8,
    backgroundColor: '#ecf4ff',
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1d9bf0',
  },
  sectionHeaderRow: {
    marginTop: 24,
    marginHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  partnerRow: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginTop: 12,
    justifyContent: 'space-between',
  },
  partnerCard: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  partnerCardLeft: {
    marginRight: 10,
  },
  partnerCardRight: {
    marginLeft: 10,
  },
  partnerIconWrapper: {
    marginBottom: 10,
  },
  partnerIcon: {
    width: 60,
    height: 32,
  },
  partnerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  partnerSubtitle: {
    fontSize: 12,
    marginTop: 4,
    color: '#64748b',
  },
  partnerMeta: {
    fontSize: 12,
    marginTop: 4,
    color: '#1d9bf0',
    fontWeight: '600',
  },
  summaryCard: {
    marginHorizontal: 24,
    marginTop: 20,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  summaryItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  summaryItemLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  summaryItemValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2d3d',
    marginTop: 4,
  },
  summaryCaption: {
    marginTop: 12,
    fontSize: 12,
    color: '#64748b',
  },
});
