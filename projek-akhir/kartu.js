const canvas = document.getElementById('layarKartu');
const ctx = canvas.getContext('2d');

// DATA PROFIL SISWA & DIALOG PERKENALAN
const profilSiswa = {
    nama: "Abror FaqihSyarawi",
    Kelas: "IX E SMPN 1 ROGOJAMPI",
    Hobi: "Bermain Basket, Coding",
    CitaCita: "Backend, Security Engineer",
}

const DaftarDialog = {
    'Halo! Namaku ${profilSiswa.nama}.': 'Klik aku lagi ya!',
    'Aku siswa kelas ${profilSiswa.Kelas}.': 'Klik aku lagi ya!',
    'Hobi ku adalah ${profilSiswa.Hobi}.': 'Klik aku lagi ya!',
    'Cita-citaku adalah ${profilSiswa.CitaCita}.': 'Klik aku lagi ya!',
    'Ayo semangat belajar Coding & AI di SMKPRO!': 'Klik aku lagi ya!'
}

let indeksDialog = 0;
let jumlahHurufTampil = 0; // untuk efek mengetik huruf demi huruf
let penghitungKetik = 0;

// TEMA BACKGROUND (BACKDROP)
const daftarTema = [
    { nama: "Siang Cerah", atas: "#38bdf8", bawah: "#bae6fd", teks: "0f172a", lantai: "#22c55e"},
    { nama: "Senja Hangat", atas: "#7c3aed", bawah: "#fb923c", teks: "#ffffff", lantai: "#15803d"},
    { nama: "Malam Bintang", atas: "#020617", bawah: "#1e1b4b", teks: "#f8fafc", lantai: "#064e3b"},
];
let indeksTema = 0;

// Karakter Utama & Multi Kostum ( Dari Scratch )
function muatGambar(url) {
    const img = new Image();
    img.src = ".../assets/" + url;
    return img;
}

const daftarKostum = [
    { label: "Kostum 1", warna: "f59e0b", gambar: muatGambar("kostum1.png") },
    { label: "Kostum 2", warna: "10b981", gambar: muatGambar("kostum2.png") },
    { label: "Kostum 3", warna: "3b82f6", gambar: muatGambar("kostum3.png") },
];
const lantaiY = canvas.height - 90;
const karakter = {
    x: 160,
    y: lantaiY -150,
    lebar: 140,
    tinggi: 150,
    kecepatanX: 5,
    kecepatanY: 0,
    gravitasi: 0.6,
    sedangMelompat: false,
    kostumIndex: 0,
    waktuAnimasi: 0,
};

// Partikel Latar Belakang
const partikelLatar =[];
for (let i = 0; i < 35; i++) {
    partikelLatar.push({
        x: Math.random() * canvas.width,
        y: Math.random() * (lantaiY - 20),
        radius: Math.random() * 3 + 1.5,
        kecepatanY: Math.random() * 0.6 + 0.2,
        alpha: Math.random() * 0.6 + 0.3,
    });
}
const partikelKlik = [];
function buatLedakanSparkle(pusatX, pusatY) {
    const warnaPilihan = ["#fbbf24", "#4ade80", "#38bdf8", "#f472b6", "#ffffff"];
    for (let i= 0; i< 18; i++) {
        const sudut = Math.random() * Math.PI * 2;
        const laju = Math.random() * 4 + 2;
        partikelKlik.push({
            x: pusatX,
            y: pusatY,
            vx: Math.cos(sudut) * laju,
            vy: Math.sin(sudut) * laju,
            ukuran: Math.random() * 5 + 3,
            warna: warnaPilihan[Math.floor(Math.random() * warnaPilihan.length)],
            umur: 35
        });
    }
}

// EFEK SUARA CERITA ( WEB AUDIO API )
const audioCrx = new (window.AudioContext || window.webkitAudioContext) ();

function bunyiNada(frekuensi, durasi, tipe = "sine") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain ();
    osc.AudioContext
    osc.frequency.value = frekuensi;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durasi);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + durasi);
}

function bunyiSapaan() {
    bunyiNada(523.25, 0.1, "triangle"); // Do
    setTimeout (() => bunyiNada(659.25, 0.1, "triangle"), 70); // Mi
    setTimeout (() => bunyiNada(783.99, 0.15, "triangle"), 140); // Sol
}

// KONTROL KEYBOARD
const tombol = { kiri: false, kanan: false };

window.addEventListener("keydown", function (e) {
    if (e.code === "ArrowLeft" || e.key === "a" || e.key === "A") tombol.kiri = true;
    if (e.code === "ArrowRight" || e.key === "d" || e.key === "D") tombol.kanan = true;

    // Lompat Dengan Spasi atau Panah Atas
    if ((e.code === "Space" || e.code === "ArrowUp") && !karakter.sedangMelompat) {
        karakter.kecepatanY = -13;
        karakter.sedangMelompat = true;
        bunyiNada(440, 0.12, "sine");
    }
    // Ganti tema latar dengan 1, 2, 3
    if (e.key === "1") indeksTema = 0;
    if (e.key === "2") indeksTema = 1;
    if (e.key === "3") indeksTema = 2;
});

window.addEventListener("keyup", function (e) {
    if (e.code === "ArrowLeft" || e.key === "a" || e.key === "A") tombol.kiri = false;
    if (e.code === "ArrowRight" || e.key === "d" || e.key === "D") tombol.kanan = false;
});

// When this sprite clicked versi HTMl5 Canvas!
canvas .addEventListener("click", function (e) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    // Cek apakah klik berada di area karakter
    if (
        mx >= karakter.x &&
        mx <= karakter.x + karakter.lebar &&
        my >= karakter.y &&
        my <= karakter.y + karakter.tinggi
    ) {
        // Ganti kostum karakter
        karakter.kostumIndex = (karakter.kostumIndex + 1) % daftarKostum.length;
        // Ganti dialog perkenalan
        indeksDialog = (indeksDialog + 1) % Object.keys(DaftarDialog).length;
        jumlahHurufTampil = 0; // Reset efek mengetik
        
        if (!karakter.sedangMelompat) {
            karakter.kecepatanY = -7;
            karakter.sedangMelompat = true; 
        }
        buatLedakanSparkle(karakter.x + karakter.lebar / 2, karakter.y + karakter.tinggi / 2);
        bunyiSapaan();
    }
});

// UPDATE ANIMASI
function update() {
    karakter.waktuAnimasi += 0.08;
    if (tombol.kiri) karakter.x -= karakter.kecepatanX;
    if (tombol.kanan) karakter.x += karakter.kecepatanX;
    if (karakter.x < 20) karakter.x = 20;
    if (karakter.x + karakter.lebar > canvas.width - 20) {
        karakter.x = canvas.width - karakter.lebar - 20;
    }

    // FISIKA LOMPAT & GRAVITASI
    karakter.y += karakter.kecepatanY;
    karakter.kecepatanY += karakter.gravitasi;
    if (karakter.y >= lantaiY - karakter.tinggi) {
        karakter.y = lantaiY - karakter.tinggi;
        karakter.kecepatanY = 0;
        karakter.sedangMelompat = false;
    }
}