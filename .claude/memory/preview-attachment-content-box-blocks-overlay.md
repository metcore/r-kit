---
name: preview-attachment-content-box-blocks-overlay
description: Klik area gelap di ModalPreviewAttachment dulu sering tidak menutup karena pembungkus konten full-size dan box img object-contain lebih lebar dari gambarnya
metadata:
  type: project
---

Overlay penutup ada di bawah pembungkus konten (`container h-full`, z-20).
Pembungkus itu dan box `<img className="h-full object-contain">` menutupi
area yang secara visual kosong (letterbox di kiri/kanan gambar), jadi klik di
situ tidak pernah sampai ke overlay.

Perbaikannya: pembungkus konten `pointer-events-none`, lalu elemen yang
memang interaktif (tombol header, img, video/iframe/audio) menyalakan
`pointer-events-auto` sendiri. img pakai `max-h-full max-w-full` di container
flex `min-h-0 flex-1` supaya box-nya = ukuran gambar.

Ikutannya: gambar yang di-zoom (transform scale) bisa menutupi header, jadi
header wajib `relative z-10`. Pan pakai pointer capture di img supaya
pointerup di luar gambar tidak jadi klik penutup. Zoom scroll pakai listener
`wheel` native `{ passive: false }` (onWheel React pasif, tidak bisa
preventDefault).

**How to apply:** jangan beri pembungkus konten modal full-screen
pointer-events normal kalau penutupnya overlay di bawahnya; cek juga box
elemen media vs isi visualnya.

Jebakan kedua: efek yang memasang listener ke `rootRef` wajib punya
`mounted` di deps. InputFile me-mount modal ini hanya saat terbuka, jadi
render pertama mengembalikan null (`mounted` masih false) → efek jalan
dengan ref kosong dan tidak pernah diulang → scroll malah menggulung
halaman. FileView tidak kena karena modalnya selalu ter-mount — tes di
FileView saja tidak cukup, tes juga lewat InputFile.
