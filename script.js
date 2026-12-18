/* ============================================================
   PICS na Espera — interações
   Sem bibliotecas, sem som, sem coleta de dados.
   ============================================================ */

(function () {
  "use strict";

  /* ---------------- Barra de progresso ---------------- */
  var progressBar = document.getElementById("progress-bar");
  if (progressBar) {
    var updateProgress = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var ratio = max > 0 ? doc.scrollTop / max : 0;
      progressBar.style.width = (ratio * 100).toFixed(2) + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  /* ---------------- Revelação ao rolar ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add("in");
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------------- Link ativo no menu ---------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var navSections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && navSections.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navSections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------------- Pausa guiada ---------------- */
  var MODES = {
    full: {
      label: "pausa completa",
      steps: [
        { dur: 20, text: "Acomode-se: pés no chão, ombros soltos. Os olhos podem ficar abertos." },
        { dur: 30, text: "Respire: puxe o ar pelo nariz e solte pela boca, 3 vezes, sem esforço." },
        { dur: 40, text: "Mãos: esfregue as palmas e faça círculos pequenos com o polegar na palma oposta." },
        { dur: 40, text: "Ombros e pescoço: solte os ombros e incline a cabeça de leve para cada lado, sem girar." },
        { dur: 30, text: "Braços e tronco: gire as palmas para cima e para baixo; incline o tronco de leve." },
        { dur: 20, text: "Fechamento: mais uma respiração tranquila e pronto." }
      ]
    },
    short: {
      label: "versão de 1 minuto",
      steps: [
        { dur: 15, text: "Acomode-se e respire uma vez, devagar." },
        { dur: 20, text: "Mais duas respirações suaves, sem encher demais." },
        { dur: 20, text: "Abra e feche as mãos devagar; solte os ombros." },
        { dur: 5, text: "Pronto. Obrigada por cuidar de você." }
      ]
    }
  };

  var ring = document.getElementById("ring");
  var timeEl = document.getElementById("timer-time");
  var modeEl = document.getElementById("timer-mode");
  var stepEl = document.getElementById("timer-step");
  var btnStart = document.getElementById("btn-start");
  var btnReset = document.getElementById("btn-reset");
  var btnShort = document.getElementById("btn-short");
  var timerVisual = document.getElementById("timer-visual");

  if (ring && btnStart) {
    var CIRC = 2 * Math.PI * 92;
    ring.style.strokeDasharray = String(CIRC);

    var mode = "full";
    var elapsed = 0;
    var running = false;
    var rafId = null;
    var lastTs = null;
    var lastStepIndex = 0;
    var finished = false;

    var total = function () {
      return MODES[mode].steps.reduce(function (sum, s) { return sum + s.dur; }, 0);
    };

    var currentStep = function (seconds) {
      var acc = 0;
      var steps = MODES[mode].steps;
      for (var i = 0; i < steps.length; i++) {
        acc += steps[i].dur;
        if (seconds < acc) return i;
      }
      return steps.length - 1;
    };

    var fmt = function (seconds) {
      var s = Math.max(0, Math.ceil(seconds));
      var m = Math.floor(s / 60);
      var r = s % 60;
      return m + ":" + String(r).padStart(2, "0");
    };

    var paint = function () {
      var t = total();
      timeEl.textContent = fmt(t - elapsed);
      ring.style.strokeDashoffset = String(CIRC * (1 - Math.min(1, elapsed / t)));
      var idx = currentStep(Math.min(elapsed, t - 0.01));
      if (idx !== lastStepIndex && !finished) {
        lastStepIndex = idx;
        stepEl.textContent = MODES[mode].steps[idx].text;
      }
    };

    var loop = function (ts) {
      if (!running) return;
      if (lastTs === null) lastTs = ts;
      var dt = (ts - lastTs) / 1000;
      lastTs = ts;
      elapsed += dt;
      if (elapsed >= total()) {
        elapsed = total();
        paint();
        stop(true);
        return;
      }
      paint();
      rafId = requestAnimationFrame(loop);
    };

    var start = function () {
      if (finished) reset();
      running = true;
      lastStepIndex = -1;
      lastTs = null;
      btnStart.textContent = "Pausar";
      if (timerVisual) timerVisual.classList.add("running");
      rafId = requestAnimationFrame(loop);
    };

    var stop = function (done) {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      lastTs = null;
      if (timerVisual) timerVisual.classList.remove("running");
      if (done) {
        finished = true;
        btnStart.textContent = "Começar de novo";
        stepEl.textContent = "Pausa concluída. Obrigada por cuidar de você.";
      } else {
        btnStart.textContent = "Continuar";
      }
    };

    var reset = function () {
      running = false;
      finished = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      lastTs = null;
      elapsed = 0;
      lastStepIndex = 0;
      if (timerVisual) timerVisual.classList.remove("running");
      btnStart.textContent = "Iniciar pausa";
      modeEl.textContent = MODES[mode].label;
      paint();
      stepEl.textContent = "Respire fundo. Quando quiser, comece.";
    };

    btnStart.addEventListener("click", function () {
      if (running) stop(false);
      else start();
    });

    btnReset.addEventListener("click", reset);

    btnShort.addEventListener("click", function () {
      mode = mode === "full" ? "short" : "full";
      btnShort.textContent = mode === "full" ? "Usar versão de 1 minuto" : "Usar versão de 3 minutos";
      reset();
    });

    reset();
  }

  /* ---------------- Modo brincadeira (crianças) ---------------- */
  var dialog = document.getElementById("play-dialog");
  var openBtn = document.getElementById("btn-open-play");
  var closeBtn = document.getElementById("play-close");
  var exitBtn = document.getElementById("play-exit");
  var actionBtn = document.getElementById("play-action");
  var titleEl = document.getElementById("play-title");
  var textEl = document.getElementById("play-text");
  var dots = Array.prototype.slice.call(document.querySelectorAll("#play-dots span"));
  var playBalloon = document.getElementById("play-balloon");
  var playFlame = document.getElementById("play-flame");
  var playInner = document.getElementById("play-inner");
  var confetti = document.getElementById("confetti");
  var MAX_ROUNDS = 3;
  var playState = { step: "intro", round: 0 };

  var buildConfetti = function () {
    if (!confetti) return;
    confetti.innerHTML = "";
    var colors = ["#EFB33F", "#BF5B3C", "#1B5547", "#DCEADF", "#E8622C"];
    for (var i = 0; i < 16; i++) {
      var piece = document.createElement("i");
      piece.style.setProperty("--x", (4 + Math.random() * 92) + "%");
      piece.style.setProperty("--c", colors[i % colors.length]);
      piece.style.setProperty("--delay", (Math.random() * 0.5) + "s");
      confetti.appendChild(piece);
    }
  };

  var renderPlay = function () {
    if (!titleEl) return;
    var step = playState.step;
    var round = playState.round;

    playInner.classList.remove("celebrate");
    playBalloon.classList.remove("inflated");
    playFlame.classList.remove("off");

    if (step === "intro") {
      titleEl.textContent = "Vamos brincar de balão e velinha?";
      textEl.textContent = "Chame um adulto para ficar junto. A brincadeira dura 1 minuto e é só respirar.";
      actionBtn.textContent = "Começar";
    } else if (step === "inflate") {
      titleEl.textContent = "Enche o balão";
      textEl.textContent = "Põe a mão na barriga. Puxa o ar pelo nariz e enche a barriga como um balão.";
      actionBtn.textContent = "Enchi!";
    } else if (step === "exhale") {
      titleEl.textContent = "Sopra a velinha";
      textEl.textContent = "Agora solta o ar bem devagar, como se apagasse a velinha.";
      actionBtn.textContent = "Soprei!";
      playBalloon.classList.add("inflated");
    } else {
      titleEl.textContent = "Muito bem!";
      textEl.textContent = "Você fez 3 vezes. Agora descansa e sente a barriga calminha.";
      actionBtn.textContent = "Brincar de novo";
      playInner.classList.add("celebrate");
    }

    dots.forEach(function (dot, i) {
      dot.classList.toggle("on", i < (step === "done" ? MAX_ROUNDS : round));
    });
  };

  var openPlay = function () {
    if (!dialog) return;
    playState.step = "intro";
    playState.round = 0;
    buildConfetti();
    renderPlay();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.documentElement.classList.add("no-scroll");
  };

  var closePlay = function () {
    if (!dialog) return;
    if (dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    document.documentElement.classList.remove("no-scroll");
  };

  if (dialog && openBtn) {
    openBtn.addEventListener("click", openPlay);
    closeBtn.addEventListener("click", closePlay);
    exitBtn.addEventListener("click", closePlay);
    dialog.addEventListener("close", function () {
      document.documentElement.classList.remove("no-scroll");
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closePlay();
    });

    actionBtn.addEventListener("click", function () {
      var step = playState.step;
      if (step === "intro") {
        playState.step = "inflate";
        playState.round = 1;
        renderPlay();
      } else if (step === "inflate") {
        playState.step = "exhale";
        renderPlay();
      } else if (step === "exhale") {
        actionBtn.disabled = true;
        playBalloon.classList.remove("inflated");
        playFlame.classList.add("off");
        window.setTimeout(function () {
          if (playState.round >= MAX_ROUNDS) {
            playState.step = "done";
          } else {
            playState.round += 1;
            playState.step = "inflate";
          }
          actionBtn.disabled = false;
          renderPlay();
        }, 850);
      } else {
        playState.step = "inflate";
        playState.round = 1;
        renderPlay();
      }
    });
  }

  /* ---------------- App instalável (PWA) ---------------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  var installBtn = document.getElementById("btn-install");
  var deferredInstall = null;

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredInstall = event;
    if (installBtn) installBtn.hidden = false;
  });

  if (installBtn) {
    installBtn.addEventListener("click", function () {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      deferredInstall.userChoice.then(function () {
        deferredInstall = null;
        installBtn.hidden = true;
      });
    });
    window.addEventListener("appinstalled", function () {
      installBtn.hidden = true;
    });
  }
})();
