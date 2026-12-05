import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ambilSemuaLaporan,
  hapusLaporan,
  initDatabase,
  LaporanLapangan,
  tambahLaporan,
  updateLaporan,
} from './database';

type StatusKondisi = 'Aman' | 'Perlu Perbaikan' | 'Bahaya';
type FilterStatus = 'Semua' | StatusKondisi;

const OPSI_KONDISI: Array<{
  label: StatusKondisi;
  shortLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { label: 'Aman', shortLabel: 'Aman', icon: 'checkmark-circle' },
  { label: 'Perlu Perbaikan', shortLabel: 'Perbaikan', icon: 'warning' },
  { label: 'Bahaya', shortLabel: 'Bahaya', icon: 'alert-circle' },
];

export default function LaporanScreen() {
  const [daftarLaporan, setDaftarLaporan] = useState<LaporanLapangan[]>([]);
  const [lokasi, setLokasi] = useState('');
  const [kondisi, setKondisi] = useState<StatusKondisi>('Aman');
  const [deskripsi, setDeskripsi] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('Semua');

  const flatListRef = useRef<FlatList<LaporanLapangan>>(null);

  useEffect(() => {
    const setup = async () => {
      await initDatabase();
      await muatData();
    };
    setup();
  }, []);

  const muatData = async () => {
    const data = await ambilSemuaLaporan();
    setDaftarLaporan(data);
  };

  const statistik = useMemo(() => {
    return {
      total: daftarLaporan.length,
      aman: daftarLaporan.filter((item) => item.kondisi === 'Aman').length,
      perbaikan: daftarLaporan.filter((item) => item.kondisi === 'Perlu Perbaikan').length,
      bahaya: daftarLaporan.filter((item) => item.kondisi === 'Bahaya').length,
    };
  }, [daftarLaporan]);

  const laporanTersaring = useMemo(() => {
    if (filterStatus === 'Semua') return daftarLaporan;
    return daftarLaporan.filter((item) => item.kondisi === filterStatus);
  }, [daftarLaporan, filterStatus]);

  const resetForm = () => {
    setLokasi('');
    setKondisi('Aman');
    setDeskripsi('');
    setEditId(null);
  };

  const handleSimpan = async () => {
    if (!lokasi.trim()) {
      Alert.alert('Validasi', 'Nama lokasi atau titik pantau wajib diisi.');
      return;
    }

    if (editId !== null) {
      await updateLaporan(editId, lokasi.trim(), kondisi, deskripsi.trim());
      Alert.alert('Berhasil', 'Data laporan kondisi telah diperbarui.');
    } else {
      await tambahLaporan(lokasi.trim(), kondisi, deskripsi.trim());
      Alert.alert('Berhasil', 'Laporan kondisi baru berhasil disimpan.');
    }

    resetForm();
    await muatData();
  };

  const handleEdit = (item: LaporanLapangan) => {
    setEditId(item.id);
    setLokasi(item.lokasi);
    setKondisi(item.kondisi);
    setDeskripsi(item.deskripsi);
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const handleHapus = (id: number) => {
    Alert.alert('Hapus Laporan', 'Yakin ingin menghapus data laporan ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          if (editId === id) resetForm();
          await hapusLaporan(id);
          await muatData();
        },
      },
    ]);
  };

  const getStatusTheme = (status: StatusKondisi) => {
    switch (status) {
      case 'Aman':
        return {
          bg: '#DCFCE7',
          text: '#15803D',
          border: '#86EFAC',
          accent: '#16A34A',
          icon: 'checkmark-circle' as keyof typeof Ionicons.glyphMap,
        };
      case 'Perlu Perbaikan':
        return {
          bg: '#FEF3C7',
          text: '#B45309',
          border: '#FCD34D',
          accent: '#D97706',
          icon: 'warning' as keyof typeof Ionicons.glyphMap,
        };
      case 'Bahaya':
        return {
          bg: '#FEE2E2',
          text: '#B91C1C',
          border: '#FCA5A5',
          accent: '#DC2626',
          icon: 'alert-circle' as keyof typeof Ionicons.glyphMap,
        };
    }
  };

  const headerContent = (
    <View>
      {/* TOP HEADER */}
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.headerSubtitle}>INSPEKSI & MONITORING</Text>
          <Text style={styles.headerTitle}>Kondisi Lapangan</Text>
        </View>
        <View style={styles.totalPill}>
          <Ionicons name="layers-outline" size={15} color="#0284C7" />
          <Text style={styles.totalPillText}>{statistik.total} Data</Text>
        </View>
      </View>

      {/* RINGKASAN STATISTIK (KLIK UNTUK FILTER) */}
      <View style={styles.statsRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.statCard,
            filterStatus === 'Aman' && styles.statCardActiveAman,
          ]}
          onPress={() =>
            setFilterStatus(filterStatus === 'Aman' ? 'Semua' : 'Aman')
          }
        >
          <View style={[styles.statDot, { backgroundColor: '#16A34A' }]} />
          <Text style={styles.statNumber}>{statistik.aman}</Text>
          <Text style={styles.statLabel}>Aman</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.statCard,
            filterStatus === 'Perlu Perbaikan' && styles.statCardActivePerbaikan,
          ]}
          onPress={() =>
            setFilterStatus(
              filterStatus === 'Perlu Perbaikan' ? 'Semua' : 'Perlu Perbaikan'
            )
          }
        >
          <View style={[styles.statDot, { backgroundColor: '#D97706' }]} />
          <Text style={styles.statNumber}>{statistik.perbaikan}</Text>
          <Text style={styles.statLabel}>Perbaikan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.statCard,
            filterStatus === 'Bahaya' && styles.statCardActiveBahaya,
          ]}
          onPress={() =>
            setFilterStatus(filterStatus === 'Bahaya' ? 'Semua' : 'Bahaya')
          }
        >
          <View style={[styles.statDot, { backgroundColor: '#DC2626' }]} />
          <Text style={styles.statNumber}>{statistik.bahaya}</Text>
          <Text style={styles.statLabel}>Bahaya</Text>
        </TouchableOpacity>
      </View>

      {/* FORM INPUT CARD */}
      <View
        style={[
          styles.formCard,
          editId !== null && styles.formCardEditing,
        ]}
      >
        <View style={styles.formHeaderRow}>
          <View style={styles.formTitleGroup}>
            <Ionicons
              name={editId !== null ? 'create' : 'add-circle'}
              size={18}
              color={editId !== null ? '#D97706' : '#0284C7'}
            />
            <Text style={styles.formTitle}>
              {editId !== null ? 'Edit Laporan Terpilih' : 'Input Laporan Baru'}
            </Text>
          </View>
          {editId !== null && (
            <View style={styles.editModeTag}>
              <Text style={styles.editModeTagText}>Mode Edit</Text>
            </View>
          )}
        </View>

        <Text style={styles.label}>Lokasi / Titik Pantau</Text>
        <View style={styles.inputWrapper}>
          <Ionicons
            name="location-outline"
            size={18}
            color="#64748B"
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.inputWithIcon}
            placeholder="Contoh: Gudang Sektor B / Tiang #12"
            placeholderTextColor="#94A3B8"
            value={lokasi}
            onChangeText={setLokasi}
          />
        </View>

        <Text style={styles.label}>Status Kondisi</Text>
        <View style={styles.statusContainer}>
          {OPSI_KONDISI.map((item) => {
            const isSelected = kondisi === item.label;
            const theme = getStatusTheme(item.label);
            return (
              <TouchableOpacity
                key={item.label}
                activeOpacity={0.8}
                style={[
                  styles.statusButton,
                  isSelected && {
                    backgroundColor: theme.bg,
                    borderColor: theme.accent,
                  },
                ]}
                onPress={() => setKondisi(item.label)}
              >
                <Ionicons
                  name={item.icon}
                  size={16}
                  color={isSelected ? theme.text : '#64748B'}
                />
                <Text
                  style={[
                    styles.statusText,
                    isSelected && { color: theme.text, fontWeight: '700' },
                  ]}
                >
                  {item.shortLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Catatan / Deskripsi Temuan</Text>
        <TextInput
          style={[styles.inputBox, styles.textArea]}
          placeholder="Tuliskan detail kondisi atau tindakan yang diperlukan..."
          placeholderTextColor="#94A3B8"
          value={deskripsi}
          onChangeText={setDeskripsi}
          multiline
        />

        <View style={styles.actionRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.btnSimpan,
              editId !== null && { backgroundColor: '#0F172A' },
            ]}
            onPress={handleSimpan}
          >
            <Ionicons
              name={editId !== null ? 'checkmark-done' : 'save-outline'}
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.btnText}>
              {editId !== null ? 'Simpan Perubahan' : 'Simpan Laporan'}
            </Text>
          </TouchableOpacity>

          {editId !== null && (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.btnBatal}
              onPress={resetForm}
            >
              <Ionicons name="close" size={18} color="#475569" />
              <Text style={styles.btnBatalText}>Batal</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* HEADER DAFTAR RIWAYAT */}
      <View style={styles.listSectionHeader}>
        <Text style={styles.listSectionTitle}>
          Riwayat Laporan ({laporanTersaring.length})
        </Text>
        {filterStatus !== 'Semua' && (
          <TouchableOpacity
            onPress={() => setFilterStatus('Semua')}
            style={styles.resetFilterBtn}
          >
            <Text style={styles.resetFilterText}>Tampilkan Semua</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={laporanTersaring}
          keyExtractor={(item) => item.id.toString()}
          ListHeaderComponent={headerContent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Ionicons name="clipboard-outline" size={38} color="#94A3B8" />
              <Text style={styles.emptyTitle}>
                {filterStatus === 'Semua'
                  ? 'Belum Ada Laporan'
                  : `Tidak Ada Status "${filterStatus}"`}
              </Text>
              <Text style={styles.emptySub}>
                {filterStatus === 'Semua'
                  ? 'Isi formulir di atas untuk mencatat kondisi lapangan pertama Anda.'
                  : 'Tekan kartu statistik di atas atau "Tampilkan Semua" untuk melihat semua data.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const theme = getStatusTheme(item.kondisi);
            return (
              <View style={styles.card}>
                {/* Garis indikator status di sisi kiri kartu */}
                <View
                  style={[styles.cardAccentBar, { backgroundColor: theme.accent }]}
                />

                <View style={styles.cardBody}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardTitleWrapper}>
                      <Ionicons
                        name="location"
                        size={16}
                        color="#0284C7"
                        style={{ marginRight: 5 }}
                      />
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {item.lokasi}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: theme.bg,
                          borderColor: theme.border,
                        },
                      ]}
                    >
                      <Ionicons name={theme.icon} size={12} color={theme.text} />
                      <Text style={[styles.badgeText, { color: theme.text }]}>
                        {item.kondisi}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardMetaRow}>
                    <Ionicons name="time-outline" size={13} color="#94A3B8" />
                    <Text style={styles.cardDate}>{item.tanggal}</Text>
                  </View>

                  {item.deskripsi ? (
                    <Text style={styles.cardDesc}>{item.deskripsi}</Text>
                  ) : (
                    <Text style={styles.cardDescEmpty}>
                      Tidak ada catatan tambahan.
                    </Text>
                  )}

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.actionChipEdit}
                      onPress={() => handleEdit(item)}
                    >
                      <Ionicons name="create-outline" size={14} color="#0284C7" />
                      <Text style={styles.linkEdit}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionChipDelete}
                      onPress={() => handleHapus(item.id)}
                    >
                      <Ionicons name="trash-outline" size={14} color="#DC2626" />
                      <Text style={styles.linkHapus}>Hapus</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },

  /* TOP HEADER */
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 14,
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#0284C7',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  totalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  totalPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0369A1',
  },

  /* SUMMARY STATS */
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'flex-start',
  },
  statCardActiveAman: {
    borderColor: '#16A34A',
    backgroundColor: '#F0FDF4',
  },
  statCardActivePerbaikan: {
    borderColor: '#D97706',
    backgroundColor: '#FFFBEB',
  },
  statCardActiveBahaya: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 1,
  },

  /* FORM CARD */
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  formCardEditing: {
    borderColor: '#F59E0B',
    borderWidth: 1.5,
  },
  formHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  formTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  editModeTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  editModeTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    marginBottom: 14,
  },
  inputIcon: {
    marginRight: 8,
  },
  inputWithIcon: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  inputBox: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
    marginBottom: 14,
  },
  textArea: {
    height: 76,
    textAlignVertical: 'top',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  btnSimpan: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0284C7',
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  btnBatal: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  btnBatalText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '600',
  },

  /* LIST SECTION HEADER */
  listSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  resetFilterBtn: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  resetFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284C7',
  },

  /* EMPTY STATE */
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },

  /* REPORT CARD */
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  cardAccentBar: {
    width: 5,
  },
  cardBody: {
    flex: 1,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  cardTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    marginBottom: 8,
  },
  cardDate: {
    fontSize: 12,
    color: '#64748B',
  },
  cardDesc: {
    fontSize: 13.5,
    color: '#334155',
    lineHeight: 19,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  cardDescEmpty: {
    fontSize: 12.5,
    fontStyle: 'italic',
    color: '#94A3B8',
    marginBottom: 10,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  actionChipEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  actionChipDelete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  linkEdit: {
    color: '#0284C7',
    fontSize: 12,
    fontWeight: '600',
  },
  linkHapus: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
  },
});