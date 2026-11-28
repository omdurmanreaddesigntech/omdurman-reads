# دليل إضافة المحتوى — Content Authoring Guide

هذا الدليل لمتطوعي مبادرة **أمدرمان تقرأ**. كل المحتوى يُكتب كملفات Markdown عادية داخل المستودع، بلا لوحة تحكم وبلا قاعدة بيانات. بعد الحفظ، شغّل `npm test` ثم `npm run build`، وسيظهر المحتوى تلقائياً في الموقع.

This guide is for **Omdurman Reads** volunteers. All content lives as plain Markdown files in the repository - no CMS and no database. Save the file, run `npm test` and `npm run build`, and the site picks it up automatically.

---

## 1. ألبوم فعالية — Gallery Album

### أين أضع الملف؟

```
src/content/gallery/YYYY-MM-DD-slug.md
```

مثال: `src/content/gallery/2026-12-04-evening-reading.md`

### أين أضع الصور؟

```
public/images/gallery/<slug>/
```

مثال: `public/images/gallery/evening-reading/01.webp`

- استخدم WebP أو JPEG مضغوطة.
- الحجم الموصى به: **250 KB أو أقل لكل صورة**.
- أقصى عرض: **1200px**.
- استخدم مسارات تبدأ بـ `/images/gallery/...` ولا تضع الصور خارج هذا المجلد.

### بنية الملف

```md
---
id: evening-reading
title: "أمسية قراءة في مكتبة أمدرمان"
date: 2026-12-04
location: "مكتبة أمدرمان العامة"
officeId: media
cover: /images/gallery/evening-reading/cover.webp
---

فقرة تعريفية قصيرة عن الأمسية والأنشطة التي جرت فيها.

## الصور

- /images/gallery/evening-reading/01.webp | وصف الصورة الأولى
- /images/gallery/evening-reading/02.webp | وصف الصورة الثانية
```

- `officeId` اختياري، وإذا كتبته يجب أن يطابق `id` موجوداً في `src/data/offices.json`.
- الوصف بعد `|` اختياري. إذا لم يوجد، تظهر الصورة بلا تعليق.
- انسخ `_template.md` وابدأ منه بدل كتابة الملف من الصفر.

---

## 2. جولة الجمعة — Friday Reading Challenge Round

### أين أضع الملف؟

```
src/content/challenges/rounds/YYYY-MM-DD-week-NN.md
```

مثال: `src/content/challenges/rounds/2026-12-04-week-01.md`

### بنية الملف

```md
---
id: 2026-12-04-week-01
seasonId: season-1
roundNumber: 1
fridayDate: 2026-12-04
bookTitle: "عنوان كتاب الأسبوع"
bookAuthor: "اسم المؤلف"
totalPages: 200
status: upcoming
---

فقرة قصيرة عن كتاب الأسبوع وتذكير بموعد التسجيل يوم الجمعة.

## الترتيب

| الاسم | الصفحة | الحالة | النقاط | السلسلة | الأوسمة |
| --- | --- | --- | --- | --- | --- |
| اسم المشارك | 200 | finished | 100 | 2 | أتمّ الكتاب |
| اسم مشارك آخر | 45 | reading | 23 | 1 | - |
```

- الحالة تقبل `finished` أو `reading`، وكذلك المرادفات العربية `أنهى الكتاب` و`قيد القراءة`.
- اكتب `-` في خانة الأوسمة عندما لا توجد أوسمة.
- للفصل بين أوسمة متعددة استخدم الفاصلة `,` أو الفاصلة العربية `،`.
- جدول الترتيب هو المكان الوحيد الذي تُنشر فيه أسماء المشاركين بعد التحقق منهم.

---

## 3. قواعد مهمة — Important Rules

- **الملفات التي تبدأ بـ `_` يتم تجاهلها تلقائياً.** مثل `_template.md`؛ لذلك يمكنك الاحتفاظ بالقوالب بجانب المحتوى الحقيقي دون أن تظهر في الموقع.
  Files whose names start with `_` (such as `_template.md`) are ignored automatically and never appear on the live site.
- **`npm test` يتحقق من كل ملفات المحتوى قبل النشر.** إذا كان هناك حقل ناقص أو رقم غير صالح أو `officeId` غير معروف، سيفشل الاختبار ويذكر اسم الملف والحقل.
  `npm test` validates every content file before deploy and names the offending file and field when something is wrong.
- **لا تخترع حقائق.** لا تضف صوراً أو أسماء مشاركين أو كتباً أو أرقاماً غير مؤكدة. اترك المحتوى فارغاً حتى تصل المعلومة الرسمية.
  Never invent facts, photos, participant names, books, or statistics. Leave the section honestly empty until official data arrives.
- **النصوص فقط.** المحتوى يُعرض كنصوص React آمنة، وليس HTML خاماً. لا تكتب وسوم HTML داخل Markdown.
  Content renders as safe React text nodes, never raw HTML. Do not write HTML tags inside Markdown.

---

## 4. خطوات سريعة — Quick Steps

1. انسخ القالب المناسب `_template.md` إلى ملف جديد بالاسم والتاريخ الصحيحين.
2. عدّل الحقول الأمامية (frontmatter) والنص العربي.
3. أضف الصور المضغوطة إن كان العمل ألبوماً.
4. شغّل `npm test` للتأكد من سلامة الملف.
5. شغّل `npm run build` ثم راجع الصفحة محلياً.
6. افتح Pull Request ليتم التحقق من المحتوى قبل النشر.
