import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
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
  heavy: require('../../assets/images/heavy.png'),
  profilePhoto: require('../../assets/images/foto.jpeg'),
  heartRate: require('../../assets/images/heartr.png'),
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const { loading, mcu, missionsToday, missionStats, iot, gateStatus, redeemVoucher } =
    useAppData();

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

  const quickAccessItems = useMemo(
    () => [
      {
        key: 'meals',
        title: 'Find Your Meals',
        iconName: 'restaurant-outline',
        route: 'Find Your Meals',
        background: '#fef3c7',
        iconColor: '#c2410c',
      },
      {
        key: 'sport',
        title: 'Sport',
        iconName: 'barbell-outline',
        route: 'Sport',
        background: '#e0f2fe',
        iconColor: '#0c4a6e',
      },
      {
        key: 'careline',
        title: 'Care Line',
        iconName: 'moon-outline',
        route: 'Care Line 24 Jam',
        background: '#ede9fe',
        iconColor: '#5b21b6',
      },
      {
        key: 'mental-health',
        title: 'Mental Health',
        iconName: 'happy-outline',
        route: 'Mental Health',
        background: '#dcfce7',
        iconColor: '#166534',
      },
    ],
    []
  );

  const riskPalette = {
    Tinggi: { accent: '#ef4444', surface: '#fee2e2' },
    Sedang: { accent: '#f97316', surface: '#ffedd5' },
    Rendah: { accent: '#10b981', surface: '#d1fae5' },
  };

  const riskTheme = riskPalette[mcu.riskLevel] || riskPalette.Sedang;
  const isIotConnected = useMemo(
    () => Boolean(iot?.strava?.stepsToday || iot?.bloodPressure?.hr),
    [iot]
  );
  const deviceTheme = isIotConnected
    ? { accent: '#10b981', surface: '#d1fae5', label: 'Terhubung' }
    : { accent: '#ef4444', surface: '#fee2e2', label: 'Belum Terhubung' };

  const featureItems = useMemo(
    () => [
      {
        key: 'gamification',
        title: 'Gamifikasi',
        icon: assets.gamifikasi,
        navigateTo: 'Gamifikasi',
      },
      {
        key: 'job-profile',
        title: 'Profil Pekerjaan',
        iconName: 'briefcase-outline',
        navigateTo: 'Profil Pekerjaan',
      },
      {
        key: 'followup-mcu',
        title: 'Follow-Up MCU',
        icon: assets.mcu,
        navigateTo: 'Follow-Up MCU',
        badge: `Risk: ${mcu.riskLevel}`,
        badgeTextColor: riskTheme.accent,
      },
      {
        key: 'collective-devices',
        title: 'Collective Devices',
        icon: assets.iot,
        navigateTo: 'Integrasi IoT',
        badge: deviceTheme.label,
        badgeTextColor: deviceTheme.accent,
      },
      {
        key: 'gate',
        title: 'Gate NFNE',
        icon: assets.gate,
        navigateTo: 'Gate NFNE',
      },
      {
        key: 'activity-report',
        title: 'Laporan Aktivitas',
        icon: assets.aktivitas,
        navigateTo: 'Laporan Aktivitas',
      },
      {
        key: 'more-menu',
        title: 'Menu Lainnya',
        icon: assets.lainnya,
        navigateTo: 'Menu Lainnya',
      },
    ],
    [deviceTheme.label, deviceTheme.accent, mcu.riskLevel, riskTheme.accent]
  );

  const partnerCards = useMemo(
    () => [
      {
        key: 'strava',
        title: 'STRAVA',
        subtitle: `${iot.strava.stepsToday.toLocaleString()} langkah`,
        meta: `Sinkron ${formatTime(iot.strava.syncedAt)}`,
        icon: assets.strava,
        metaColor: '#1d9bf0',
        iconBackground: '#ecf4ff',
      },
      {
        key: 'heart-rate',
        title: `${iot.bloodPressure.systolic}/${iot.bloodPressure.diastolic} mmHg`,
        subtitle: 'Detak Jantung',
        meta: `${iot.bloodPressure.hr} bpm`,
        icon: assets.heartRate,
        metaColor: '#ef4444',
        iconBackground: '#fee2e2',
      },
      {
        key: 'heavy',
        title: 'HEAVY',
        subtitle: 'Sinkron latihan kekuatan',
        meta: isIotConnected ? 'Terhubung' : 'Belum Terhubung',
        icon: assets.heavy,
        metaColor: isIotConnected ? '#10b981' : '#ef4444',
        iconBackground: isIotConnected ? '#dcfce7' : '#fee2e2',
      },
    ],
    [iot, isIotConnected]
  );

  const voucherAds = useMemo(
    () => [
      {
        id: 'padel',
        title: 'Voucher Padel Court',
        description: 'Diskon 1 jam sewa lapangan padel partner resmi.',
        points: 200,
      },
      {
        id: 'minisoccer',
        title: 'Voucher Mini Soccer',
        description: 'Hemat 50% sewa lapangan mini soccer komunitas.',
        points: 180,
      },
      {
        id: 'gym',
        title: 'Voucher Gym Premium',
        description: 'Akses harian ke gym rekanan pilihan.',
        points: 220,
      },
      {
        id: 'pilates',
        title: 'Voucher Kelas Pilates',
        description: 'Ikuti sesi pilates grup bersama instruktur ahli.',
        points: 210,
      },
    ],
    []
  );

  const voucherScrollRef = useRef(null);
  const voucherIndexRef = useRef(0);
  const [activeVoucherIndex, setActiveVoucherIndex] = useState(0);
  const { width } = Dimensions.get('window');
  const voucherCardWidth = Math.max(width - 48, 260);

  useEffect(() => {
    if (voucherAds.length < 2) {
      return undefined;
    }
    const ticker = setInterval(() => {
      if (!voucherScrollRef.current) {
        return;
      }
      voucherIndexRef.current = (voucherIndexRef.current + 1) % voucherAds.length;
      voucherScrollRef.current.scrollTo({
        x: voucherIndexRef.current * voucherCardWidth,
        animated: true,
      });
      setActiveVoucherIndex(voucherIndexRef.current);
    }, 4000);
    return () => clearInterval(ticker);
  }, [voucherAds.length, voucherCardWidth]);

  const handleVoucherMomentumEnd = (event) => {
    if (!voucherAds.length) {
      return;
    }
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextIndex = Math.round(offsetX / voucherCardWidth);
    voucherIndexRef.current = nextIndex;
    setActiveVoucherIndex(nextIndex);
  };

  const gaugeTarget = 200;
  const totalPoints = missionStats.points || 0;
  const gaugeProgress = Math.min(totalPoints / gaugeTarget, 1);
  const remainingPoints = Math.max(gaugeTarget - totalPoints, 0);
  const gaugeProgressPct = Math.min(
    Math.max(Math.round(gaugeProgress * 100), gaugeProgress > 0 ? 8 : 0),
    100
  );

  const handleFeaturePress = (feature) => {
    if (feature.key === 'gate') {
      const status = gateStatus?.status || 'Belum Diverifikasi';
      const reasons = gateStatus?.reasons?.length
        ? `• ${gateStatus.reasons.join('\n• ')}`
        : 'Semua syarat gate terpenuhi.';
      const followUpMessage =
        status === 'Belum Lolos Gate' || status === 'Belum Diverifikasi'
          ? 'Segera lengkapi follow-up MCU agar bisa melewati Gate NFNE.'
          : 'Anda siap melewati Gate NFNE.';
      Alert.alert(
        'Status Gate NFNE',
        `Status: ${status}\n${reasons}\n\n${followUpMessage}`,
        [
          { text: 'Lihat Detail', onPress: () => navigation.navigate(feature.navigateTo) },
          { text: 'Tutup', style: 'cancel' },
        ]
      );
      return;
    }
    if (feature.externalUrl) {
      Linking.openURL(feature.externalUrl).catch(() => navigation.navigate(feature.navigateTo));
      return;
    }
    navigation.navigate(feature.navigateTo);
  };

  const handlePartnerPress = (cardKey) => {
    switch (cardKey) {
      case 'strava': {
        const steps = iot.strava.stepsToday.toLocaleString('id-ID');
        Alert.alert(
          'STRAVA Terhubung',
          `Langkah hari ini: ${steps}\nSinkron terakhir: ${formatTime(
            iot.strava.syncedAt
          )}\nStatus integrasi: Aktif`,
          [
            { text: 'Buka Collective Devices', onPress: () => navigation.navigate('Integrasi IoT') },
            { text: 'Tutup', style: 'cancel' },
          ]
        );
        break;
      }
      case 'heavy': {
        const statusText = isIotConnected
          ? 'Perangkat latihan berat sudah terhubung.'
          : 'Perangkat belum terhubung, lakukan pairing terlebih dahulu.';
        Alert.alert(
          'Heavy Status',
          `${statusText}\n\nJika belum menyelesaikan MCU, segera lakukan follow-up agar data latihan tercatat.`,
          [
            {
              text: 'Ke Follow-Up MCU',
              onPress: () => navigation.navigate('Follow-Up MCU'),
            },
            { text: 'Tutup', style: 'cancel' },
          ]
        );
        break;
      }
      case 'heart-rate':
      default:
        Alert.alert(
          'Detak Jantung',
          `Tekanan darah terakhir ${iot.bloodPressure.systolic}/${iot.bloodPressure.diastolic} mmHg dengan detak ${iot.bloodPressure.hr} bpm.`,
          [{ text: 'Tutup', style: 'cancel' }]
        );
        break;
    }
  };

  const handleQuickAccessPress = (item) => {
    navigation.navigate(item.route, { title: item.title });
  };

  const tryRedeemVoucher = (voucher) => {
    const success = redeemVoucher(voucher.id, voucher.points);
    if (success) {
      Alert.alert(
        'Tukar Berhasil',
        `Voucher ${voucher.title} siap digunakan. Cek riwayatmu di Gamifikasi.`
      );
    } else {
      Alert.alert(
        'Poin Tidak Cukup',
        'Poin kamu tidak mencukupi untuk penukaran ini. Coba lagi setelah menambah poin.'
      );
    }
  };

  const handleVoucherPress = (voucher) => {
    if (totalPoints < voucher.points) {
      Alert.alert(
        'Poin Belum Cukup',
        `Kumpulkan ${voucher.points - totalPoints} poin lagi untuk menukar ${voucher.title}.`
      );
      return;
    }
    const message = `${voucher.description}\n\nTukar dengan ${voucher.points} poin dari Health Gauge.`;
    Alert.alert(voucher.title, message, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Tukar Sekarang', onPress: () => tryRedeemVoucher(voucher) },
    ]);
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
              <Image source={assets.profilePhoto} style={styles.coachAvatar} />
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

        <View style={styles.healthGaugeCard}>
          <View style={styles.healthGaugeHeader}>
            <Text style={styles.healthGaugeTitle}>Health Gauge</Text>
            <Text style={styles.healthGaugePoints}>
              {totalPoints.toLocaleString('id-ID')} poin
            </Text>
          </View>
          <Text style={styles.healthGaugeSubtitle}>
            Tukarkan poinmu dengan voucher olahraga dan kebugaran pilihan.
          </Text>
          <View style={styles.healthGaugeMeter}>
            <View
              style={[styles.healthGaugeMeterFill, { width: `${gaugeProgressPct}%` }]}
            />
          </View>
          <Text style={styles.healthGaugeMeta}>
            {remainingPoints > 0
              ? `${remainingPoints.toLocaleString('id-ID')} poin lagi menuju voucher berikutnya`
              : 'Siap menukar voucher sekarang'}
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.featureGrid}>
            {featureItems.map((feature) => (
              <FeatureButton
                key={feature.key}
                feature={feature}
                onPress={() => handleFeaturePress(feature)}
              />
            ))}
          </View>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Terhubung dengan</Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Integrasi IoT')}
          >
            <Text style={styles.sectionLink}>Collective Devices</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.partnerScroll}
          contentContainerStyle={styles.partnerScrollContent}
        >
          {partnerCards.map((card) => (
            <PartnerCard key={card.key} card={card} onPress={() => handlePartnerPress(card.key)} />
          ))}
        </ScrollView>

        <View style={styles.quickAccessCard}>
          {quickAccessItems.map((item) => (
            <QuickAccessButton
              key={item.key}
              item={item}
              onPress={() => handleQuickAccessPress(item)}
            />
          ))}
        </View>

        <View style={styles.voucherSection}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            ref={voucherScrollRef}
            onMomentumScrollEnd={handleVoucherMomentumEnd}
            contentContainerStyle={[
              styles.voucherScrollContent,
              { paddingRight: voucherAds.length > 1 ? 24 : 0 },
            ]}
          >
            {voucherAds.map((ad) => (
              <TouchableOpacity
                key={ad.id}
                style={[styles.voucherCard, { width: voucherCardWidth }]}
                activeOpacity={0.9}
                onPress={() => handleVoucherPress(ad)}
              >
                <Text style={styles.voucherTitle}>{ad.title}</Text>
                <Text style={styles.voucherDescription}>{ad.description}</Text>
                <View style={styles.voucherMetaRow}>
                  <View style={styles.voucherPointsPill}>
                    <Ionicons name="star" size={14} color="#facc15" />
                    <Text style={styles.voucherPointsText}>{ad.points} poin</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.voucherAction}
                    activeOpacity={0.85}
                    onPress={() => handleVoucherPress(ad)}
                  >
                    <Text style={styles.voucherActionText}>Tukar</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={styles.voucherIndicatorRow}>
            {voucherAds.map((ad, index) => (
              <View
                key={ad.id}
                style={[
                  styles.voucherIndicator,
                  index === activeVoucherIndex && styles.voucherIndicatorActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Ringkasan Risiko</Text>
          <View style={styles.summaryRow}>
            <SummaryItem label="Risk okupasi" value={mcu.riskLevel} />
            <SummaryItem label="Paket MCU" value={mcu.paket} />
            <SummaryItem label="Tantangan aktif" value={`${totalPoints} poin`} />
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

const FeatureButton = ({ feature, onPress }) => {
  const wrapperStyle = [
    styles.featureIconWrapper,
    feature.wrapperColor && { backgroundColor: feature.wrapperColor },
  ];
  const badgeStyle = [styles.badge, feature.badgeColor && { backgroundColor: feature.badgeColor }];
  const badgeTextStyle = [
    styles.badgeText,
    feature.badgeTextColor && { color: feature.badgeTextColor },
  ];
  const iconColor = feature.iconColor || '#1d9bf0';

  return (
    <TouchableOpacity style={styles.featureButton} activeOpacity={0.85} onPress={onPress}>
      <View style={wrapperStyle}>
        {feature.iconName ? (
          <Ionicons name={feature.iconName} size={32} color={iconColor} />
        ) : (
          <Image
            source={feature.icon}
            style={[styles.featureIcon, feature.iconTint && { tintColor: feature.iconTint }]}
            resizeMode="contain"
          />
        )}
      </View>
      <Text style={styles.featureLabel}>{feature.title}</Text>
      {feature.badge ? (
        <View style={badgeStyle}>
          <Text style={badgeTextStyle}>{feature.badge}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const QuickAccessButton = ({ item, onPress }) => (
  <TouchableOpacity style={styles.quickAccessButton} activeOpacity={0.85} onPress={onPress}>
    <View
      style={[
        styles.quickAccessIconWrapper,
        item.background && { backgroundColor: item.background },
      ]}
    >
      <Ionicons name={item.iconName} size={22} color={item.iconColor || '#0f172a'} />
    </View>
    <Text style={styles.quickAccessLabel}>{item.title}</Text>
  </TouchableOpacity>
);

const PartnerCard = ({ card, onPress }) => (
  <TouchableOpacity
    style={styles.partnerCard}
    activeOpacity={0.9}
    onPress={onPress}
    accessibilityRole="button"
  >
    <View
      style={[
        styles.partnerIconWrapper,
        card.iconBackground && { backgroundColor: card.iconBackground },
      ]}
    >
      {card.icon ? (
        <Image
          source={card.icon}
          style={[styles.partnerIcon, card.iconTint && { tintColor: card.iconTint }]}
          resizeMode="contain"
        />
      ) : (
        <Ionicons name={card.iconName} size={24} color={card.iconColor || '#1d9bf0'} />
      )}
    </View>
    <Text style={styles.partnerTitle}>{card.title}</Text>
    <Text style={styles.partnerSubtitle}>{card.subtitle}</Text>
    <Text style={[styles.partnerMeta, card.metaColor && { color: card.metaColor }]}>{card.meta}</Text>
  </TouchableOpacity>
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
    borderRadius: 28,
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
  healthGaugeCard: {
    marginHorizontal: 24,
    marginTop: 18,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  healthGaugeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  healthGaugeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  healthGaugePoints: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1d9bf0',
  },
  healthGaugeSubtitle: {
    marginTop: 8,
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },
  healthGaugeMeter: {
    marginTop: 14,
    height: 10,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  healthGaugeMeterFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#1d9bf0',
  },
  healthGaugeMeta: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2d3d',
  },
  quickAccessCard: {
    marginHorizontal: 24,
    marginTop: 20,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  quickAccessButton: {
    flex: 1,
    alignItems: 'center',
  },
  quickAccessIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickAccessLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2d3d',
    textAlign: 'center',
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
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureButton: {
    width: '25%',
    flexGrow: 0,
    minWidth: 74,
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 18,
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
  sectionLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1d9bf0',
  },
  partnerScroll: {
    marginTop: 12,
  },
  partnerScrollContent: {
    paddingHorizontal: 24,
  },
  partnerCard: {
    width: 220,
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    marginRight: 16,
  },
  partnerIconWrapper: {
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 10,
    alignSelf: 'flex-start',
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
  voucherSection: {
    marginTop: 20,
  },
  voucherScrollContent: {
    paddingLeft: 24,
  },
  voucherCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  voucherTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  voucherDescription: {
    marginTop: 8,
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },
  voucherMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  voucherPointsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  voucherPointsText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '600',
    color: '#92400e',
  },
  voucherAction: {
    backgroundColor: '#1d9bf0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  voucherActionText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 13,
  },
  voucherIndicatorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  voucherIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cbd5f5',
    marginHorizontal: 4,
  },
  voucherIndicatorActive: {
    width: 16,
    backgroundColor: '#1d9bf0',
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
