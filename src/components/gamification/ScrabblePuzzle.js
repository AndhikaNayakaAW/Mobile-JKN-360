import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { scrabbleWordPool } from '../../data/scrabbleWords';

const shuffleLetters = (letters) => {
  const clone = [...letters];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
};

const pickRandomWord = (pool) => {
  const source = pool.length ? pool : scrabbleWordPool;
  return source[Math.floor(Math.random() * source.length)];
};

export default function ScrabblePuzzle({
  onProgress,
  onComplete,
  onRequestClose,
  wordPool = scrabbleWordPool,
}) {
  const [roundSeed, setRoundSeed] = useState(() => Date.now());
  const { word, hint } = useMemo(() => pickRandomWord(wordPool), [wordPool, roundSeed]);
  const letters = useMemo(() => shuffleLetters(word.split('')), [word, roundSeed]);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const selectedWord = selectedIndices.map((idx) => letters[idx]).join('');
  const solved = feedback?.status === 'success';

  const handleLetterPress = (letterIndex) => {
    if (selectedIndices.includes(letterIndex) || solved) {
      return;
    }
    const nextSelected = [...selectedIndices, letterIndex];
    setSelectedIndices(nextSelected);
    onProgress?.((nextSelected.length / word.length) * 100);
  };

  const handleRemoveLast = () => {
    if (!selectedIndices.length || solved) {
      return;
    }
    const next = selectedIndices.slice(0, -1);
    setSelectedIndices(next);
    onProgress?.((next.length / word.length) * 100);
  };

  const handleSubmit = () => {
    if (selectedIndices.length !== word.length) {
      setFeedback({
        status: 'warning',
        message: 'Pilih semua huruf sesuai urutan hingga membentuk kata lengkap.',
      });
      return;
    }
    if (selectedWord === word) {
      setFeedback({
        status: 'success',
        message: 'Hebat! Kamu berhasil menyusun kata kesehatan dengan benar.',
      });
      onProgress?.(100);
      onComplete?.({ word });
      return;
    }
    setFeedback({
      status: 'error',
      message: 'Belum tepat. Coba susun ulang hurufnya dan ingat petunjuk di atas.',
    });
  };

  const handleShuffle = () => {
    if (solved) {
      return;
    }
    setSelectedIndices([]);
    setFeedback(null);
    setRoundSeed(Date.now());
    onProgress?.(0);
  };

  const handleReset = () => {
    if (solved) {
      return;
    }
    setSelectedIndices([]);
    setFeedback(null);
    onProgress?.(0);
  };

  const getLetterStyle = (index) => {
    const baseStyles = [styles.letterTile];
    if (selectedIndices.includes(index)) {
      baseStyles.push(styles.letterTileSelected);
    }
    if (solved) {
      baseStyles.push(styles.letterTileSolved);
    }
    return baseStyles;
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>Scrabble Kesehatan</Text>
      <Text style={styles.hintLabel}>Petunjuk</Text>
      <Text style={styles.hintText}>{hint}</Text>

      <View style={styles.board}>
        {letters.map((letter, index) => (
          <TouchableOpacity
            key={`${roundSeed}-${letter}-${index}`}
            style={getLetterStyle(index)}
            activeOpacity={0.85}
            onPress={() => handleLetterPress(index)}
            disabled={selectedIndices.includes(index) || solved}
          >
            <Text style={styles.letterText}>{letter}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.answerBox}>
        <Text style={styles.answerLabel}>Kata kamu</Text>
        <View style={styles.answerSlots}>
          {Array.from({ length: word.length }).map((_, idx) => (
            <View key={`slot-${idx}`} style={styles.answerSlot}>
              <Text style={styles.answerLetter}>{selectedWord[idx] ?? ''}</Text>
            </View>
          ))}
        </View>
      </View>

      {feedback ? (
        <View
          style={[
            styles.feedbackCard,
            feedback.status === 'success'
              ? styles.feedbackSuccess
              : feedback.status === 'error'
              ? styles.feedbackError
              : styles.feedbackWarning,
          ]}
        >
          <Text style={styles.feedbackText}>{feedback.message}</Text>
        </View>
      ) : null}

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.primaryButton, solved && styles.primaryButtonDisabled]}
          activeOpacity={0.85}
          onPress={handleSubmit}
          disabled={solved}
        >
          <Text style={styles.primaryButtonText}>{solved ? 'Terselesaikan' : 'Periksa kata'}</Text>
        </TouchableOpacity>
        <View style={styles.secondaryRow}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleReset}
            activeOpacity={0.85}
            disabled={solved}
          >
            <Text style={styles.secondaryButtonText}>Hapus</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleShuffle}
            activeOpacity={0.85}
            disabled={solved}
          >
            <Text style={styles.secondaryButtonText}>Acak Ulang</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleRemoveLast}
            activeOpacity={0.85}
            disabled={solved || !selectedIndices.length}
          >
            <Text style={styles.secondaryButtonText}>Undo</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.exitButton} onPress={onRequestClose} activeOpacity={0.85}>
          <Text style={styles.exitButtonText}>Tutup</Text>
        </TouchableOpacity>
      </View>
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
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  hintLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f8ae3',
  },
  hintText: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 20,
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 20,
  },
  letterTile: {
    width: 56,
    height: 56,
    margin: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 3,
  },
  letterTileSelected: {
    backgroundColor: '#0f8ae3',
    borderColor: '#0f8ae3',
  },
  letterTileSolved: {
    backgroundColor: '#22c55e',
    borderColor: '#16a34a',
  },
  letterText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  answerBox: {
    marginBottom: 16,
  },
  answerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  answerSlots: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  answerSlot: {
    width: 48,
    height: 48,
    marginHorizontal: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerLetter: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  feedbackCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  feedbackSuccess: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#16a34a',
  },
  feedbackError: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#b91c1c',
  },
  feedbackWarning: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  feedbackText: {
    fontSize: 14,
    color: '#0f172a',
  },
  controls: {
    marginTop: 'auto',
  },
  primaryButton: {
    backgroundColor: '#0f8ae3',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: '#a5b4fc',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  secondaryButton: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '600',
  },
  exitButton: {
    marginTop: 16,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  exitButtonText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '600',
  },
});
