const express = require('express');
const { google } = require('googleapis');
const app = express();
const cors = require('cors');
app.use(cors());
app.use(express.static('public'));

const SHEET_ID = 'PASTE_YOUR_SPREADSHEET_ID_HERE'; // 👈 החלף ב-ID של הגיליון שלך
const SHEET_NAME = 'user';

const auth = new google.auth.GoogleAuth({
  keyFile: 'credentials.json',
  scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
});

app.get('/users', async (req, res) => {
  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client });

    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${SHEET_NAME}!B2:C`,
    });

    const rows = result.data.values || [];
    const users = rows.map(row => ({
      username: row[0],
      password: row[1],
    }));

    res.json(users);
  } catch (err) {
    console.error('שגיאה בשליפת משתמשים:', err);
    res.status(500).send('שגיאה בשרת');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🔐 Login server running on port ${PORT}`));
