# EVO Furniture — онлайн дэлгүүрийн эхний хувилбар

## Агуулга
- Нийтийн дэлгүүр: бараа, ангилал, үнэ, үлдэгдэл, сагс, захиалга.
- Админ: нэвтрэх, бараа нэмэх/засах/устгах, үлдэгдэл удирдах, захиалгын төлөв шинэчлэх.
- Supabase: өгөгдлийн сан, нэвтрэлт, захиалгын RPC.

## 1. Шаардлага
Node.js 20+ болон Supabase бүртгэл хэрэгтэй.

## 2. Локал дээр ажиллуулах
```bash
npm install
cp .env.example .env.local
```
`.env.local` файлд Supabase Project URL болон anon/publishable key-гээ оруулна.
```bash
npm run dev
```
Дараа нь http://localhost:3000 нээнэ. `/admin` нь админ хэсэг.

Supabase холбоогүй үед нүүр хуудас demo бараагаар харагдана. Demo захиалга бодитоор илгээгдэхгүй.

## 3. Supabase тохиргоо
1. Supabase дээр шинэ project үүсгэнэ.
2. SQL Editor хэсэгт `supabase/schema.sql` файлын агуулгыг бүхэлд нь ажиллуулна.
3. Project Settings → API хэсгээс Project URL болон anon/publishable key-г `.env.local`-д хуулна.
4. Authentication → Users хэсэгт өөрийн админ хэрэглэгчийг үүсгэнэ.
5. SQL Editor дээр доорх командыг ажиллуулж тухайн хэрэглэгчид админ эрх өгнө (USER_UUID-г Auth Users дээрх ID-аар солино):
```sql
insert into public.profiles (id, role)
values ('USER_UUID', 'admin')
on conflict (id) do update set role = 'admin';
```
6. Админ нэвтрэхдээ үүсгэсэн имэйл, нууц үгээ ашиглана.

## 4. Бараа нэмэх
`/admin` → нэвтрэх → Бараа → нэр, ангилал, үнэ, үлдэгдэл, зургийн HTTPS URL, тайлбар → Хадгалах.

## 5. Нийтэд байршуулах
Vercel дээр GitHub repository импортлоод `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variables нэмнэ. Deploy хийнэ. Дараа нь өөрийн домэйныг Vercel project-ийн Domains хэсэгт холбоно.

## 6. Нийтлэхийн өмнөх зайлшгүй тохиргоо
- `app/page.tsx` доторх `+97600000000` дугаарыг дэлгүүрийн бодит дугаараар солино.
- Бодит барааны зураг, нэр, үнэ, тайлбарыг оруулна.
- Хүргэлтийн нөхцөл, буцаалтын журам, нууцлалын мэдээлэл нэмнэ.
- Supabase Auth дээр админ хэрэглэгчийг зөв үүсгэж, RLS policy-г шалгана.
- Production дээр туршилтын захиалга хийж, үлдэгдэл буурч байгааг шалгана.

## Тэмдэглэл
Энэ бол ажиллуулах боломжтой starter MVP. Одоогоор онлайн карт/QPay төлбөр, хүргэлтийн API, зураг upload UI, захиалгын имэйл/SMS мэдэгдэл холбогдоогүй. Эдгээрийг дараагийн хувилбарт тусад нь нэмнэ.
