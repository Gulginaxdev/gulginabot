# Fon rasmlari (ixtiyoriy)

Pinterest'dan topgan rasmlaringizni shu papka ichiga quyidagi tuzilishda joylang:

```
templates/
  <event_id>/
    <style_id>/
      rasm1.jpg
      rasm2.jpg
```

Masalan, tug'ilgan kun + gradient stili uchun:

```
templates/birthday/gradient/rasm1.jpg
```

`event_id` va `style_id` qiymatlari `src/utils/constants.js` faylidagi ro'yxatga mos kelishi kerak:

**event_id:** birthday, wedding, ramadan, qurbon, newyear, march8, graduation, newbaby, anniversary

**style_id:** gradient, minimal, floral, elegant, luxury, modern, romantic

Bir papkaga bir nechta rasm qo'ysangiz, bot har safar tasodifiy birini tanlaydi.

Agar biror event/style kombinatsiyasi uchun rasm bo'lmasa — bot muammosiz, faqat CSS dizayn bilan (fonsiz) kartochka yaratadi. Ya'ni rasm qo'yish shart emas, lekin qo'ysangiz kartochka yanada boyroq ko'rinadi.
