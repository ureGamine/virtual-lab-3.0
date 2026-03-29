const quizQuestions = [
  {
    question: "Serum manakah yang bereaksi dengan sampel darah golongan A?",
    options: [
      "Anti-A dan Anti-AB",
      "Anti-B saja",
      "Anti-B dan Anti-AB",
      "Tidak ada serum yang bereaksi"
    ],
    correctIndex: 0,
    explanation: "Golongan darah A memiliki antigen A, sehingga bereaksi dengan Anti-A dan juga Anti-AB."
  },
  {
    question: "Apa arti hasil ketika sampel darah menggumpal pada Anti-A, Anti-B, dan Anti-AB?",
    options: [
      "Golongan darah O",
      "Golongan darah B",
      "Golongan darah AB",
      "Golongan darah A"
    ],
    correctIndex: 2,
    explanation: "Reaksi pada ketiga serum menunjukkan bahwa antigen A dan B hadir sekaligus, sehingga darah termasuk golongan AB."
  },
  {
    question: "Apa yang dimaksud dengan aglutinasi dalam uji golongan darah?",
    options: [
      "Perubahan warna serum menjadi lebih gelap",
      "Penggumpalan sel darah merah akibat reaksi antigen-antibodi",
      "Penguapan darah saat dicampur serum",
      "Pemecahan pipet selama proses pengujian"
    ],
    correctIndex: 1,
    explanation: "Aglutinasi adalah penggumpalan eritrosit yang terjadi ketika antibodi pada serum bertemu antigen yang sesuai."
  },
  {
    question: "Jika darah bereaksi dengan Anti-B dan Anti-AB, tetapi tidak bereaksi dengan Anti-A, golongan darahnya adalah...",
    options: [
      "A",
      "AB",
      "B",
      "O"
    ],
    correctIndex: 2,
    explanation: "Pola Anti-B (+), Anti-AB (+), dan Anti-A (-) menunjukkan adanya antigen B, sehingga termasuk golongan darah B."
  },
  {
    question: "Apa fungsi penggunaan serum Anti-AB pada praktikum ini?",
    options: [
      "Membuat warna darah menjadi lebih jelas",
      "Menentukan Rh darah",
      "Menjadi kontrol untuk mendeteksi antigen A atau B secara gabungan",
      "Mengencerkan sampel darah"
    ],
    correctIndex: 2,
    explanation: "Serum Anti-AB membantu mengonfirmasi keberadaan antigen A dan/atau B karena dapat bereaksi dengan keduanya."
  },
  {
    question: "Sampel darah yang tidak menunjukkan aglutinasi pada Anti-A, Anti-B, maupun Anti-AB termasuk golongan...",
    options: [
      "O",
      "A",
      "B",
      "AB"
    ],
    correctIndex: 0,
    explanation: "Tidak adanya aglutinasi berarti sampel tidak memiliki antigen A maupun B, sehingga tergolong darah O."
  }
];

document.addEventListener("DOMContentLoaded", () => {
  initHeaderState();
  initNavigation();
  initSimulationLoader();
  initQuiz();
});

function initHeaderState() {
  const header = document.querySelector("[data-site-header]");

  if (!header) {
    return;
  }

  const syncHeaderState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };

  syncHeaderState();
  window.addEventListener("scroll", syncHeaderState, { passive: true });
}

function initNavigation() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  const links = menu ? [...menu.querySelectorAll("a")] : [];
  const page = document.body.dataset.page;

  links.forEach((link) => {
    if (link.dataset.nav === page) {
      link.classList.add("active");
    }

    link.addEventListener("click", () => {
      if (window.innerWidth <= 860 && menu && toggle) {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  if (!toggle || !menu) {
    return;
  }

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

function initSimulationLoader() {
  const loader = document.querySelector("[data-simulation-loader]");
  const frame = document.querySelector("[data-simulation-frame]");

  if (!loader || !frame) {
    return;
  }

  const hideLoader = () => {
    loader.classList.add("is-hidden");
  };

  frame.addEventListener("load", () => {
    window.setTimeout(hideLoader, 500);
  });

  window.setTimeout(() => {
    if (!loader.classList.contains("is-hidden")) {
      const message = loader.querySelector("p");

      if (message) {
        message.textContent = "Simulasi masih dimuat. Jika koneksi lokal lambat, tunggu beberapa saat lagi.";
      }
    }
  }, 6000);
}

function initQuiz() {
  const quizApp = document.querySelector("[data-quiz-app]");

  if (!quizApp) {
    return;
  }

  const elements = {
    questionCounter: quizApp.querySelector("[data-question-counter]"),
    questionText: quizApp.querySelector("[data-question-text]"),
    optionsContainer: quizApp.querySelector("[data-options-container]"),
    feedbackBox: quizApp.querySelector("[data-feedback-box]"),
    progressBar: quizApp.querySelector("[data-progress-bar]"),
    prevButton: quizApp.querySelector("[data-prev-question]"),
    nextButton: quizApp.querySelector("[data-next-question]"),
    resultScreen: quizApp.querySelector('[data-quiz-screen="result"]'),
    questionScreen: quizApp.querySelector('[data-quiz-screen="question"]'),
    resultTitle: quizApp.querySelector("[data-result-title]"),
    resultScore: quizApp.querySelector("[data-result-score]"),
    resultMessage: quizApp.querySelector("[data-result-message]"),
    restartButton: quizApp.querySelector("[data-restart-quiz]")
  };

  const state = {
    currentQuestion: 0,
    answers: new Array(quizQuestions.length).fill(null)
  };

  const getScore = () =>
    state.answers.reduce((total, answer, index) => {
      return total + (answer === quizQuestions[index].correctIndex ? 1 : 0);
    }, 0);

  const updateProgress = () => {
    const answeredCount = state.answers.filter((answer) => answer !== null).length;
    elements.progressBar.style.width = `${(answeredCount / quizQuestions.length) * 100}%`;
  };

  const renderFeedback = (question, selectedIndex) => {
    if (selectedIndex === null) {
      elements.feedbackBox.className = "quiz-feedback";
      elements.feedbackBox.innerHTML = "<p>Pilih satu jawaban untuk melihat umpan balik instan.</p>";
      return;
    }

    const isCorrect = selectedIndex === question.correctIndex;
    elements.feedbackBox.className = `quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}`;
    elements.feedbackBox.innerHTML = `
      <strong>${isCorrect ? "Benar." : "Belum tepat."}</strong>
      <p>${question.explanation}</p>
    `;
  };

  const renderOptions = (question, selectedIndex) => {
    elements.optionsContainer.innerHTML = "";

    question.options.forEach((option, optionIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.textContent = option;

      if (selectedIndex !== null) {
        button.disabled = true;

        if (optionIndex === question.correctIndex) {
          button.classList.add("correct");
        } else if (optionIndex === selectedIndex) {
          button.classList.add("incorrect");
        }
      }

      button.addEventListener("click", () => {
        if (state.answers[state.currentQuestion] !== null) {
          return;
        }

        state.answers[state.currentQuestion] = optionIndex;
        renderQuestion();
      });

      elements.optionsContainer.appendChild(button);
    });
  };

  const renderQuestion = () => {
    const question = quizQuestions[state.currentQuestion];
    const selectedIndex = state.answers[state.currentQuestion];

    elements.questionCounter.textContent = `Soal ${state.currentQuestion + 1} dari ${quizQuestions.length}`;
    elements.questionText.textContent = question.question;
    elements.prevButton.disabled = state.currentQuestion === 0;
    elements.nextButton.disabled = selectedIndex === null;
    elements.nextButton.textContent =
      state.currentQuestion === quizQuestions.length - 1 ? "Lihat Hasil" : "Soal Berikutnya";

    renderOptions(question, selectedIndex);
    renderFeedback(question, selectedIndex);
    updateProgress();
  };

  const showResult = () => {
    const score = getScore();
    const percentage = Math.round((score / quizQuestions.length) * 100);

    let title = "Pemahaman Dasar Sudah Terbentuk";
    let message = "Kamu sudah mengenali konsep utama sistem ABO. Coba ulangi simulasi untuk memperkuat interpretasi pola reaksi.";

    if (percentage >= 85) {
      title = "Excellent Lab Reader";
      message = "Interpretasimu sangat kuat. Kamu sudah memahami hubungan serum, antigen, dan aglutinasi dengan sangat baik.";
    } else if (percentage >= 65) {
      title = "Pemahamanmu Sudah Bagus";
      message = "Konsep dasarnya sudah tepat. Sedikit latihan tambahan akan membuatmu lebih cepat membaca pola hasil uji.";
    }

    elements.resultTitle.textContent = title;
    elements.resultScore.textContent = `${score} / ${quizQuestions.length} (${percentage}%)`;
    elements.resultMessage.textContent = message;
    elements.questionScreen.classList.add("hidden");
    elements.resultScreen.classList.remove("hidden");
    elements.progressBar.style.width = "100%";
  };

  elements.prevButton.addEventListener("click", () => {
    if (state.currentQuestion > 0) {
      state.currentQuestion -= 1;
      renderQuestion();
    }
  });

  elements.nextButton.addEventListener("click", () => {
    if (state.answers[state.currentQuestion] === null) {
      return;
    }

    if (state.currentQuestion === quizQuestions.length - 1) {
      showResult();
      return;
    }

    state.currentQuestion += 1;
    renderQuestion();
  });

  elements.restartButton.addEventListener("click", () => {
    state.currentQuestion = 0;
    state.answers = new Array(quizQuestions.length).fill(null);
    elements.resultScreen.classList.add("hidden");
    elements.questionScreen.classList.remove("hidden");
    renderQuestion();
  });

  renderQuestion();
}
