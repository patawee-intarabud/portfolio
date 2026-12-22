import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// ชื่อ subpath ต้องตรงกับชื่อ Repo บน GitHub
// เปลี่ยนชื่อ Repo ภายหลัง: แก้ค่าเริ่มต้นตรงนี้ หรือกำหนด env BASE_PATH ตอน build (เช่น BASE_PATH=/my-site/)
const base = process.env.BASE_PATH ?? '/portfolio/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
});
