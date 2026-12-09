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

  const questions = [
    { q: "Apa fungsi utama autentikasi dua faktor?", a: ["Mempercepat koneksi internet", "Menambah lapisan verifikasi akun", "Menghapus seluruh data perangkat"], correct: 1, explain: "Benar. Autentikasi dua faktor meminta bukti tambahan selain kata sandi." },
    { q: "Mengapa semikonduktor penting bagi teknologi modern?", a: ["Menjadi bahan utama semua layar kaca", "Menggantikan seluruh jaringan internet", "Menjadi komponen penting chip elektronik"], correct: 2, explain: "Tepat. Chip berbasis semikonduktor mengendalikan banyak perangkat elektronik." },
    { q: "Apa sikap yang tepat saat menggunakan informasi dari AI?", a: ["Memeriksa fakta dan sumbernya", "Menganggap semua jawaban pasti benar", "Membagikan data pribadi agar hasil lebih lengkap"], correct: 0, explain: "Betul. Hasil AI dapat keliru, sehingga perlu diverifikasi dan digunakan dengan bijak." }
  ];
  let questionIndex = 0;
  let score = 0;
  let answered = false;
  const questionTitle = document.querySelector("#quiz-question");
  const optionsBox = document.querySelector("#quiz-options");
  const feedback = document.querySelector("#quiz-feedback");
  const nextButton = document.querySelector("#quiz-next");
  const stepLabel = document.querySelector("#quiz-step");
  const scoreLabel = document.querySelector("#quiz-score");

  function renderQuestion() {
    const question = questions[questionIndex];
    answered = false;
    stepLabel.textContent = `PERTANYAAN ${String(questionIndex + 1).padStart(2, "0")} / 03`;
    scoreLabel.textContent = `SKOR ${score}`;
    questionTitle.textContent = question.q;
    feedback.textContent = "Pilih satu jawaban untuk melanjutkan.";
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
    if (answered) return;
    answered = true;
    const question = questions[questionIndex];
    const buttons = [...optionsBox.querySelectorAll("button")];
    buttons.forEach((button, i) => {
      button.disabled = true;
      if (i === question.correct) button.classList.add("correct");
    });
    if (index === question.correct) {
      score += 1;
      feedback.textContent = question.explain;
    } else {
      selectedButton.classList.add("incorrect");
      feedback.textContent = `Belum tepat. ${question.explain}`;
    }
    scoreLabel.textContent = `SKOR ${score}`;
    nextButton.disabled = false;
  }
  nextButton.addEventListener("click", () => {
    if (!answered) return;
    if (questionIndex < questions.length - 1) {
      questionIndex += 1;
      renderQuestion();
    } else {
      stepLabel.textContent = "HASIL AKHIR";
      questionTitle.textContent = `Kamu memperoleh ${score} dari 3 poin.`;
      optionsBox.replaceChildren();
      feedback.textContent = score === 3 ? "Luar biasa! Wawasan dasarmu kuat." : "Terus eksplorasi topik di WORLD untuk memperluas wawasanmu.";
      nextButton.disabled = false;
      nextButton.textContent = "Ulangi kuis ↻";
      nextButton.onclick = () => {
        questionIndex = 0;
        score = 0;
        nextButton.onclick = null;
        renderQuestion();
      };
    }
  });
  renderQuestion();
})();
