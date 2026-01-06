# הוראות פרסום המשחק

## שלב 1: העלאת הקוד ל-GitHub

1. צור repository חדש ב-GitHub:
   - היכנס ל-[GitHub](https://github.com)
   - לחץ על "New repository"
   - בחר שם (למשל: `jumping-game`)
   - בחר Public או Private
   - **אל תסמן** "Initialize with README" (כי כבר יש לנו README)
   - לחץ על "Create repository"

2. העלה את הקוד:
   ```bash
   # אם עדיין לא התקנת git
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

   או השתמש ב-GitHub Desktop או בכל כלי אחר.

## שלב 2: הגדרת Supabase

עקוב אחרי ההוראות בקובץ `SUPABASE_SETUP.md`

## שלב 3: פרסום ב-Vercel

1. היכנס ל-[Vercel](https://vercel.com)
2. לחץ על "Add New..." → "Project"
3. בחר את ה-repository שיצרת ב-GitHub
4. לחץ על "Import"
5. הגדר את הפרויקט:
   - **Framework Preset**: Other
   - **Root Directory**: ./ (או השאר ריק)
   - **Build Command**: השאר ריק (אין build)
   - **Output Directory**: השאר ריק
6. לחץ על "Environment Variables" והוסף:
   - `SUPABASE_URL` - מה-Supabase
   - `SUPABASE_ANON_KEY` - מה-Supabase
7. לחץ על "Deploy"
8. חכה כמה דקות עד שהפרויקט מוכן

## שלב 4: בדיקה

1. לאחר שהפרויקט מוכן, Vercel ייתן לך URL (למשל: `your-project.vercel.app`)
2. פתח את ה-URL בדפדפן
3. נסה לשחק ולשמור תוצאה
4. ודא שהתוצאות נשמרות ומופיעות לכל המשתמשים

## עדכונים עתידיים

כשאתה רוצה לעדכן את המשחק:
1. ערוך את הקבצים המקומיים
2. בצע commit ו-push ל-GitHub:
   ```bash
   git add .
   git commit -m "Update description"
   git push
   ```
3. Vercel יעדכן אוטומטית את האתר

## הגדרת Domain מותאם אישית (אופציונלי)

1. ב-Vercel, לחץ על הפרויקט שלך
2. לחץ על "Settings" → "Domains"
3. הוסף את הדומיין שלך
4. עקוב אחרי ההוראות להגדרת DNS

