# Portfolio: ปฐวี อินทรบุตร (Patawee I.)

เว็บ Portfolio 2 ภาษา (ไทย / อังกฤษ) ทำด้วย Vite + React + TypeScript + Tailwind CSS v4 + Recharts + Lucide
เป็น Static Site ล้วน ใช้ deploy ฟรีบน GitHub Pages ที่ `https://patawee-intarabud.github.io/portfolio/`

## โครงสร้างโฟลเดอร์

```
.
├── .github/workflows/deploy.yml   # Deploy อัตโนมัติทุกครั้งที่ push เข้า main
├── public/
│   ├── favicon.svg
│   └── assets/
│       ├── og-image.png            # การ์ดพรีวิวเวลาแชร์ลิงก์ ขนาด 1200×630
│       ├── profile.jpg             # รูปโปรไฟล์
│       ├── whalegrowup/*.jpg       # ภาพหน้าจอ WhaleGrowUp 5 หน้า (Snapshot 18 ธ.ค. 2026)
│       └── projects/<id>/...       # รูปปก / แกลเลอรีของแต่ละผลงาน
├── src/
│   ├── config.ts        # ★ ชื่อ อีเมล ลิงก์ GPA path ไฟล์ ภาพ WhaleGrowUp และสวิตช์วิดีโอ
│   ├── data/
│   │   ├── projects.ts  # ★ โครงผลงาน (หมวด สถานะ เครื่องมือ รูป)
│   │   ├── stocks.ts    # ★ ข้อมูลหุ้นตัวอย่าง 2 ตัว (Static Snapshot)
│   │   └── education.ts # รายวิชา
│   ├── i18n/
│   │   ├── th.json      # ★ ข้อความภาษาไทยทั้งเว็บ รวมเนื้อหาผลงาน
│   │   ├── en.json      # ★ ข้อความภาษาอังกฤษ (คีย์ต้องตรงกับ th.json)
│   │   └── index.tsx    # ระบบสลับภาษา + localStorage + <html lang> + <title>
│   ├── components/      # Navbar, Hero (+KPI), Projects, ProjectCard, ProjectModal,
│   │                    # CategoryChart, Research, Experience, Contact, ui
│   ├── lib/utils.ts     # asset() สำหรับ path ใต้ /portfolio/, ตัวตรวจ Placeholder
│   ├── index.css        # สี ฟอนต์ และสไตล์สำหรับสั่งพิมพ์
│   ├── App.tsx
│   └── main.tsx
├── index.html           # Open Graph meta tags
├── vite.config.ts       # base: '/portfolio/'
└── package.json
```

## ใช้งานในเครื่อง

```powershell
npm install
npm run dev        # เปิด http://localhost:5173/portfolio/ (โหมดนี้ช่องที่ยังเป็น Placeholder ขึ้นเป็นป้ายสีเหลือง)
npm run build      # สร้างเว็บจริงลง dist/ (Placeholder ถูกซ่อนอัตโนมัติ)
npm run preview    # ดูเว็บจริงที่ build แล้ว ที่ http://localhost:4173/portfolio/
```

> **กติกา Placeholder:** ค่าใดที่ขึ้นต้นด้วย `[` และจบด้วย `]` (เช่น `[ใส่ข้อมูลจริง]`) ระบบจะถือเป็นช่องที่ยังไม่ได้เติม
> ตอน `npm run dev` จะเห็นเป็นป้ายสีเหลือง ส่วนตอน build ขึ้นเว็บจริงจะถูกซ่อน

## แก้เว็บแล้วขึ้นจริง

รัน `git add .`, `git commit -m "..."` และ `git push` ระบบจะ deploy ให้อัตโนมัติภายใน 1–2 นาที

ถ้าเปลี่ยนชื่อ repo: แก้ `base` ใน `vite.config.ts` และ `og:url`, `og:image` ใน `index.html` (ส่วน `deploy.yml` ตามชื่อ repo เอง)

## เพิ่มผลงานใหม่

1. `src/data/projects.ts`: เพิ่ม object (กำหนด `id`, `category`, `status`, `tools`, `frameworks`)
2. `src/i18n/th.json` และ `en.json`: เพิ่มข้อความใต้ `projectItems.<id>` ให้ครบ 2 ภาษา
3. (ถ้ามีรูป) วางไฟล์ไว้ที่ `public/assets/projects/<id>/` แล้วใส่ `coverImage: 'assets/projects/<id>/cover.jpg'`
   และ `gallery: [...]` ใน projects.ts (path ไม่ต้องขึ้นต้นด้วย `/`)

## ความปลอดภัย (Public Repo)

ห้ามใส่ API Key, รหัสนักศึกษา, เบอร์โทร, ที่อยู่, ยอดเงินพอร์ตจริง หรือลิงก์ Google Drive ส่วนตัวในไฟล์ใดๆ
Repo นี้เป็นสาธารณะ ทุกไฟล์รวมถึงประวัติ commit ทุกคนอ่านได้
