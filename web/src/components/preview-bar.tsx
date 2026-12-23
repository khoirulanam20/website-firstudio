/** Tampil hanya untuk tim yang membuka pratinjau dari CMS. */
export function PreviewBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 bg-ink px-4 py-3 text-[14px] leading-5 text-white">
      <p>Mode pratinjau. Halaman ini menampilkan draf yang belum terbit.</p>
      <form action="/api/preview" method="post">
        <button type="submit" className="font-semibold underline underline-offset-4">
          Keluar
        </button>
      </form>
    </div>
  );
}
