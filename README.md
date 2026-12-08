# Project Base Frontend

قالب Vue 3 وTypeScript وPinia. الميزتان الحاليتان هما المصادقة وإدارة المستخدمين.

```sh
npm ci
npm run dev
```

يضبط `VITE_API_URL` عنوان خادم المصادقة. عند غيابه تُرسل الطلبات إلى أصل التطبيق نفسه. تستخدم إدارة المستخدمين بيانات تجريبية في الذاكرة.

| الأمر | الوظيفة |
| --- | --- |
| `npm test` | اختبارات الوحدات وتدفق التطبيق |
| `npm run lint` | قواعد الكود |
| `npm run type-check` | فحص TypeScript وVue |
| `npm run check:architecture` | حدود الاعتماد والدوائر |
| `npm run build` | بناء نسخة الإنتاج |

[معمارية المشروع](ARCHITECTURE.md) · [قرار المعمارية وخريطة النقل](docs/feature-architecture.md)
