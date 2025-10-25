# 🛡️ Image Sensor v1.0.0

Chrome extension untuk otomatis blur gambar yang mengandung keyword tertentu dengan smooth animation dan detection yang powerful.

## ✨ Features

- 🔍 **Smart Keyword Matching** - Deteksi gambar berdasarkan alt text, title, src, dan context sekitar
- 🎭 **Smooth Blur Animation** - Transisi blur yang halus dengan cubic-bezier easing
- ⚡ **4 Speed Modes** - Pilih antara Paling Cepat, Cepat, Normal, atau Lambat sesuai kebutuhan
- 🔄 **Dynamic Content Support** - Auto-detect gambar baru (lazy load, infinite scroll, dll)
- 👆 **One-Click Uncensor** - Tombol uncensor untuk reveal gambar individual
- 💾 **Persistent Settings** - Keywords dan preferences tersimpan otomatis
- 🎯 **Enhanced Detection** - Multiple scanning strategies untuk catch semua gambar

## 🚀 Installation

1. Download atau clone repository ini
2. Buka Chrome dan ketik `chrome://extensions/` di address bar
3. Enable **Developer mode** (toggle di kanan atas)
4. Klik **Load unpacked**
5. Pilih folder extension ini
6. Extension siap digunakan! 🎉

## 📖 How to Use

### Adding Keywords

1. Klik icon **Image Sensor** di toolbar Chrome
2. Ketik keyword yang ingin diblur di input field
3. Tekan **Enter** atau klik tombol **Add**
4. Klik **Save Settings** untuk apply perubahan

### Removing Keywords

1. Buka popup extension
2. Klik tombol **x** di samping keyword yang ingin dihapus
3. Klik **Save Settings**

### Speed Modes

- **Paling Cepat** - Instant detection menggunakan requestAnimationFrame (high CPU usage)
- **Cepat** - Scan setiap 300ms
- **Normal** - Scan setiap 800ms (recommended)
- **Lambat** - Scan setiap 1500ms (battery saver)

### Uncensoring Images

Setiap gambar yang diblur memiliki tombol **Uncensor** di pojok kanan bawah. Klik untuk reveal gambar.

## 🔧 Technical Details

### Detection Methods

Extension ini menggunakan multiple detection strategies:

1. **MutationObserver** - Mendeteksi gambar baru yang ditambahkan ke DOM
2. **Periodic Scanning** - Interval-based scan sesuai speed mode
3. **Lazy Load Handler** - Khusus untuk gambar dengan `loading="lazy"`
4. **Scroll Trigger** - Scan saat user scroll (debounced)
5. **Click Trigger** - Scan setelah user interaction
6. **Multiple Initial Scans** - Scan di 0ms, 300ms, 1s, dan 2.5s setelah page load

### Context Scanning

Extension memeriksa context dari:
- `img.alt` - Alternative text
- `img.title` - Title attribute
- `img.src` - Image source URL
- `parentElement.innerText` - Text di parent element
- `closest()` - Text di container terdekat (figure, div, p, article, section)

### Keyword Matching

- Case-insensitive
- Normalisasi karakter (hapus special chars)
- Support multi-word keywords
- Partial matching

## 📁 File Structure

```
image-sensor/
├── manifest.json          # Extension configuration
├── background.js          # Background service worker
├── content_script.js      # Main detection & censoring logic
├── popup.html            # Extension popup UI
├── popup.js              # Popup interaction logic
├── icon.png              # Extension icon (you need to add this)
└── README.md             # Documentation
```

## 🎨 Icon Requirements

Extension ini membutuhkan file `icon.png`. Buat icon dengan spesifikasi:
- Size: 128x128 pixels (akan di-resize otomatis untuk 16x16 dan 48x48)
- Format: PNG dengan transparent background
- Design: Simple, recognizable icon (misal: shield dengan eye, blur symbol, dll)

Atau bisa pakai placeholder icon dulu untuk testing.

## 🤝 Contributing

Feel free to submit issues atau pull requests untuk improvements!

## 📝 Notes

- Extension ini bekerja di semua website (`<all_urls>`)
- Settings tersimpan menggunakan `chrome.storage.sync`
- Content script dijalankan di `document_start` untuk early detection
- Tidak menggunakan external dependencies

## ⚠️ Performance Tips

- Gunakan mode **Normal** atau **Lambat** untuk battery-powered devices
- Semakin banyak keywords, semakin intensive scanning-nya
- Mode **Paling Cepat** cocok untuk monitoring real-time tapi CPU-intensive

## 🛠️ Troubleshooting

**Gambar tidak terdeteksi?**
- Pastikan keyword match dengan context gambar
- Coba gunakan speed mode yang lebih cepat
- Scroll atau klik di area gambar untuk trigger scan

**Extension tidak bekerja?**
- Refresh page setelah install/update extension
- Check apakah extension enabled di `chrome://extensions/`
- Pastikan tidak ada error di console

**Performance issues?**
- Kurangi jumlah keywords
- Gunakan speed mode **Lambat**
- Clear keywords yang tidak diperlukan

## 📄 License

MIT License - Feel free to use and modify!

---

**v1.0.0** - Initial Release 🎉

Made with ❤️ untuk internet yang lebih comfortable