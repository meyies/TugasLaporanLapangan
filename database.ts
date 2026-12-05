import * as SQLite from 'expo-sqlite';

export interface LaporanLapangan {
  id: number;
  lokasi: string;
  kondisi: 'Aman' | 'Perlu Perbaikan' | 'Bahaya';
  deskripsi: string;
  tanggal: string;
}

export const getDBConnection = async () => {
  return await SQLite.openDatabaseAsync('laporan_lapangan.db');
};

export const initDatabase = async () => {
  const db = await getDBConnection();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS laporan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lokasi TEXT NOT NULL,
      kondisi TEXT NOT NULL,
      deskripsi TEXT,
      tanggal TEXT NOT NULL
    );
  `);
};

// CREATE
export const tambahLaporan = async (
  lokasi: string,
  kondisi: string,
  deskripsi: string
) => {
  const db = await getDBConnection();
  const tanggal = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const result = await db.runAsync(
    'INSERT INTO laporan (lokasi, kondisi, deskripsi, tanggal) VALUES (?, ?, ?, ?)',
    [lokasi, kondisi, deskripsi, tanggal]
  );
  return result.lastInsertRowId;
};

// READ
export const ambilSemuaLaporan = async (): Promise<LaporanLapangan[]> => {
  const db = await getDBConnection();
  const allRows = await db.getAllAsync<LaporanLapangan>(
    'SELECT * FROM laporan ORDER BY id DESC'
  );
  return allRows;
};

// UPDATE
export const updateLaporan = async (
  id: number,
  lokasi: string,
  kondisi: string,
  deskripsi: string
) => {
  const db = await getDBConnection();
  await db.runAsync(
    'UPDATE laporan SET lokasi = ?, kondisi = ?, deskripsi = ? WHERE id = ?',
    [lokasi, kondisi, deskripsi, id]
  );
};

// DELETE
export const hapusLaporan = async (id: number) => {
  const db = await getDBConnection();
  await db.runAsync('DELETE FROM laporan WHERE id = ?', [id]);
};