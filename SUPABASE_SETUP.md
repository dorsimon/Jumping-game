# הוראות הגדרת Supabase

## שלב 1: יצירת פרויקט ב-Supabase

1. היכנס ל-[Supabase](https://supabase.com) והתחבר
2. לחץ על "New Project"
3. מלא את הפרטים:
   - **Name**: משחק הקפיצות (או כל שם אחר)
   - **Database Password**: בחר סיסמה חזקה (שמור אותה!)
   - **Region**: בחר את האזור הקרוב אליך
4. לחץ על "Create new project"
5. חכה כמה דקות עד שהפרויקט מוכן

## שלב 2: יצירת הטבלה

1. בפרויקט שלך, לחץ על "SQL Editor" בתפריט הצד
2. לחץ על "New query"
3. העתק והדבק את הקוד הבא:

```sql
-- יצירת טבלת לוח תוצאות
CREATE TABLE leaderboard (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  date TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- יצירת אינדקס למיון מהיר לפי ניקוד
CREATE INDEX idx_leaderboard_score ON leaderboard(score DESC);

-- הגדרת הרשאות - מאפשר קריאה וכתיבה לכל אחד (anon)
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON leaderboard
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert access" ON leaderboard
  FOR INSERT WITH CHECK (true);
```

4. לחץ על "Run" או Ctrl+Enter
5. ודא שהשאילתה הצליחה (אמור להופיע "Success")

## שלב 3: קבלת מפתחות API

1. בפרויקט שלך, לחץ על "Settings" (ההילינג) בתפריט הצד
2. לחץ על "API" בתפריט
3. מצא את:
   - **Project URL** - זה ה-`SUPABASE_URL`
   - **anon public** key - זה ה-`SUPABASE_ANON_KEY`
4. העתק את שני הערכים

## שלב 4: הגדרת משתני סביבה ב-Vercel

1. היכנס ל-[Vercel](https://vercel.com)
2. בחר את הפרויקט שלך
3. לחץ על "Settings"
4. לחץ על "Environment Variables"
5. הוסף שני משתנים:
   - **Name**: `SUPABASE_URL`
     **Value**: ה-URL שהעתקת מ-Supabase
   - **Name**: `SUPABASE_ANON_KEY`
     **Value**: ה-anon key שהעתקת מ-Supabase
6. ודא שהם מוגדרים ל-"Production", "Preview", ו-"Development"
7. לחץ על "Save"
8. **חשוב**: לאחר הוספת משתני הסביבה, צריך לעשות Redeploy לפרויקט

## שלב 5: בדיקה

1. לאחר ה-Redeploy, נסה לשמור תוצאה במשחק
2. בדוק ב-Supabase שהתוצאה נשמרה:
   - לחץ על "Table Editor" בתפריט
   - בחר את הטבלה `leaderboard`
   - אמור לראות את התוצאות שנשמרו

## פתרון בעיות

### התוצאות לא נשמרות
- ודא שהטבלה נוצרה בהצלחה
- ודא שה-RLS Policies מוגדרים נכון
- בדוק את ה-Console בדפדפן לשגיאות

### שגיאת CORS
- ודא שה-API routes מוגדרים נכון ב-vercel.json
- ודא שהמשתנים מוגדרים נכון ב-Vercel

### התוצאות לא מופיעות
- בדוק שהאינדקס נוצר (idx_leaderboard_score)
- ודא שהשאילתה ב-leaderboard.js נכונה

