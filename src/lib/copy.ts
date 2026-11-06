/**
 * Kamus microcopy resmi aplikasi Kas Kelas Digitech University.
 * Sesuai panduan DESAIN.md bab 11 dan aturan Anti-Slop (Hard Gate R-02: tanpa karakter em dash).
 */

export const COPY = {
  app: {
    title: "Kas Kelas Digitech University",
    subtitle: "Sistem Informasi & Transparansi Iuran Kas Mahasiswa",
    shortTitle: "Kas Kelas",
    footerText: "Sistem Kas Kelas Digitech University. Hak cipta dilindungi.",
  },
  public: {
    title: "Cek status kas kelas",
    subtitle: "Masukkan nama dan NIM sesuai data kampus.",
    nameLabel: "Nama lengkap",
    namePlaceholder: "Pilih atau cari nama Anda",
    nimLabel: "NIM",
    nimPlaceholder: "Masukkan 8 digit NIM",
    checkButton: "Cek status",
    loading: "Memeriksa data...",
    privacyNotice: "Data hanya dipakai untuk mencocokkan status kas.",
    backButton: "Cek lagi",
    resultLunas: "Lunas. Semua iuran sampai minggu ini sudah terbayar.",
    resultArrears: (amount: string, weeks: number) =>
      `Menunggak ${amount}. ${weeks} minggu belum terbayar. Bayar ke bendahara, lalu cek lagi.`,
    errorNotFound: "Data tidak ditemukan. Periksa kembali nama dan NIM.",
    errorRateLimit: "Terlalu banyak percobaan. Coba lagi dalam 1 menit.",
    errorGeneral: "Gagal memuat data. Coba lagi.",
    recentPaymentsTitle: "Pembayaran terakhir",
    emptyPayments: "Belum ada riwayat pembayaran yang tercatat.",
    summaryTotalDue: "Total wajib",
    summaryTotalPaid: "Sudah bayar",
    summaryArrears: "Tunggakan",
  },
  admin: {
    loginTitle: "Masuk sebagai bendahara",
    loginSubtitle: "Akses khusus bendahara kelas untuk kelola kas.",
    emailLabel: "Email bendahara",
    passwordLabel: "Kata sandi",
    loginButton: "Masuk",
    loginFailed: "Email atau kata sandi salah.",
    logoutButton: "Keluar",
    navDashboard: "Dashboard",
    navStudents: "Mahasiswa",
    navPayments: "Pembayaran",
    navExpenses: "Pengeluaran",
    navArrears: "Tunggakan",
    navSettings: "Pengaturan",
    navMore: "Lainnya",
    periodWeek: "Minggu",
    periodMonth: "Bulan",
    periodYear: "Tahun",
    recordPaymentButton: "Catat pembayaran",
    paymentRecordedToast: "Pembayaran tercatat.",
    downloadReportButton: "Unduh laporan",
    reportDownloadedToast: "Laporan diunduh.",
    exportExcel: "Excel (.xlsx)",
    exportWord: "Word (.docx)",
    exportPdf: "PDF (.pdf)",
    emptyDashboard: "Belum ada pembayaran di periode ini.",
    emptyArrears: "Tidak ada tunggakan. Semua mahasiswa aktif sudah lunas.",
    deletePaymentTitle: "Hapus pembayaran?",
    deletePaymentConfirm: (amount: string, name: string) =>
      `Pembayaran ${amount} atas nama ${name} akan dihapus dan tidak bisa dikembalikan.`,
    actionDelete: "Hapus",
    actionCancel: "Batal",
    actionSave: "Simpan",
  },
} as const;

export default COPY;

