/* WORLD Explore — local interactive features, no external portal required. */
(() => {
  const signals = [...document.querySelectorAll(".signal-card")];
  const searchInput = document.querySelector("#signal-search");
  const filterButtons = [...document.querySelectorAll(".signal-filter")];
  const noSignals = document.querySelector("#no-signals");
  let activeFilter = "Semua";

  function filterSignals() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visible = 0;
    signals.forEach(card => {
      const matchesCategory = activeFilter === "Semua" || card.dataset.category === activeFilter;
      const haystack = `${card.dataset.search || ""} ${card.textContent}`.toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const show = matchesCategory && matchesSearch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (noSignals) noSignals.hidden = visible > 0;
  }

  searchInput?.addEventListener("input", filterSignals);
  filterButtons.forEach(button => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    filterSignals();
  }));

  document.querySelectorAll(".signal-open").forEach(button => {
    button.addEventListener("click", () => {
      const detail = document.querySelector(`#detail-${button.dataset.signal}`);
      const opening = detail.hidden;
      detail.hidden = !opening;
      button.setAttribute("aria-expanded", String(opening));
      button.firstChild.textContent = opening ? "Tutup perspektif " : "Lihat perspektif ";
    });
  });

  const signalNames = {
    ai: "Kecerdasan buatan",
    chips: "Semikonduktor",
    energy: "Energi generasi baru",
    bio: "Bioteknologi",
    cyber: "Keamanan siber",
    quantum: "Komputasi kuantum"
  };
  const storageKey = "worldExploreWatchlist";
  const watchList = document.querySelector("#watch-list");
  const watchCount = document.querySelector("#watch-count");
  let saved = [];
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(stored)) saved = stored.filter(id => Object.hasOwn(signalNames, id));
  } catch (_) { saved = []; }

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch (_) {}
    renderWatchlist();
  }
  function renderWatchlist() {
    watchCount.textContent = `${saved.length} topik tersimpan`;
    watchList.replaceChildren();
    if (!saved.length) {
      const empty = document.createElement("p");
      empty.className = "watch-empty";
      empty.textContent = "Belum ada topik tersimpan. Pilih “Simpan ke watchlist” pada salah satu kartu di atas.";
      watchList.append(empty);
    } else {
      saved.forEach(id => {
        const item = document.createElement("div");
        item.className = "watch-item";
        const name = document.createElement("span");
        name.textContent = signalNames[id];
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "×";
        remove.setAttribute("aria-label", `Hapus ${signalNames[id]} dari watchlist`);
        remove.addEventListener("click", () => {
          saved = saved.filter(value => value !== id);
          persist();
        });
        item.append(name, remove);
        watchList.append(item);
      });
    }
    document.querySelectorAll(".save-signal").forEach(button => {
      const isSaved = saved.includes(button.dataset.save);
      button.setAttribute("aria-pressed", String(isSaved));
      button.textContent = isSaved ? "✓ Tersimpan di watchlist" : "＋ Simpan ke watchlist";
    });
  }
  document.querySelectorAll(".save-signal").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.save;
      saved = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
      persist();
    });
  });
  document.querySelector("#clear-watchlist")?.addEventListener("click", () => {
    saved = [];
    persist();
  });
  renderWatchlist();

  const impactCopy = {
    ai: {
      student: ["AI dan kegiatan belajar", "AI dapat membantu mencari ide, memahami konsep, dan berlatih. Gunakan sebagai pendamping: periksa fakta, pahami prosesnya, dan tetap kerjakan analisis dengan kemampuan sendiri."],
      creator: ["AI dan produktivitas kerja", "AI dapat membantu membuat draf, mengolah ide, atau merangkum bahan. Hasilnya tetap perlu diperiksa agar akurat, orisinal, dan sesuai kebutuhan."],
      community: ["AI dalam kehidupan sehari-hari", "AI hadir pada rekomendasi, layanan pelanggan, dan fitur perangkat. Memahami batasannya membantu masyarakat menjaga privasi dan mengenali informasi keliru."]
    },
    cyber: {
      student: ["Keamanan akun pelajar", "Gunakan kata sandi unik, aktifkan verifikasi dua langkah, jangan membagikan kode OTP, dan periksa tautan sebelum membukanya."],
      creator: ["Melindungi karya dan data kerja", "Cadangkan berkas penting, batasi akses akun, gunakan autentikasi berlapis, dan waspadai lampiran atau tautan yang tidak dikenal."],
      community: ["Keamanan digital keluarga", "Perbarui perangkat, aktifkan perlindungan akun, dan biasakan memverifikasi pesan yang meminta uang atau data pribadi."]
    },
    energy: {
      student: ["Energi bersih di lingkungan belajar", "Panel surya, lampu hemat energi, dan kebiasaan mematikan perangkat saat tidak digunakan dapat menjadi contoh penerapan efisiensi energi."],
      creator: ["Efisiensi energi dalam aktivitas kerja", "Perangkat hemat daya, pengaturan penggunaan listrik, dan pemanfaatan energi terbarukan dapat membantu menekan konsumsi energi."],
      community: ["Energi bersih untuk masyarakat", "Teknologi surya dan penyimpanan energi berpotensi memperluas akses listrik, tetapi perlu infrastruktur, biaya, dan perawatan yang sesuai."]
    },
    chips: {
      student: ["Chip di balik perangkat", "Prosesor pada ponsel dan komputer menjalankan instruksi aplikasi. Memahami chip membantu mengenali mengapa performa, efisiensi, dan harga perangkat berbeda."],
      creator: ["Chip dan perangkat produktif", "Kemampuan prosesor, GPU, dan memori memengaruhi proses desain, penyuntingan, komputasi, serta pekerjaan berbasis AI."],
      community: ["Semikonduktor dan kehidupan modern", "Chip menopang komunikasi, transportasi, layanan kesehatan, dan industri. Gangguan pasokan dapat berdampak pada ketersediaan serta harga produk."]
    }
  };
  document.querySelector("#show-impact")?.addEventListener("click", () => {
    const topic = document.querySelector("#impact-topic").value;
    const role = document.querySelector("#impact-role").value;
    const [heading, description] = impactCopy[topic][role];
    document.querySelector("#impact-result").innerHTML = `<span class="result-label">YOUR IMPACT LENS</span><h3>${heading}</h3><p>${description}</p>`;
  });

  // Bank soal diperluas. Setiap sesi mengambil 10 soal acak tanpa pengulangan.
  const questionBank = [
    { q: "Apa fungsi utama autentikasi dua faktor?", a: ["Mempercepat koneksi internet", "Menambah lapisan verifikasi akun", "Menghapus seluruh data perangkat"], correct: 1, explain: "Autentikasi dua faktor menambahkan bukti identitas selain kata sandi, misalnya kode sekali pakai atau aplikasi autentikator." },
    { q: "Mengapa semikonduktor penting bagi teknologi modern?", a: ["Menjadi komponen penting dalam chip elektronik", "Menggantikan seluruh jaringan internet", "Berfungsi hanya sebagai bahan layar"], correct: 0, explain: "Semikonduktor memungkinkan pembuatan transistor dan chip yang mengendalikan banyak perangkat elektronik." },
    { q: "Apa sikap yang tepat saat menggunakan informasi dari AI?", a: ["Menganggap semua jawaban pasti benar", "Membagikan data pribadi sebanyak mungkin", "Memeriksa fakta dan sumbernya"], correct: 2, explain: "AI dapat menghasilkan informasi yang keliru. Hasilnya perlu diperiksa dengan sumber tepercaya dan tidak diberi data sensitif." },
    { q: "Apa tujuan utama enkripsi data?", a: ["Membuat file selalu berukuran kecil", "Mengubah data agar tidak mudah dibaca pihak yang tidak berwenang", "Menghapus riwayat internet"], correct: 1, explain: "Enkripsi mengubah informasi menjadi bentuk tersandi yang hanya dapat dibaca dengan kunci yang sesuai." },
    { q: "Apa yang dimaksud dengan komputasi awan (cloud computing)?", a: ["Mengakses penyimpanan atau komputasi melalui internet", "Menggunakan komputer hanya saat cuaca mendung", "Memperbaiki perangkat keras secara otomatis"], correct: 0, explain: "Cloud computing menyediakan layanan seperti penyimpanan, server, dan perangkat lunak melalui jaringan internet." },
    { q: "Apa contoh tanda umum pesan phishing?", a: ["Pesan dari kontak yang dikenal selalu aman", "Permintaan mendesak untuk memberikan kata sandi atau OTP", "Pemberitahuan pembaruan dari menu resmi perangkat"], correct: 1, explain: "Phishing sering menyamar sebagai pihak tepercaya dan menekan korban agar menyerahkan informasi rahasia atau membuka tautan berbahaya." },
    { q: "Apa peran algoritma dalam aplikasi digital?", a: ["Mengatur langkah pemrosesan untuk menghasilkan keluaran", "Menambah kapasitas baterai secara fisik", "Menggantikan semua komponen perangkat keras"], correct: 0, explain: "Algoritma adalah urutan instruksi atau langkah logis untuk menyelesaikan masalah atau memproses data." },
    { q: "Mengapa pembaruan perangkat lunak penting?", a: ["Agar semua aplikasi otomatis gratis", "Untuk menghapus kebutuhan kata sandi", "Memperbaiki bug dan menutup celah keamanan"], correct: 2, explain: "Pembaruan sering membawa perbaikan kesalahan, peningkatan kompatibilitas, dan tambalan keamanan." },
    { q: "Apa yang dimaksud dengan Internet of Things (IoT)?", a: ["Jaringan perangkat fisik yang terhubung dan bertukar data", "Sistem untuk mencetak dokumen tanpa tinta", "Nama lain untuk mesin pencari"], correct: 0, explain: "IoT menghubungkan benda seperti sensor, kamera, dan perangkat rumah agar dapat mengirim atau menerima data." },
    { q: "Apa manfaat utama pencadangan (backup) data?", a: ["Membuat internet lebih cepat", "Memulihkan data ketika file asli hilang atau rusak", "Menghilangkan semua virus tanpa pemindaian"], correct: 1, explain: "Backup menyediakan salinan data sehingga informasi penting dapat dipulihkan setelah kerusakan, kehilangan, atau serangan." },
    { q: "Apa yang dimaksud dengan sumber terbuka (open source)?", a: ["Perangkat lunak yang hanya bisa dipakai satu orang", "Perangkat lunak tanpa kode program", "Kode sumber tersedia dengan lisensi yang mengizinkan penggunaan atau modifikasi tertentu"], correct: 2, explain: "Open source menyediakan kode sumber dengan ketentuan lisensi yang memungkinkan pengguna mempelajari, menggunakan, dan dalam batas lisensi memodifikasinya." },
    { q: "Mengapa pusat data membutuhkan sistem pendingin?", a: ["Server menghasilkan panas saat beroperasi", "Agar sinyal satelit berubah warna", "Untuk meningkatkan ukuran layar server"], correct: 0, explain: "Server yang bekerja menghasilkan panas. Pendinginan membantu menjaga suhu agar perangkat beroperasi stabil dan tidak cepat rusak." },
    { q: "Apa yang dimaksud dengan jejak digital?", a: ["Bekas fisik perangkat di lantai", "Rekaman aktivitas atau informasi yang tertinggal saat menggunakan layanan digital", "Nomor seri yang hanya ada pada keyboard"], correct: 1, explain: "Jejak digital dapat berupa unggahan, komentar, pencarian, dan data aktivitas yang tercatat ketika seseorang menggunakan layanan online." },
    { q: "Apa fungsi utama panel surya?", a: ["Mengubah energi cahaya matahari menjadi listrik", "Mengubah air laut menjadi bahan bakar", "Menyimpan sinyal Wi-Fi"], correct: 0, explain: "Sel fotovoltaik pada panel surya mengubah cahaya matahari menjadi energi listrik." },
    { q: "Apa yang membedakan komputer kuantum dari komputer klasik?", a: ["Komputer kuantum tidak membutuhkan energi", "Komputer kuantum hanya dapat membuka internet", "Komputer kuantum memanfaatkan qubit dan prinsip kuantum"], correct: 2, explain: "Qubit dapat merepresentasikan keadaan kuantum, sehingga cara pemrosesannya berbeda dari bit klasik yang bernilai 0 atau 1." },
    { q: "Apa tindakan paling aman ketika menerima tautan mencurigakan?", a: ["Langsung membukanya agar tidak terlambat", "Periksa pengirim dan alamat tautan melalui kanal resmi", "Teruskan ke semua kontak"], correct: 1, explain: "Jangan terburu-buru membuka tautan. Verifikasi pengirim dan kunjungi layanan melalui alamat resmi yang diketik sendiri." },
    { q: "Apa kegunaan kecerdasan buatan dalam pengenalan pola?", a: ["Menganalisis data untuk menemukan pola atau kecenderungan", "Menghilangkan kebutuhan data", "Menjamin semua prediksi selalu benar"], correct: 0, explain: "Model AI dapat mempelajari pola dari data, tetapi kualitas hasil tetap dipengaruhi data, metode, dan konteks penggunaannya." },
    { q: "Apa arti URL pada sebuah alamat web?", a: ["Universal Radio Link", "User Record List", "Uniform Resource Locator"], correct: 2, explain: "URL adalah alamat yang menunjukkan lokasi suatu sumber di internet, seperti halaman web atau berkas." },
    { q: "Mengapa kata sandi yang digunakan berulang kali berisiko?", a: ["Membuat layar menjadi lebih redup", "Jika satu layanan bocor, akun lain dengan kata sandi sama ikut terancam", "Membuat kapasitas penyimpanan penuh"], correct: 1, explain: "Kata sandi unik membatasi dampak kebocoran. Gunakan pengelola kata sandi untuk membantu membuat dan menyimpan kata sandi kuat." },
    { q: "Apa yang dimaksud dengan big data?", a: ["Kumpulan data besar dan kompleks yang memerlukan teknik khusus untuk diolah", "Satu file gambar berukuran besar saja", "Komputer dengan monitor paling besar"], correct: 0, explain: "Big data merujuk pada data dengan volume, kecepatan, atau keragaman tinggi yang membutuhkan pendekatan khusus untuk dianalisis." }
  ];

  let questions = [];
  let questionIndex = 0;
  let score = 0;
  let answered = false;
  let finished = false;
  const questionTitle = document.querySelector("#quiz-question");
  const optionsBox = document.querySelector("#quiz-options");
  const feedback = document.querySelector("#quiz-feedback");
  const nextButton = document.querySelector("#quiz-next");
  const stepLabel = document.querySelector("#quiz-step");
  const scoreLabel = document.querySelector("#quiz-score");

  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function startNewQuiz() {
    questions = shuffle(questionBank).slice(0, 10).map(question => {
      const options = shuffle(question.a.map((text, index) => ({ text, correct: index === question.correct })));
      return { ...question, a: options.map(option => option.text), correct: options.findIndex(option => option.correct) };
    });
    questionIndex = 0;
    score = 0;
    finished = false;
    nextButton.textContent = "Berikutnya ↗";
    renderQuestion();
  }
  function renderQuestion() {
    const question = questions[questionIndex];
    answered = false;
    stepLabel.textContent = `PERTANYAAN ${String(questionIndex + 1).padStart(2, "0")} / 10`;
    scoreLabel.textContent = `SKOR ${score}`;
    questionTitle.textContent = question.q;
    feedback.textContent = "Pilih satu jawaban. Setelah menjawab, kamu akan melihat pembahasan singkat.";
    optionsBox.replaceChildren();
    question.a.forEach((answer, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.answer = String(index);
      button.textContent = answer;
      button.addEventListener("click", () => chooseAnswer(index, button));
      optionsBox.append(button);
    });
    nextButton.disabled = true;
    nextButton.textContent = questionIndex === questions.length - 1 ? "Lihat hasil ↗" : "Berikutnya ↗";
  }
  function chooseAnswer(index, selectedButton) {
    if (answered || finished) return;
    answered = true;
    const question = questions[questionIndex];
    const buttons = [...optionsBox.querySelectorAll("button")];
    buttons.forEach((button, i) => {
      button.disabled = true;
      if (i === question.correct) button.classList.add("correct");
    });
    if (index === question.correct) {
      score += 1;
      feedback.textContent = `Benar! ${question.explain}`;
    } else {
      selectedButton.classList.add("incorrect");
      feedback.textContent = `Belum tepat. ${question.explain}`;
    }
    scoreLabel.textContent = `SKOR ${score}`;
    nextButton.disabled = false;
  }
  nextButton?.addEventListener("click", () => {
    if (finished) {
      startNewQuiz();
      return;
    }
    if (!answered) return;
    if (questionIndex < questions.length - 1) {
      questionIndex += 1;
      renderQuestion();
      return;
    }
    finished = true;
    stepLabel.textContent = "HASIL AKHIR / 10 SOAL";
    questionTitle.textContent = `Kamu memperoleh ${score} dari 10 poin.`;
    optionsBox.replaceChildren();
    const percentage = score * 10;
    feedback.textContent = percentage >= 80
      ? `Hebat! Nilaimu ${percentage}%. Pemahaman teknologi dasarmu sudah kuat. Coba sesi baru untuk pertanyaan yang berbeda.`
      : percentage >= 60
        ? `Bagus, nilaimu ${percentage}%. Pelajari kembali pembahasan, lalu coba sesi baru untuk memperluas wawasan.`
        : `Nilaimu ${percentage}%. Tidak masalah—gunakan pembahasan sebagai bahan belajar dan ulangi dengan 10 soal acak yang berbeda.`;
    scoreLabel.textContent = `SKOR ${score} / 10`;
    nextButton.disabled = false;
    nextButton.textContent = "Mulai kuis baru ↻";
  });
  startNewQuiz();
})();
