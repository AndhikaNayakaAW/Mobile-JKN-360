import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FooterToolbar from '../components/FooterToolbar';
import { useAppData } from '../context/AppDataContext';

const EXPOSURE_OPTIONS = ['Panas', 'Kebisingan', 'Lifting', 'Bahan Kimia', 'Debu', 'Getaran'];
const STATUS_OPTIONS = ['Tetap', 'Kontrak'];

export default function JobProfileScreen() {
  const { profile, updateJobProfile, mcu } = useAppData();
  const [form, setForm] = useState({
    jabatan: profile.jabatan || '',
    unit: profile.unit || '',
    lokasiKerja: profile.lokasiKerja || '',
    polaShift: profile.polaShift || '',
    paparan: profile.paparan || [],
    masaKerjaTahun: profile.masaKerjaTahun?.toString() || '',
    statusPekerja: profile.statusPekerja || STATUS_OPTIONS[1],
    jenisTugasBerat: profile.jenisTugasBerat || '',
    alatPelindung: profile.alatPelindung?.join(', ') || '',
  });
  const [saving, setSaving] = useState(false);
  const exposuresSelected = useMemo(() => new Set(form.paparan), [form.paparan]);

  useEffect(() => {
    setForm({
      jabatan: profile.jabatan || '',
      unit: profile.unit || '',
      lokasiKerja: profile.lokasiKerja || '',
      polaShift: profile.polaShift || '',
      paparan: profile.paparan || [],
      masaKerjaTahun: profile.masaKerjaTahun?.toString() || '',
      statusPekerja: profile.statusPekerja || STATUS_OPTIONS[1],
      jenisTugasBerat: profile.jenisTugasBerat || '',
      alatPelindung: profile.alatPelindung?.join(', ') || '',
    });
  }, [profile]);

  const togglePaparan = (value) => {
    setForm((prev) => {
      const set = new Set(prev.paparan);
      if (set.has(value)) {
        set.delete(value);
      } else {
        set.add(value);
      }
      return { ...prev, paparan: Array.from(set) };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateJobProfile({
        ...form,
        masaKerjaTahun: Number(form.masaKerjaTahun) || 0,
        alatPelindung: form.alatPelindung
          ? form.alatPelindung.split(',').map((item) => item.trim()).filter(Boolean)
          : [],
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Profil Pekerjaan</Text>
        <Text style={styles.subtitle}>
          Lengkapi faktor okupasi untuk penentuan paket MCU dan baseline follow-up.
        </Text>

        <FormLabel label="Jabatan" />
        <TextInput
          style={styles.input}
          value={form.jabatan}
          onChangeText={(jabatan) => setForm((prev) => ({ ...prev, jabatan }))}
          placeholder="Contoh: Operator Area Panas"
        />

        <FormLabel label="Unit" />
        <TextInput
          style={styles.input}
          value={form.unit}
          onChangeText={(unit) => setForm((prev) => ({ ...prev, unit }))}
          placeholder="Unit / departemen"
        />

        <FormLabel label="Lokasi Kerja" />
        <TextInput
          style={styles.input}
          value={form.lokasiKerja}
          onChangeText={(lokasiKerja) => setForm((prev) => ({ ...prev, lokasiKerja }))}
          placeholder="Lokasi / site kerja"
        />

        <FormLabel label="Pola Shift" />
        <TextInput
          style={styles.input}
          value={form.polaShift}
          onChangeText={(polaShift) => setForm((prev) => ({ ...prev, polaShift }))}
          placeholder="Contoh: 3-shift"
        />

        <FormLabel label="Paparan Kerja Utama" />
        <View style={styles.chipWrapper}>
          {EXPOSURE_OPTIONS.map((option) => {
            const selected = exposuresSelected.has(option);
            return (
              <TouchableOpacity
                key={option}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => togglePaparan(option)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <FormLabel label="Masa Kerja (tahun)" />
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={form.masaKerjaTahun}
          onChangeText={(masaKerjaTahun) => setForm((prev) => ({ ...prev, masaKerjaTahun }))}
          placeholder="Contoh: 4"
        />

        <FormLabel label="Status Pekerja" />
        <View style={styles.chipWrapper}>
          {STATUS_OPTIONS.map((option) => {
            const selected = form.statusPekerja === option;
            return (
              <TouchableOpacity
                key={option}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setForm((prev) => ({ ...prev, statusPekerja: option }))}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <FormLabel label="Jenis Tugas Berat" />
        <TextInput
          style={styles.input}
          value={form.jenisTugasBerat}
          onChangeText={(jenisTugasBerat) => setForm((prev) => ({ ...prev, jenisTugasBerat }))}
          placeholder="Contoh: Pengangkatan manual hingga 25kg"
        />

        <FormLabel label="Alat Pelindung yang Digunakan" />
        <TextInput
          style={styles.input}
          value={form.alatPelindung}
          onChangeText={(alatPelindung) => setForm((prev) => ({ ...prev, alatPelindung }))}
          placeholder="Pisahkan dengan koma, contoh: Helm, Ear Plug"
        />

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <Text style={styles.saveButtonText}>Menyimpan...</Text>
          ) : (
            <Text style={styles.saveButtonText}>Simpan Profil</Text>
          )}
        </TouchableOpacity>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="shield-checkmark" size={20} color="#1d9bf0" />
            <Text style={styles.summaryTitle}>Ringkasan Risiko</Text>
          </View>
          <SummaryRow label="Risk okupasi" value={profile.riskOccupation || 'Belum ditentukan'} />
          <SummaryRow label="Paket MCU" value={mcu.paket} />
          <SummaryRow label="Special population" value={profile.specialPopulationTag || '-'} />
          <SummaryRow label="Derajat risiko" value={mcu.riskLevel} />
        </View>

        <TouchableOpacity
          style={styles.externalLink}
          onPress={() =>
            Linking.openURL('https://bit.ly/biodata-okupasi').catch(() => null)
          }
        >
          <Ionicons name="open-outline" size={18} color="#1d9bf0" style={{ marginRight: 6 }} />
          <Text style={styles.externalLinkText}>Isi biodata okupasi lengkap</Text>
        </TouchableOpacity>
      </ScrollView>
      <FooterToolbar />
    </View>
  );
}

const FormLabel = ({ label }) => <Text style={styles.label}>{label}</Text>;

const SummaryRow = ({ label, value }) => (
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={styles.summaryValue}>{value}</Text>
  </View>
);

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
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  subtitle: {
    fontSize: 14,
    color: '#516173',
    marginTop: 6,
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2d3d',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  chipWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: '#1d9bf0',
    borderColor: '#1d9bf0',
  },
  chipText: {
    fontSize: 13,
    color: '#1d9bf0',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  saveButton: {
    backgroundColor: '#1d9bf0',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2d3d',
    marginLeft: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2d3d',
  },
  externalLink: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  externalLinkText: {
    color: '#1d9bf0',
    fontWeight: '600',
  },
});
