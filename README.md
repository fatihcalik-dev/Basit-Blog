# Basit Blog Sayfası

Saf HTML5, CSS3 ve JavaScript ile yazılmış, verileri tarayıcıda saklayan küçük bir blog uygulaması.

## Özellikler

**Zorunlu**
- Başlık ve içerik formu (boş gönderimde uyarı)
- Yazıların en yeniden eskiye listelenmesi ve boş durum mesajı
- Düzenleme ("Yazıyı Güncelle" modu ve "İptal") ve onay pencereli silme
- `localStorage` ile kalıcı kayıt ve ilk açılışta örnek yazılar

**Ekstra**
- Oluşturulma veya güncellenme tarihi
- Anlık arama
- "Devamını Oku" ile genişleyen kartlar
- Aydınlık / karanlık mod (tercih saklanır)
- Bildirim mesajları
- Responsive tasarım
- Manzara arka planı, cam efekti ve parlayan şeffaf butonlar

## Kullanılan Teknolojiler

HTML5 (semantik etiketler, `<dialog>`), CSS3 (değişkenler, Grid, Flexbox), JavaScript (DOM, olaylar, Web Storage). Harici kütüphane yoktur.

## Dosya Yapısı

```
basit-blog/
├── index.html   # Sayfa yapısı
├── style.css    # Tasarım ve temalar
├── manzara-gunduz.svg  # Aydınlık mod arka planı
├── manzara-gece.svg    # Karanlık mod arka planı
├── script.js    # Uygulama mantığı
└── README.md    # Dokümantasyon
```

## Kurulum ve Çalıştırma

1. Klasörü bilgisayarınıza indirin (zip ise önce çıkarın).
2. `index.html` dosyasını güncel bir tarayıcıda açın. Kurulum veya internet gerekmez.

İsterseniz VS Code "Live Server" eklentisiyle de çalıştırabilirsiniz.

## Örnek Kullanım Senaryoları

- **Ekleme:** Başlık ve içeriği yazın, "Yazıyı Ekle"ye basın. Yazı listenin en üstünde görünür.
- **Düzenleme:** Kartta "Düzenle"ye basın, metni değiştirip "Yazıyı Güncelle"yi seçin. Vazgeçmek için "İptal"e basın.
- **Silme:** "Sil"e basın ve açılan pencerede onaylayın.
- **Arama:** Arama kutusuna bir kelime yazın; liste anında süzülür.

## Teknik Notlar

- **XSS koruması:** Kullanıcı metinleri `innerHTML` yerine `textContent` ile eklenir.
- **Veri saklama:** Yazılar yalnızca bu tarayıcıda tutulur. Tarayıcı verileri silinirse kaybolur.

## Geliştirici Notu / Ders Bilgisi

- Ad Soyad: Fatih Murat Çalık
- Öğrenci No: 2514506040
- Ders: İleri Web Tasarım Uygulamaları I
- Öğretim Elemanı: Emrah Beydilli
- Not: Web dersi ek puan ödevi.
