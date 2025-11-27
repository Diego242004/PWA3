const express = require("express");
const path = require("path");
const app = express();

// --- Middleware ---
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// --- Favicon Fix ---
app.get("/favicon.ico", (req, res) => res.status(204).end());

// --- Datos remotos simulados ---
const preguntasRemotas = [
    { p: "¿Cuánto es 7²?", r: "49" },
    { p: "¿Cuánto es √121?", r: "11" },
    { p: "¿Cuánto es 3⁴?", r: "81" },
    { p: "¿Cuánto es √144?", r: "12" }
];

const practicasRemotas = [
    { q: "6² = ?", a: 36 },
    { q: "√225 = ?", a: 15 },
    { q: "2³ = ?", a: 8 },
    { q: "√169 = ?", a: 13 }
];

// --- API: Preguntas del servidor ---
app.get("/api/preguntas", (req, res) => {
    const seleccion = preguntasRemotas
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
    res.json(seleccion);
});

// --- API: Prácticas del servidor ---
app.get("/api/practica", (req, res) => {
    const item = practicasRemotas[Math.floor(Math.random() * practicasRemotas.length)];
    res.json(item);
});

// --- Vista Generada por el Servidor ---
app.get("/server-view", (req, res) => {
    const n = Math.floor(Math.random() * 10) + 2;
    const potencia = n * n;

    const htmlGenerado = `
        <html>
        <head>
            <title>Vista del Servidor</title>
        </head>
        <body>
            <h1>Vista generada desde el servidor</h1>
            <p>Ejemplo dinámico:</p>
            <p><strong>${n}² = ${potencia}</strong></p>
            <a href="/">Volver a la PWA</a>
        </body>
        </html>
    `;

    res.send(htmlGenerado);
});

// --- Página principal ---
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// --- Servidor ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log("Servidor PWA corriendo en http://localhost:" + PORT);
});
