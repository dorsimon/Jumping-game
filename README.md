# משחק הקפיצות - כיתה ד' 1 המלכים

משחק קפיצות תלת-ממדי בו השחקן צריך לקפוץ מעל מכשולים ולצבור נקודות.

## תכונות

- משחק תלת-ממדי עם Three.js
- 3 מסלולים לתזוזה
- מגוון מכשולים
- לוח תוצאות מסונכרן
- תמיכה מלאה במובייל
- תמיכה בעברית (RTL)

## התקנה והפעלה

### דרישות מקדימות

- Node.js 18+ (לפיתוח מקומי)
- חשבון Vercel
- חשבון Supabase (למאגר השיאים)

### הגדרת Supabase

1. צור פרויקט חדש ב-[Supabase](https://supabase.com)
2. צור טבלה חדשה בשם `leaderboard`:

```sql
CREATE TABLE leaderboard (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  date TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- יצירת אינדקס למיון מהיר
CREATE INDEX idx_leaderboard_score ON leaderboard(score DESC);
```

3. קבל את ה-API URL וה-API Key מהפרויקט שלך
4. צור קובץ `.env.local` בשורש הפרויקט (לפיתוח מקומי):

```
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

**הערה**: בפיתוח מקומי, Vercel יקרא את המשתנים מ-`.env.local` אוטומטית.

### הפעלה מקומית

```bash
# התקנת תלויות (אם יש)
npm install

# הפעלת שרת מקומי
npx vercel dev
```

### פרסום ב-Vercel

1. העלה את הקוד ל-GitHub
2. התחבר ל-[Vercel](https://vercel.com)
3. ייבא את הפרויקט מה-GitHub
4. הוסף את משתני הסביבה (Environment Variables):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
5. לחץ על Deploy

## מבנה הפרויקט

```
.
├── api/              # Vercel Serverless Functions
│   ├── leaderboard.js
│   └── leaderboard-save.js
├── index.html
├── game.js
├── style.css
├── vercel.json
└── README.md
```

## טכנולוגיות

- Three.js - גרפיקה תלת-ממדית
- Vercel - אירוח ושרתי API
- Supabase - מאגר נתונים

## רישיון

MIT

