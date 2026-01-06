// API endpoint לשמירת תוצאה חדשה
module.exports = async (req, res) => {
  // בדיקת CORS
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, score, date } = req.body;

    // בדיקת תקינות הנתונים
    if (!name || typeof score !== 'number' || !date) {
      return res.status(400).json({ error: 'Invalid data' });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return res.status(500).json({ error: 'Supabase not configured' });
    }

    // שמירה ב-Supabase
    const response = await fetch(
      `${supabaseUrl}/rest/v1/leaderboard`,
      {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation',
        },
        body: JSON.stringify({
          name: name.trim(),
          score: score,
          date: date,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Supabase error: ${response.statusText} - ${errorData}`);
    }

    const data = await response.json();

    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Error saving score:', error);
    res.status(500).json({ error: 'Failed to save score' });
  }
};

