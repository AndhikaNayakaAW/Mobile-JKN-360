import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { healthQuizPool } from '../../data/healthQuizQuestions';

const shuffleArray = (items) => {
  const clone = [...items];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
};

const selectRandomQuestions = (pool, count) => {
  const source = pool.length ? pool : healthQuizPool;
  const shuffled = shuffleArray(source);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

export default function HealthQuiz({
  questionCount = 5,
  onProgress,
  onComplete,
  onRequestClose,
  questionPool = healthQuizPool,
}) {
  const questions = useMemo(
    () => selectRandomQuestions(questionPool, questionCount),
    [questionPool, questionCount]
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [result, setResult] = useState(null);

  const currentQuestion = questions[currentIndex];
  const answeredCount = answers.length;
  const quizFinished = Boolean(result);

  const handleSubmitAnswer = () => {
    if (selectedOption === null || quizFinished) {
      return;
    }
    const isCorrect = selectedOption === currentQuestion.answerIndex;
    const nextAnswers = [
      ...answers,
      {
        id: currentQuestion.id,
        selected: selectedOption,
        correct: isCorrect,
      },
    ];
    setAnswers(nextAnswers);
    onProgress?.((nextAnswers.length / questions.length) * 100);
    setFeedback({
      correct: isCorrect,
      explanation: currentQuestion.explanation,
    });

    if (nextAnswers.length === questions.length) {
      const correctCount = nextAnswers.filter((entry) => entry.correct).length;
      const score = Math.round((correctCount / questions.length) * 100);
      const payload = { correctCount, total: questions.length, score };
      setResult(payload);
      onComplete?.(payload);
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setSelectedOption(null);
    setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1));
  };

  const handleRetake = () => {
    // Force re-roll by resetting internal states.
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFeedback(null);
    setResult(null);
    onProgress?.(0);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.heading}>Quiz Kesehatan</Text>
        <Text style={styles.subheading}>
          Uji wawasanmu seputar gaya hidup sehat. Pertanyaan diacak setiap sesi.
        </Text>
        <Text style={styles.progressLabel}>
          Pertanyaan {Math.min(currentIndex + 1, questions.length)} dari {questions.length}
        </Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectOption = feedback?.correct && currentQuestion.answerIndex === idx;
            const isWrongOption = feedback && isSelected && !feedback.correct;
            return (
              <TouchableOpacity
                key={`${currentQuestion.id}-option-${idx}`}
                style={[
                  styles.optionButton,
                  isSelected && styles.optionButtonSelected,
                  isCorrectOption && styles.optionButtonCorrect,
                  isWrongOption && styles.optionButtonWrong,
                ]}
                activeOpacity={0.85}
                disabled={Boolean(feedback) || quizFinished}
                onPress={() => setSelectedOption(idx)}
              >
                <Text
                  style={[
                    styles.optionText,
                    (isSelected || isCorrectOption) && styles.optionTextActive,
                    isWrongOption && styles.optionTextWrong,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {feedback ? (
          <View
            style={[
              styles.feedbackCard,
              feedback.correct ? styles.feedbackSuccess : styles.feedbackError,
            ]}
          >
            <Text style={styles.feedbackTitle}>
              {feedback.correct ? 'Jawaban benar 🎉' : 'Belum tepat 😅'}
            </Text>
            <Text style={styles.feedbackBody}>{feedback.explanation}</Text>
          </View>
        ) : null}
        {result ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Skor Akhir</Text>
            <Text style={styles.resultScore}>{result.score} poin</Text>
            <Text style={styles.resultSubtitle}>
              {result.correctCount} dari {result.total} jawaban benar
            </Text>
            <TouchableOpacity style={styles.primaryButton} onPress={handleRetake} activeOpacity={0.85}>
              <Text style={styles.primaryButtonText}>Ulangi Quiz</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onRequestClose}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      {!quizFinished ? (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.primaryButton, selectedOption === null && styles.primaryButtonDisabled]}
            activeOpacity={0.85}
            disabled={selectedOption === null}
            onPress={feedback ? handleNextQuestion : handleSubmitAnswer}
          >
            <Text style={styles.primaryButtonText}>
              {feedback
                ? `Pertanyaan berikutnya (${answeredCount + 1}/${questions.length})`
                : 'Kunci jawaban'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={onRequestClose} activeOpacity={0.85}>
            <Text style={styles.secondaryButtonText}>Keluar</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#f8fbff',
    borderRadius: 18,
    padding: 20,
  },
  header: {
    marginBottom: 12,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
  },
  subheading: {
    marginTop: 4,
    fontSize: 13,
    color: '#475569',
  },
  progressLabel: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: '#0f8ae3',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  questionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 12,
  },
  optionButton: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
    backgroundColor: '#f8fbff',
  },
  optionButtonSelected: {
    borderColor: '#0f8ae3',
    backgroundColor: '#eff6ff',
  },
  optionButtonCorrect: {
    borderColor: '#22c55e',
    backgroundColor: '#f0fdf4',
  },
  optionButtonWrong: {
    borderColor: '#f87171',
    backgroundColor: '#fef2f2',
  },
  optionText: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '600',
  },
  optionTextActive: {
    color: '#0f8ae3',
  },
  optionTextWrong: {
    color: '#b91c1c',
  },
  feedbackCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  feedbackSuccess: {
    backgroundColor: '#dcfce7',
    borderColor: '#16a34a',
    borderWidth: 1,
  },
  feedbackError: {
    backgroundColor: '#fee2e2',
    borderColor: '#b91c1c',
    borderWidth: 1,
  },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  feedbackBody: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  resultCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    padding: 18,
    backgroundColor: '#ffffff',
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  resultScore: {
    marginTop: 12,
    fontSize: 36,
    fontWeight: '800',
    color: '#0f8ae3',
  },
  resultSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: '#475569',
  },
  footer: {
    marginTop: 12,
  },
  primaryButton: {
    backgroundColor: '#0f8ae3',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '600',
  },
});
