import React, { useCallback, useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';
import HealthQuiz from '../components/gamification/HealthQuiz';
import ScrabblePuzzle from '../components/gamification/ScrabblePuzzle';
import SnakeVirusGame from '../components/gamification/SnakeVirusGame';

export default function GamificationScreen() {
  const {
    missionStats,
    startDailyChallenge,
    gamificationExperiences,
    sessionPointsEarned,
    startExperience,
    completeExperience,
    updateExperienceProgress,
  } = useAppData();
  const [expandedExperienceId, setExpandedExperienceId] = useState(null);
  const [activeExperienceId, setActiveExperienceId] = useState(null);

  const handleExperienceProgress = useCallback(
    (value) => {
      if (!activeExperienceId) {
        return;
      }
      updateExperienceProgress(activeExperienceId, value);
    },
    [activeExperienceId, updateExperienceProgress]
  );

  const handleExperienceComplete = useCallback(() => {
    if (!activeExperienceId) {
      return;
    }
    completeExperience(activeExperienceId);
  }, [activeExperienceId, completeExperience]);

  const activeExperience = useMemo(
    () => gamificationExperiences.find((item) => item.id === activeExperienceId) || null,
    [activeExperienceId, gamificationExperiences]
  );

  const totalPoints = missionStats.points + sessionPointsEarned;
  const experienceCategories = useMemo(() => {
    const config = [
      { key: 'quiz', title: 'Quiz & Edukasi' },
      { key: 'sport', title: 'Aktivitas Sport' },
      { key: 'game', title: 'Mini Games' },
    ];
    const grouped = config
      .map((entry) => ({
        ...entry,
        items: gamificationExperiences.filter((item) => item.category === entry.key),
      }))
      .filter((entry) => entry.items.length > 0);

    const otherItems = gamificationExperiences.filter(
      (item) => !config.some((entry) => entry.key === item.category)
    );
    if (otherItems.length) {
      grouped.push({ key: 'other', title: 'Aktivitas Lainnya', items: otherItems });
    }
    return grouped;
  }, [gamificationExperiences]);

  const handleExperienceCardPress = (experience) => {
    setExpandedExperienceId((prev) => (prev === experience.id ? null : experience.id));
  };

  const launchExperience = (experience) => {
    if (!experience) {
      return;
    }
    if (experience.status !== 'completed') {
      startExperience(experience.id);
      updateExperienceProgress(experience.id, 0);
    }
    setActiveExperienceId(experience.id);
  };

  const closeExperience = () => {
    setActiveExperienceId(null);
  };

  const renderExperienceContent = () => {
    if (!activeExperience) {
      return null;
    }
    const sharedProps = {
      onProgress: handleExperienceProgress,
      onComplete: handleExperienceComplete,
      onRequestClose: closeExperience,
    };

    switch (activeExperience.mode) {
      case 'multiple-choice':
        return (
          <HealthQuiz
            {...sharedProps}
            questionCount={activeExperience.questionCount || 5}
          />
        );
      case 'word-puzzle':
        return <ScrabblePuzzle {...sharedProps} />;
      case 'arcade':
        return <SnakeVirusGame {...sharedProps} />;
      default:
        return (
          <View style={styles.placeholderModule}>
            <Text style={styles.placeholderTitle}>{activeExperience.title}</Text>
            <Text style={styles.placeholderText}>
              Konten untuk mode ini belum tersedia. Silakan kembali lagi nanti.
            </Text>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={closeExperience}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        );
    }
  };

  const statusLabel = {
    available: 'Belum dimainkan',
    'in-progress': 'Sedang berjalan',
    completed: 'Sudah selesai',
  };

  const categoryIconName = (category) => {
    switch (category) {
      case 'quiz':
        return 'clipboard-outline';
      case 'sport':
        return 'walk-outline';
      case 'game':
        return 'game-controller-outline';
      default:
        return 'sparkles-outline';
    }
  };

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
        <Text style={styles.pointsLabel}>{totalPoints} poin terkumpul</Text>
        {!!sessionPointsEarned && (
          <Text style={styles.sessionPointsLabel}>
            +{sessionPointsEarned} poin dari sesi quiz/games hari ini
          </Text>
        )}
        <Text style={styles.badgeLabel}>{missionStats.badge}</Text>

        <TouchableOpacity style={styles.startButton} activeOpacity={0.85} onPress={startDailyChallenge}>
          <Ionicons name="play-circle" size={20} color="#ffffff" style={{ marginRight: 8 }} />
          <Text style={styles.startButtonText}>Aktifkan Misi Hari Ini</Text>
        </TouchableOpacity>

        <View style={styles.experienceContainer}>
          <Text style={styles.subheading}>Arena Gamifikasi</Text>
          <Text style={styles.subheadingHint}>
            Pilih sesi untuk melihat detail, poin akan bertambah otomatis ketika kamu selesaikan.
          </Text>
          {experienceCategories.map((category) => (
            <View key={category.key} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <Ionicons
                  name={categoryIconName(category.key)}
                  size={18}
                  color="#0f8ae3"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.categoryTitle}>{category.title}</Text>
              </View>
              {category.items.map((experience) => {
                const expanded = expandedExperienceId === experience.id;
                const isCompleted = experience.status === 'completed';
                const isSport = experience.category === 'sport';
                const distanceLabel =
                  isSport && experience.targetDistanceKm
                    ? `${(isCompleted
                        ? experience.targetDistanceKm
                        : experience.mockDistanceKm || 0
                      ).toFixed(1)} km / ${experience.targetDistanceKm} km`
                    : null;

                return (
                  <TouchableOpacity
                    key={experience.id}
                    style={[
                      styles.experienceCard,
                      expanded && styles.experienceCardExpanded,
                      isCompleted && styles.experienceCardCompleted,
                    ]}
                    activeOpacity={0.9}
                    onPress={() => handleExperienceCardPress(experience)}
                  >
                    <View style={styles.experienceHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.experienceTitle}>{experience.title}</Text>
                        <Text style={styles.experienceSubtitle}>{experience.subtitle}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusPill,
                          experience.status === 'completed'
                            ? styles.statusPillCompleted
                            : experience.status === 'in-progress'
                            ? styles.statusPillActive
                            : styles.statusPillIdle,
                        ]}
                      >
                        <Text style={styles.statusPillText}>{statusLabel[experience.status]}</Text>
                      </View>
                    </View>
                    <View style={styles.pointsRow}>
                      <Text style={styles.experiencePoints}>+{experience.points} poin</Text>
                      {isSport && distanceLabel && (
                        <View style={styles.distanceBadge}>
                          <Ionicons
                            name="speedometer-outline"
                            size={14}
                            color="#0f8ae3"
                            style={{ marginRight: 4 }}
                          />
                          <Text style={styles.distanceText}>{distanceLabel}</Text>
                        </View>
                      )}
                    </View>

                    {expanded && (
                      <View style={styles.experienceDetail}>
                        <View style={styles.detailRow}>
                          <Ionicons
                            name="time-outline"
                            size={16}
                            color="#64748b"
                            style={{ marginRight: 8 }}
                          />
                          <Text style={styles.detailText}>Durasi: {experience.duration}</Text>
                        </View>
                        {experience.mode && (
                          <View style={styles.detailRow}>
                            <Ionicons
                              name="flash-outline"
                              size={16}
                              color="#64748b"
                              style={{ marginRight: 8 }}
                            />
                            <Text style={styles.detailText}>Mode: {experience.mode}</Text>
                          </View>
                        )}
                        {experience.questionCount && (
                          <View style={styles.detailRow}>
                            <Ionicons
                              name="list-circle-outline"
                              size={16}
                              color="#64748b"
                              style={{ marginRight: 8 }}
                            />
                            <Text style={styles.detailText}>
                              {experience.questionCount} pertanyaan singkat
                            </Text>
                          </View>
                        )}
                        {isSport && experience.mockPace && (
                          <View style={styles.detailRow}>
                            <Ionicons
                              name="footsteps-outline"
                              size={16}
                              color="#64748b"
                              style={{ marginRight: 8 }}
                            />
                            <Text style={styles.detailText}>Pace: {experience.mockPace}</Text>
                          </View>
                        )}

                        <View style={styles.progressWrapper}>
                          <View style={styles.progressTrack}>
                            <View
                              style={[
                                styles.progressFill,
                                { width: `${Math.min(Math.max(experience.progress, 0), 100)}%` },
                              ]}
                            />
                          </View>
                          <Text style={styles.progressLabel}>
                            {Math.round(experience.progress)}% progres sesi
                          </Text>
                        </View>

                        {experience.samplePrompts?.length ? (
                          <View style={styles.promptList}>
                            {experience.samplePrompts.map((prompt, index) => (
                              <View key={`${experience.id}-prompt-${index}`} style={styles.promptRow}>
                                <Ionicons
                                  name="help-circle-outline"
                                  size={14}
                                  color="#94a3b8"
                                  style={{ marginRight: 6 }}
                                />
                                <Text style={styles.promptText}>{prompt}</Text>
                              </View>
                            ))}
                          </View>
                        ) : null}

                        <TouchableOpacity
                          style={[
                            styles.detailButton,
                            isCompleted && styles.detailButtonDisabled,
                          ]}
                          activeOpacity={0.88}
                          onPress={() => launchExperience(experience)}
                        >
                          <Ionicons
                            name={isCompleted ? 'refresh-circle' : 'play-circle'}
                            size={18}
                            color={isCompleted ? '#0f8ae3' : '#ffffff'}
                            style={{ marginRight: 8 }}
                          />
                          <Text
                            style={[
                              styles.detailButtonText,
                              isCompleted && styles.detailButtonTextDisabled,
                            ]}
                          >
                            {isCompleted ? 'Main lagi' : 'Mulai sekarang'}
                          </Text>
                        </TouchableOpacity>
                        <Text style={styles.detailFootnote}>
                          {isCompleted
                            ? 'Sesi ini sudah selesai. Kamu bisa main lagi untuk latihan.'
                            : 'Poin sesi akan bertambah otomatis ketika kamu menyelesaikan misi.'}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
      <FooterToolbar />
      <Modal
        visible={Boolean(activeExperience)}
        animationType="slide"
        transparent
        onRequestClose={closeExperience}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>{renderExperienceContent()}</View>
        </View>
      </Modal>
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
  experienceContainer: {
    marginTop: 28,
  },
  subheading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  subheadingHint: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748b',
  },
  categorySection: {
    marginTop: 18,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  experienceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  experienceCardExpanded: {
    borderColor: '#0f8ae3',
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 14,
    elevation: 3,
  },
  experienceCardCompleted: {
    backgroundColor: '#f0f9ff',
  },
  experienceHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  experienceTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  experienceSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748b',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillIdle: {
    backgroundColor: '#e2e8f0',
  },
  statusPillActive: {
    backgroundColor: '#e0f2fe',
  },
  statusPillCompleted: {
    backgroundColor: '#bbf7d0',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
  },
  experiencePoints: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f8ae3',
  },
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  distanceText: {
    fontSize: 12,
    color: '#0f172a',
    fontWeight: '500',
  },
  experienceDetail: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#475569',
  },
  progressWrapper: {
    marginTop: 10,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#0f8ae3',
  },
  progressLabel: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  promptList: {
    marginTop: 12,
  },
  promptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  promptText: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    backgroundColor: '#0f8ae3',
    paddingVertical: 12,
    borderRadius: 14,
  },
  detailButtonDisabled: {
    backgroundColor: '#e0f2fe',
  },
  detailButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  detailButtonTextDisabled: {
    color: '#0f8ae3',
  },
  detailFootnote: {
    marginTop: 10,
    fontSize: 11,
    color: '#94a3b8',
  },
  sessionPointsLabel: {
    marginTop: 2,
    fontSize: 12,
    color: '#0f8ae3',
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    height: '90%',
    width: '100%',
    maxHeight: 680,
    minHeight: 420,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  placeholderModule: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  secondaryButton: {
    marginTop: 16,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#0f8ae3',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});
