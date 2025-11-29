const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const postCartRoute = require("./cart/postCart.js");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/cart", postCartRoute);

const PORT = 3000;

// Middleware JWT opcional
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  try {
    req.user = jwt.verify(token, 'secretkey');
    next();
  } catch {
    return res.status(403).json({ error: 'Token inválido' });
  }
}

// Ruta categorías
app.get('/cats/cat', (req, res) => {
  const filePath = path.join(__dirname, 'cats', 'cat.json');
  if (fs.existsSync(filePath))
    res.json(JSON.parse(fs.readFileSync(filePath, 'utf8')));
  else
    res.status(404).json({ error: 'Archivo no encontrado' });
});

// Ruta genérica para todos los JSON
app.get('/:folder/:file', (req, res) => {
  const filePath = path.join(__dirname, req.params.folder, `${req.params.file}.json`);
  if (fs.existsSync(filePath))
    res.json(JSON.parse(fs.readFileSync(filePath, 'utf8')));
  else
    res.status(404).json({ error: 'Archivo no encontrado' });
});

// Login
app.post('/outh', (req, res) => {
  const data = JSON.parse(fs.readFileSync('./outh/users.json', 'utf8'));
  const { username, password } = req.body;

  const user = data.find(u => u.username === username && u.password === password);

  if (!user)
    return res.status(401).json({ success: false, message: 'Credenciales inválidas' });

  const token = jwt.sign({ username }, "secretkey", { expiresIn: '1h' });

  res.json({ message: "Login exitoso", user: username, token });
});

// Home
app.get('/', (req, res) => {
  res.send('Servidor eMercado funcionando');
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
