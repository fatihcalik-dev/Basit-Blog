'use strict';

// localStorage'da kullanılan anahtarlar
const YAZI_ANAHTARI = 'basitBlog.yazilar';
const TEMA_ANAHTARI = 'basitBlog.tema';

// HTML elemanlarını id ile seçen kısa yardımcı fonksiyon
const $ = (id) => document.getElementById(id);

let yazilar = [];          // Tüm blog yazıları
let duzenlenenId = null;   // Düzenlenen yazının kimliği (yoksa null)
let silinecekId = null;    // Silme onayı bekleyen yazının kimliği
const acikYazilar = new Set(); // "Devamını Oku" ile açılmış yazılar
let bildirimZamanlayici;

/* ---------- Depolama ---------- */

// localStorage'dan okur; erişim engelliyse null döndürür
function oku(anahtar) {
  try { return localStorage.getItem(anahtar); } catch { return null; }
}

// localStorage'a yazar; başarılı olup olmadığını döndürür
function yaz(anahtar, deger) {
  try { localStorage.setItem(anahtar, deger); return true; } catch { return false; }
}

// İlk açılışta gösterilecek örnek yazılar
function ornekYazilar() {
  const simdi = Date.now();
  return [
    { id: 'ornek-1', baslik: 'Bloguma hoş geldiniz', icerik: 'Bu bir örnek yazıdır. Formu kullanarak yeni yazı ekleyebilir, bu yazıyı düzenleyebilir veya silebilirsiniz.', olusturma: simdi, guncelleme: null },
    { id: 'ornek-2', baslik: 'Web öğrenirken aldığım notlar', icerik: 'HTML sayfanın iskeletini kurar. Semantik etiketler hem okunabilirliği hem de erişilebilirliği artırır.\n\nCSS görünümü belirler. Değişkenler kullanınca karanlık mod eklemek çok kolaylaşır.\n\nJavaScript ise sayfaya davranış kazandırır. Olayları dinler, veriyi saklar ve ekranı günceller.\n\nBu yazı, "Devamını Oku" özelliğini gösterebilmek için uzun tutuldu.', olusturma: simdi - 86400000, guncelleme: null }
  ];
}

// Kayıtlı yazıları yükler; hiç kayıt yoksa örnekleri ekler
function yazilariYukle() {
  const kayit = oku(YAZI_ANAHTARI);
  if (kayit === null) {
    yazilar = ornekYazilar();
    yazilariKaydet();
    return;
  }
  try {
    const veri = JSON.parse(kayit);
    yazilar = Array.isArray(veri) ? veri : [];
  } catch {
    yazilar = []; // Bozuk veri varsa boş listeyle başla
  }
}

// Güncel listeyi localStorage'a kaydeder
function yazilariKaydet() {
  return yaz(YAZI_ANAHTARI, JSON.stringify(yazilar));
}

/* ---------- Ekrana basma ---------- */

// Güvenli eleman oluşturur: metin textContent ile eklenir (XSS koruması)
function eleman(etiket, sinif, metin) {
  const el = document.createElement(etiket);
  if (sinif) el.className = sinif;
  if (metin) el.textContent = metin;
  return el;
}

function tarihBicimle(zaman) {
  return new Date(zaman).toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short' });
}

// Tek bir yazının kartını oluşturur
function kartOlustur(yazi) {
  const kart = eleman('article', 'kart');
  const tarih = yazi.guncelleme
    ? 'Güncellendi: ' + tarihBicimle(yazi.guncelleme)
    : 'Oluşturuldu: ' + tarihBicimle(yazi.olusturma);
  const metin = eleman('p', acikYazilar.has(yazi.id) ? 'metin' : 'metin kisa', yazi.icerik);
  const butonlar = eleman('div', 'butonlar');

  const devam = eleman('button', 'btn devam', acikYazilar.has(yazi.id) ? 'Daha Az Göster' : 'Devamını Oku');
  devam.addEventListener('click', () => {
    const kisaldi = metin.classList.toggle('kisa');
    kisaldi ? acikYazilar.delete(yazi.id) : acikYazilar.add(yazi.id);
    devam.textContent = kisaldi ? 'Devamını Oku' : 'Daha Az Göster';
  });

  const duzenle = eleman('button', 'btn', 'Düzenle');
  duzenle.addEventListener('click', () => duzenlemeyeBasla(yazi.id));

  const sil = eleman('button', 'btn tehlike', 'Sil');
  sil.addEventListener('click', () => silmeOnayiIste(yazi.id));

  butonlar.append(devam, duzenle, sil);
  kart.append(eleman('h3', '', yazi.baslik), eleman('p', 'tarih', tarih), metin, butonlar);
  return kart;
}

// Listeyi aramaya göre süzer, en yeniden eskiye sıralar ve çizer
function listele() {
  const aranan = $('arama').value.trim().toLocaleLowerCase('tr-TR');
  const sonuc = yazilar
    .filter((y) => (y.baslik + '\n' + y.icerik).toLocaleLowerCase('tr-TR').includes(aranan))
    .sort((a, b) => b.olusturma - a.olusturma);

  $('yaziListesi').replaceChildren(...sonuc.map(kartOlustur));
  $('bosDurum').hidden = sonuc.length > 0;
  $('bosDurum').textContent = yazilar.length === 0
    ? 'Henüz yazı eklenmedi. İlk yazınızı formdan ekleyebilirsiniz.'
    : 'Aramanızla eşleşen yazı bulunamadı.';

  // Metin kartta tamamen görünüyorsa "Devamını Oku" butonunu gizle
  document.querySelectorAll('.kart').forEach((kart) => {
    const metin = kart.querySelector('.metin');
    if (metin.classList.contains('kisa')) {
      kart.querySelector('.devam').hidden = metin.scrollHeight <= metin.clientHeight + 1;
    }
  });
}

/* ---------- Form işlemleri ---------- */

// Formu "yeni yazı" moduna döndürür
function formuSifirla() {
  duzenlenenId = null;
  $('yaziFormu').reset();
  uyariTemizle();
  $('formBasligi').textContent = 'Yeni yazı';
  $('kaydetButonu').textContent = 'Yazıyı Ekle';
  $('iptalButonu').hidden = true;
}

function uyariTemizle() {
  $('formUyari').hidden = true;
  $('baslik').classList.remove('hatali');
  $('icerik').classList.remove('hatali');
}

// Yeni yazı ekler veya düzenlenen yazıyı günceller
function formGonder(olay) {
  olay.preventDefault();
  uyariTemizle();
  const baslik = $('baslik').value.trim();
  const icerik = $('icerik').value.trim();

  if (!baslik || !icerik) {
    $('baslik').classList.toggle('hatali', !baslik);
    $('icerik').classList.toggle('hatali', !icerik);
    $('formUyari').textContent = 'Lütfen başlık ve içerik alanlarını doldurun.';
    $('formUyari').hidden = false;
    $(baslik ? 'icerik' : 'baslik').focus();
    return;
  }

  const mevcut = yazilar.find((y) => y.id === duzenlenenId);
  if (mevcut) {
    Object.assign(mevcut, { baslik, icerik, guncelleme: Date.now() });
  } else {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    yazilar.push({ id, baslik, icerik, olusturma: Date.now(), guncelleme: null });
    $('arama').value = ''; // Yeni yazı listede görünsün
  }
  sonucBildir(mevcut ? 'Yazı güncellendi.' : 'Yazı eklendi.');
  formuSifirla();
  listele();
}

// Seçilen yazıyı forma doldurur
function duzenlemeyeBasla(id) {
  const yazi = yazilar.find((y) => y.id === id);
  if (!yazi) return;
  uyariTemizle();
  duzenlenenId = id;
  $('baslik').value = yazi.baslik;
  $('icerik').value = yazi.icerik;
  $('formBasligi').textContent = 'Yazıyı düzenle';
  $('kaydetButonu').textContent = 'Yazıyı Güncelle';
  $('iptalButonu').hidden = false;
  $('baslik').focus();
  $('yaziFormu').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ---------- Silme ---------- */

function silmeOnayiIste(id) {
  const yazi = yazilar.find((y) => y.id === id);
  silinecekId = id;
  $('silMetni').textContent = `"${yazi.baslik}" kalıcı olarak silinecek.`;
  $('silModali').returnValue = ''; // Esc ile kapatma silme sayılmasın
  $('silModali').showModal();
}

// Modal kapanınca, "Sil" seçildiyse yazıyı kaldırır
function modalKapandi() {
  if ($('silModali').returnValue !== 'sil') return;
  yazilar = yazilar.filter((y) => y.id !== silinecekId);
  if (duzenlenenId === silinecekId) formuSifirla();
  sonucBildir('Yazı silindi.');
  listele();
}

/* ---------- Bildirim ve tema ---------- */

// Kaydeder ve sonucu kullanıcıya bildirir
function sonucBildir(mesaj) {
  const kaydedildi = yazilariKaydet();
  $('bildirim').textContent = kaydedildi ? mesaj : 'Tarayıcı kaydetmeye izin vermedi.';
  $('bildirim').classList.add('goster');
  clearTimeout(bildirimZamanlayici);
  bildirimZamanlayici = setTimeout(() => $('bildirim').classList.remove('goster'), 2500);
}

function temaUygula(tema) {
  document.documentElement.dataset.tema = tema;
  $('temaButonu').textContent = tema === 'koyu' ? 'Aydınlık Mod' : 'Karanlık Mod';
}

/* ---------- Başlangıç ---------- */

$('yaziFormu').addEventListener('submit', formGonder);
$('iptalButonu').addEventListener('click', formuSifirla);
$('arama').addEventListener('input', listele);
$('silModali').addEventListener('close', modalKapandi);
window.addEventListener('resize', listele);
$('temaButonu').addEventListener('click', () => {
  const yeni = document.documentElement.dataset.tema === 'koyu' ? 'acik' : 'koyu';
  temaUygula(yeni);
  yaz(TEMA_ANAHTARI, yeni);
});

// Kayıtlı tema yoksa işletim sisteminin tercihi kullanılır
temaUygula(oku(TEMA_ANAHTARI) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik'));
yazilariYukle();
listele();
