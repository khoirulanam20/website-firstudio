type Message = {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  needs?: string;
  message: string;
};

/** Baris judul email tidak boleh berisi baris baru dari pengirim. */
const line = (text: string) => text.replace(/\s+/g, ' ').trim();

async function getRecipients() {
  const setting = await strapi.documents('api::setting.setting').findFirst({ locale: 'id', status: 'published' });
  return (setting?.notifyEmails ?? '')
    .split(',')
    .map((item: string) => item.trim())
    .filter(Boolean);
}

async function notify(entry: Message, to: string[]) {
  if (!process.env.SMTP_HOST) return strapi.log.warn('Pesan masuk tersimpan, tapi SMTP_HOST belum diatur. Email tidak dikirim.');
  if (!to.length) return strapi.log.warn('Pesan masuk tersimpan, tapi "Penerima pesan formulir" di Pengaturan masih kosong.');

  await strapi
    .plugin('email')
    .service('email')
    .send({
      to: to.join(', '),
      replyTo: entry.email,
      subject: line(`Pesan baru dari ${entry.name}${entry.company ? ` (${entry.company})` : ''}`),
      text: [
        `Nama: ${entry.name}`,
        `Perusahaan: ${entry.company || '-'}`,
        `Email: ${entry.email}`,
        `Telepon: ${entry.phone || '-'}`,
        `Kebutuhan: ${entry.needs || '-'}`,
        '',
        entry.message,
        '',
        'Balas email ini untuk menjawab pengirimnya. Pesan juga tersimpan di CMS, menu Pesan Masuk.',
      ].join('\n'),
    });
}

const failed = (error: Error) => strapi.log.error(`Email pesan masuk gagal dikirim: ${error.message}`);

export default {
  /**
   * Penerima dibaca di sini karena hook ini berjalan di dalam transaksi database, yang sudah ditutup
   * saat email dikirim di belakang. Kegagalan email tidak membatalkan pesan yang tersimpan.
   */
  async afterCreate({ result }: { result: Message }) {
    const to = await getRecipients();
    notify(result, to).catch(failed);
  },
};
