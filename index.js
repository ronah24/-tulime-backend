const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const DB_FILE = './database.json';
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ farmers: [], reports: [] }));
}

const getDB = () => JSON.parse(fs.readFileSync(DB_FILE));
const saveDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

app.get('/', (req, res) => {
  res.json({ message: 'Tulime API is running! 🌱' });
});

app.post('/farmers/register', (req, res) => {
  const { name, phone, district, crop, seed } = req.body;
  if (!name || !phone || !district || !crop || !seed) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const db = getDB();
  const existing = db.farmers.find(f => f.phone === phone);
  if (existing) return res.status(400).json({ error: 'Farmer already registered' });
  const farmer = { id: uuidv4(), name, phone, district, crop, seed, createdAt: new Date() };
  db.farmers.push(farmer);
  saveDB(db);
  res.json({ message: 'Farmer registered successfully!', farmer });
});

app.post('/farmers/login', (req, res) => {
  const { phone } = req.body;
  const db = getDB();
  const farmer = db.farmers.find(f => f.phone === phone);
  if (!farmer) return res.status(404).json({ error: 'Farmer not found' });
  res.json({ message: 'Login successful!', farmer });
});

app.get('/advisory/:farmerId', (req, res) => {
  const db = getDB();
  const farmer = db.farmers.find(f => f.id === req.params.farmerId);
  if (!farmer) return res.status(404).json({ error: 'Farmer not found' });
  const advisory = {
    risk: 'low',
    icon: '✅',
    title: 'Conditions favourable for planting',
    message: `ZMD forecasts good rainfall for ${farmer.district} over the next 14 days.`,
    action: 'Begin field preparation'
  };
  res.json({ farmer, advisory });
});

app.post('/reports', (req, res) => {
  const { farmerId, type, note } = req.body;
  const db = getDB();
  const report = { id: uuidv4(), farmerId, type, note, createdAt: new Date() };
  db.reports.push(report);
  saveDB(db);
  res.json({ message: 'Report submitted!', report });
});

app.get('/admin/reports', (req, res) => {
  const db = getDB();
  res.json({ reports: db.reports });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Tulime server running on port ${PORT}`);
});