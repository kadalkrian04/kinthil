import { sql } from './db';

export interface ShowcaseItem {
  label: string;
  badge: string;
  headline: string;
  description: string;
  phoneTitle: string;
  phoneSubtitle: string;
  metric1Label: string;
  metric1Value: string;
  metric2Label: string;
  metric2Value: string;
  metric3Label: string;
  metric3Value: string;
  highlight1Title: string;
  highlight1Desc: string;
  highlight2Title: string;
  highlight2Desc: string;
  waMessage: string;
}

export interface ServiceCardItem {
  title: string;
  description: string;
}

export interface LandingContent {
  storeName: string;
  heroTitleMain: string;
  heroTitleAccent: string;
  heroDescription: string;
  heroSubtext: string;
  whatsappNumber: string;
  instagramHandle: string;
  instagramUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  showcase: {
    iphone: ShowcaseItem;
    android: ShowcaseItem;
    tradein: ShowcaseItem;
  };
  sectionTitle: string;
  sectionSubtitle: string;
  services: [ServiceCardItem, ServiceCardItem, ServiceCardItem];
  footerTagline: string;
  footerDescription: string;
}

export const DEFAULT_LANDING_CONTENT: LandingContent = {
  storeName: 'IRSAND GADGET',
  heroTitleMain: 'Gadget berkualitas,',
  heroTitleAccent: 'siap langsung pakai.',
  heroDescription:
    'IRSAND GADGET melayani jual beli iPhone Inter bekas (seri X – 16), smartphone Android pilihan, serta tukar tambah dengan unit terkurasi.',
  heroSubtext: 'Spesialis iPhone Inter X–16 • Garansi Toko • COD & Kirim Aman',
  whatsappNumber: '6281234567890',
  instagramHandle: '@irsand.gadget',
  instagramUrl: 'https://instagram.com/irsand.gadget',
  tiktokHandle: '@irsand.gadget',
  tiktokUrl: 'https://tiktok.com/@irsand.gadget',
  showcase: {
    iphone: {
      label: 'iPhone Inter (X–16)',
      badge: 'Best Seller • iPhone Inter Bekas X – 16',
      headline: 'iPhone Inter Bekas Seri X – 16 Pro Max',
      description:
        'Spesialis iPhone Inter bekas pilihan mulai seri X hingga 16 Pro Max. Fisik mulus terawat, fungsi normal 100%, bebas blokir IMEI, siap pakai.',
      phoneTitle: 'iPhone 15 Pro Max',
      phoneSubtitle: 'Inter Bekas • Seri X – 16 Ready',
      metric1Label: 'Battery Health',
      metric1Value: '88% – 100% Real',
      metric2Label: 'True Tone & Face ID',
      metric2Value: 'Aktif Normal',
      metric3Label: 'Sinyal & IMEI',
      metric3Value: 'All Operator Aman',
      highlight1Title: 'Seri Lengkap X – 16',
      highlight1Desc: 'Tersedia berbagai kapasitas & warna',
      highlight2Title: 'Lolos 35 Titik QC',
      highlight2Desc: 'Unit only & fullset siap cek sepuasnya',
      waMessage:
        'Halo IRSAND GADGET, saya mau tanya stok & daftar harga iPhone Inter bekas (seri X - 16) yang ready hari ini.',
    },
    android: {
      label: 'Android Flagship',
      badge: 'Resmi Indonesia • Mulus Terawat',
      headline: 'Samsung S-Series, Xiaomi & Flagship Lainnya',
      description:
        'Pilihan Android performa tinggi dengan layar jernih, kamera tajam, dan garansi resmi maupun garansi toko.',
      phoneTitle: 'Galaxy S24 Ultra',
      phoneSubtitle: 'Titanium Gray • 12/512GB',
      metric1Label: 'Kondisi Layar',
      metric1Value: 'Clean No Shadow',
      metric2Label: 'Performa & Suhu',
      metric2Value: 'Stabil & Normal',
      metric3Label: 'Kelengkapan',
      metric3Value: 'Original Bawaan',
      highlight1Title: 'Garansi Resmi & Toko',
      highlight1Desc: 'Jaminan aman pemakaian',
      highlight2Title: 'Siap COD & Cek Sepuasnya',
      highlight2Desc: 'Transparan sebelum deal',
      waMessage:
        'Halo IRSAND GADGET, boleh info stok HP Android flagship yang ready?',
    },
    tradein: {
      label: 'Tukar Tambah',
      badge: 'Proses Cepat • Harga Transparan',
      headline: 'Upgrade HP Lama Anda Tanpa Ribet',
      description:
        'Bawa atau kirim detail kondisi HP lama Anda, kami bantu hitung selisih tukar tambah ke iPhone atau Android secara fair dan cepat.',
      phoneTitle: 'Program Trade-In',
      phoneSubtitle: 'iPhone & Android Diterima',
      metric1Label: 'Estimasi Harga',
      metric1Value: 'Cepat via WhatsApp',
      metric2Label: 'Data Pribadi',
      metric2Value: 'Dibantu Pindah & Reset',
      metric3Label: 'Transaksi',
      metric3Value: 'COD / Langsung Toko',
      highlight1Title: 'Terima Kondisi Mulus/Minus',
      highlight1Desc: 'Penilaian jujur & masuk akal',
      highlight2Title: 'Langsung Bawa Pulang',
      highlight2Desc: 'Unit baru langsung siap pakai',
      waMessage:
        'Halo IRSAND GADGET, saya mau tanya estimasi tukar tambah HP saya.',
    },
  },
  sectionTitle: 'Dirancang agar belanja gadget lebih tenang.',
  sectionSubtitle:
    'Setiap unit iPhone Inter maupun Android yang kami tawarkan sudah melewati proses seleksi ketat, sehingga Anda mendapatkan perangkat terbaik tanpa rasa khawatir.',
  services: [
    {
      title: 'Unit Terkurasi & Bergaransi',
      description:
        'Semua fungsi kamera, layar, Face ID, baterai, dan sinyal dipastikan normal 100% sebelum unit dipasarkan ke pembeli.',
    },
    {
      title: 'Tukar Tambah & Jual Unit',
      description:
        'Ingin upgrade ke seri iPhone lebih baru atau jual HP lama Anda? Kami siap bantu proses taksir harga secara transparan.',
    },
    {
      title: 'Konsultasi & Order via WA',
      description:
        'Tanya detail foto/video unit, cek ketersediaan stok harian seri X–16, hingga atur jadwal COD langsung lewat WhatsApp.',
    },
  ],
  footerTagline: 'Spesialis iPhone Inter Bekas (X–16) & Smartphone Terpercaya',
  footerDescription:
    'Ada pertanyaan seputar ketersediaan stok unit iPhone Inter seri X–16, konsultasi spesifikasi, atau ingin tukar tambah HP? Hubungi admin resmi kami.',
};

export async function ensureLandingTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS landing_settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      content JSONB NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const existing = await sql`SELECT id FROM landing_settings WHERE id = 1 LIMIT 1`;
  if (existing.length === 0) {
    await sql`
      INSERT INTO landing_settings (id, content)
      VALUES (1, ${JSON.stringify(DEFAULT_LANDING_CONTENT)}::jsonb)
    `;
  }
}

export async function getLandingContent(): Promise<LandingContent> {
  try {
    await ensureLandingTable();
    const rows = await sql`
      SELECT content FROM landing_settings WHERE id = 1 LIMIT 1
    `;
    if (rows.length === 0 || !rows[0].content) {
      return DEFAULT_LANDING_CONTENT;
    }

    const saved = rows[0].content as Partial<LandingContent>;
    return {
      ...DEFAULT_LANDING_CONTENT,
      ...saved,
      showcase: {
        iphone: {
          ...DEFAULT_LANDING_CONTENT.showcase.iphone,
          ...(saved.showcase?.iphone || {}),
        },
        android: {
          ...DEFAULT_LANDING_CONTENT.showcase.android,
          ...(saved.showcase?.android || {}),
        },
        tradein: {
          ...DEFAULT_LANDING_CONTENT.showcase.tradein,
          ...(saved.showcase?.tradein || {}),
        },
      },
      services: [
        {
          ...DEFAULT_LANDING_CONTENT.services[0],
          ...(saved.services?.[0] || {}),
        },
        {
          ...DEFAULT_LANDING_CONTENT.services[1],
          ...(saved.services?.[1] || {}),
        },
        {
          ...DEFAULT_LANDING_CONTENT.services[2],
          ...(saved.services?.[2] || {}),
        },
      ],
    };
  } catch (err) {
    console.error('Error load landing content:', err);
    return DEFAULT_LANDING_CONTENT;
  }
}