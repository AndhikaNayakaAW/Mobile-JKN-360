export const demoData = {
  profile: {
    nama: 'Budi Santoso',
    nikJKN: '1234567890123',
    jabatan: 'Operator Area Panas',
    unit: 'Operasi',
    lokasiKerja: 'RU VI Balongan',
    polaShift: '3-shift',
    paparan: ['Panas', 'Kebisingan', 'Lifting'],
    masaKerjaTahun: 4,
    statusPekerja: 'Kontrak',
    alatPelindung: ['Helm', 'Ear Plug', 'Sarung Tangan'],
    jenisTugasBerat: 'Pengangkatan manual hingga 25kg',
    specialPopulationTag: 'High Temperature Work',
    riskOccupation: 'Tinggi',
  },
  mappingOccupation: [
    {
      paparan: ['Panas', 'Lifting'],
      risk: 'Tinggi',
      paketMCU: 'Paket-A-HR',
      specialPopulation: 'High Temperature Work',
    },
    {
      paparan: ['Kebisingan'],
      risk: 'Sedang',
      paketMCU: 'Paket-B',
      specialPopulation: 'Noise Exposure',
    },
  ],
  mcu: {
    verified: true,
    paket: 'Paket-A-HR',
    icd10: 'I10',
    diagnosis: 'Hipertensi Essensial',
    riskLevel: 'Tinggi',
    lastMCU: '2025-10-10',
    nextFollowUp: '2025-11-15',
    tasks: [
      { id: 'bp-morning', label: 'Ukur tekanan darah pagi', done: false },
      { id: 'walk-5000', label: 'Jalan 5.000 langkah', done: true },
      { id: 'salt-cut', label: 'Kurangi garam hari ini', done: false },
    ],
  },
  missionsToday: [
    { id: 'walk-5000', label: 'Jalan 5.000 langkah', points: 10, done: true },
    { id: 'bp-morning', label: 'Ukur tekanan darah pagi', points: 10, done: false },
    { id: 'salt-cut', label: 'Kurangi konsumsi garam', points: 8, done: false },
  ],
  missionStats: {
    streak: 4,
    points: 125,
    badge: 'Hypertension Hero',
  },
  iot: {
    strava: { stepsToday: 5234, syncedAt: '2025-10-28T09:05:00+07:00' },
    bloodPressure: {
      systolic: 138,
      diastolic: 86,
      hr: 72,
      takenAt: '2025-10-28T08:10:00+07:00',
    },
  },
  gateRules: { minTasksDonePct: 0.8, maxDaysSinceMeasure: 14 },
  activityReport: [
    {
      id: '2025-10-28-1',
      timestamp: '2025-10-28T09:05:00+07:00',
      steps: 5234,
      bloodPressure: '138/86',
      glucose: '110',
    },
    {
      id: '2025-10-27-1',
      timestamp: '2025-10-27T08:45:00+07:00',
      steps: 6120,
      bloodPressure: '130/82',
      glucose: '105',
    },
    {
      id: '2025-10-26-1',
      timestamp: '2025-10-26T07:55:00+07:00',
      steps: 4890,
      bloodPressure: '140/88',
      glucose: '118',
    },
  ],
};

export const STORAGE_KEYS = {
  profile: 'demo:profile',
  mcu: 'demo:mcu',
  missions: 'demo:missions',
  gate: 'demo:gate',
};
