/* ============================
   --- Navegación ---
============================ */
document.querySelectorAll("nav button").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
        document.getElementById(btn.dataset.section).classList.add("active");
    });
});

/* ============================
   --- Modo Oscuro ---
============================ */
document.getElementById("toggle-dark").onclick = () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("modo_oscuro", document.body.classList.contains("dark"));
};

// Restaurar modo oscuro si estaba activo
if (localStorage.getItem("modo_oscuro") === "true") {
    document.body.classList.add("dark");
}

/* ==========================================
   --- Funciones para LocalStorage ---
========================================== */
function saveProgress(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function loadProgress(key, def = null) {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : def;
}

/* ============================
   --- Práctica ---
   Datos remotos + Local + Offline
============================ */

// Preguntas locales (fallback offline)
const practiceOpsLocal = [
    { q: "5² = ?", a: 25 },
    { q: "√81 = ?", a: 9 },
    { q: "3³ = ?", a: 27 },
    { q: "√49 = ?", a: 7 },
    { q: "2⁴ = ?", a: 16 },
    { q: "√100 = ?", a: 10 },
    { q: "7² = ?", a: 49 },
    { q: "√36 = ?", a: 6 }
];

let totalPracticas = loadProgress("practicas_correctas", 0);

async function loadPracticeRemote() {
    try {
        const res = await fetch("/api/practica");
        if (!res.ok) throw new Error("Error en servidor");
        const data = await res.json();

        document.getElementById("practice-question").textContent = data.q;
        document.getElementById("practice-answer").dataset.correct = data.a;
        document.getElementById("practice-answer").value = "";
        document.getElementById("practice-feedback").textContent = "";

    } catch (err) {
        console.log("Sin conexión o error → usando preguntas locales.");
        loadPracticeLocal();
    }
}

function loadPracticeLocal() {
    let r = practiceOpsLocal[Math.floor(Math.random() * practiceOpsLocal.length)];
    document.getElementById("practice-question").textContent = r.q;
    document.getElementById("practice-answer").dataset.correct = r.a;
    document.getElementById("practice-answer").value = "";
    document.getElementById("practice-feedback").textContent = "";
}

// Primera carga
// Primera carga
loadPracticeRemote();

document.getElementById("check-practice").onclick = () => {
    let ans = document.getElementById("practice-answer").value;
    let correct = document.getElementById("practice-answer").dataset.correct;
    let questionText = document.getElementById("practice-question").textContent;
    let feedback = document.getElementById("practice-feedback");

    if (ans == correct) {
        totalPracticas++;
        saveProgress("practicas_correctas", totalPracticas);
        feedback.innerHTML = "<b>✔ Correcto</b>";
        feedback.style.color = "green";
    } else {
        let explanation = "";
        if (questionText.includes("²") || questionText.includes("³") || questionText.includes("⁴")) {
            explanation = "Recuerda: Una potencia es multiplicar el número por sí mismo tantas veces como indique el exponente.";
        } else if (questionText.includes("√")) {
            explanation = "Recuerda: La raíz cuadrada busca un número que, multiplicado por sí mismo, dé el valor dentro de la raíz.";
        }

        feedback.innerHTML = `<b>❌ Incorrecto</b><br>La respuesta correcta es <b>${correct}</b>.<br><small>${explanation}</small>`;
        feedback.style.color = "red";
    }

    // Mostrar botón de siguiente y ocultar verificar
    document.getElementById("check-practice").style.display = "none";
    document.getElementById("next-practice").style.display = "inline-block";
};

document.getElementById("next-practice").onclick = () => {
    document.getElementById("practice-answer").value = "";
    document.getElementById("practice-feedback").textContent = "";
    document.getElementById("check-practice").style.display = "inline-block";
    document.getElementById("next-practice").style.display = "none";
    loadPracticeRemote();
};

/* ============================
   --- Quiz ---
   Con localStorage
============================ */

/* ============================
   --- Quiz ---
   Con localStorage
============================ */

const preguntas = [
    { p: "¿Cuánto es 4²?", r: "16" },
    { p: "¿Cuánto es √64?", r: "8" },
    { p: "¿Cuánto es 2⁵?", r: "32" },
    { p: "¿Cuánto es √100?", r: "10" },
    { p: "¿Cuánto es 6²?", r: "36" },
    { p: "¿Cuánto es 3³?", r: "27" },
    { p: "¿Cuánto es √49?", r: "7" },
    { p: "¿Cuánto es 5²?", r: "25" },
    { p: "¿Cuánto es √81?", r: "9" },
    { p: "¿Cuánto es 10²?", r: "100" },
    { p: "¿Cuánto es √144?", r: "12" },
    { p: "¿Cuánto es 2³?", r: "8" },
    { p: "¿Cuánto es √25?", r: "5" },
    { p: "¿Cuánto es 7²?", r: "49" },
    { p: "¿Cuánto es √16?", r: "4" },
    { p: "¿Cuánto es 8²?", r: "64" },
    { p: "¿Cuánto es √36?", r: "6" },
    { p: "¿Cuánto es 9²?", r: "81" }
];

let quizInterval;
const QUIZ_TIME_LIMIT = 300; // 5 minutos en segundos

function startTimer() {
    let timeLeft = QUIZ_TIME_LIMIT;
    const timerDisplay = document.getElementById("quiz-timer");

    clearInterval(quizInterval);
    updateTimerDisplay(timeLeft);

    quizInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay(timeLeft);

        if (timeLeft <= 0) {
            clearInterval(quizInterval);
            alert("¡Tiempo agotado! El cuestionario se enviará automáticamente.");
            submitQuiz();
        }
    }, 1000);
}

function updateTimerDisplay(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    document.getElementById("quiz-timer").textContent = `Tiempo: ${m}:${s}`;
}

function generarQuiz() {
    let cont = document.getElementById("quiz");
    cont.innerHTML = "";
    // Seleccionar 10 preguntas aleatorias
    let seleccion = preguntas.sort(() => 0.5 - Math.random()).slice(0, 10);

    seleccion.forEach((obj, i) => {
        cont.innerHTML += `
            <div class="card">
                <p>${i + 1}. ${obj.p}</p>
                <input type="text" id="q${i}" data-correct="${obj.r}" autocomplete="off">
            </div>`;
    });

    // Reiniciar feedback y timer
    document.getElementById("quiz-feedback").textContent = "";
    startTimer();
}

// Iniciar quiz solo cuando la sección es visible o al cargar si es la activa
if (document.getElementById("evaluacion").classList.contains("active")) {
    generarQuiz();
}

// Hook navigation to restart quiz when entering section
document.querySelectorAll("nav button").forEach(btn => {
    btn.addEventListener("click", () => {
        if (btn.dataset.section === "evaluacion") {
            generarQuiz();
        } else {
            clearInterval(quizInterval); // Stop timer if leaving section
        }
    });
});

function submitQuiz() {
    clearInterval(quizInterval);
    let correct = 0;
    const inputs = document.querySelectorAll("#quiz input");

    inputs.forEach(i => {
        const card = i.parentElement;
        // Remove old feedback if any
        const oldMsg = card.querySelector(".feedback-msg");
        if (oldMsg) oldMsg.remove();

        if (i.value.trim() === i.dataset.correct) {
            correct++;
            i.classList.add("correct");
            i.classList.remove("incorrect");
        } else {
            i.classList.add("incorrect");
            i.classList.remove("correct");

            // Determine explanation
            const questionText = card.querySelector("p").textContent;
            let explanation = "";
            if (questionText.includes("²") || questionText.includes("³") || questionText.includes("⁴") || questionText.includes("⁵")) {
                explanation = "Potencia: Multiplica el número por sí mismo.";
            } else if (questionText.includes("√")) {
                explanation = "Raíz: Busca el número que multiplicado por sí mismo da el valor.";
            }

            // Add feedback message
            const msg = document.createElement("div");
            msg.className = "feedback-msg";
            msg.innerHTML = `Correcta: <b>${i.dataset.correct}</b>. <small>${explanation}</small>`;
            card.appendChild(msg);
        }
    });

    saveProgress("ultimo_puntaje_quiz", correct);

    document.getElementById("quiz-feedback").innerHTML =
        `<b>Resultados:</b> ${correct} / ${inputs.length} correctas.`;

    // Scroll to feedback
    document.getElementById("quiz-feedback").scrollIntoView({ behavior: "smooth" });
}

document.getElementById("submit-quiz").onclick = submitQuiz;

/* ============================
   --- Service Worker ---
============================ */
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js")
        .then(() => console.log("Service Worker registrado"))
        .catch(err => console.error("Error en SW:", err));
}
