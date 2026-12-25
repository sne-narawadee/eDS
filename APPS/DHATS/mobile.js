// ส่วนเสริมสำหรับมือถือ (ต้องโหลดก่อนสคริปต์หลักของแอป)
// 1) สแกน QR บน iOS และเบราว์เซอร์ที่ไม่มี BarcodeDetector
if (!('BarcodeDetector' in window)) window.BarcodeDetector = class {
  async detect(v) {
    if (!v.isConnected) { v.srcObject && v.srcObject.getTracks().forEach(t => t.stop()); v.srcObject = null; return []; }
    if (!v.videoWidth) return [];
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    const x = c.getContext('2d'); x.drawImage(v, 0, 0);
    const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    return r && r.data ? [{ rawValue: r.data }] : [];
  }
};
// 2) เว้นขอบจอ (รอยบากและแถบล่าง)
addEventListener('DOMContentLoaded', () => {
  const m = document.querySelector('meta[name=viewport]'); m.content += ',viewport-fit=cover';
  const s = document.createElement('style');
  s.textContent = 'main{padding-top:calc(20px + env(safe-area-inset-top));padding-bottom:calc(20px + env(safe-area-inset-bottom))}';
  document.head.append(s);
});
// 3) ติดตั้งเป็น PWA
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');

// 4) ปุ่มติดตั้งแอป
const KEY = 'dhats_installed';
const store = v => { try { v === undefined ? 0 : v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); return localStorage.getItem(KEY); } catch { return null; } };
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (standalone) store(true);
let installEvent = null, box = null;
const hide = () => { box && box.remove(); box = null; };

const ua = navigator.userAgent;
const isAndroid = /Android/.test(ua);
const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const inApp = /Line\/|FBAN|FBAV|FB_IAB|Instagram|MicroMessenger/.test(ua);
const isChrome = /Chrome\//.test(ua) && !inApp && !/SamsungBrowser|EdgA|OPR\/|; wv\)|MiuiBrowser|HuaweiBrowser|VivoBrowser|HeyTapBrowser|UCBrowser/.test(ua);
const isSafari = /Version\/[\d.]+.*Safari/.test(ua) && !inApp;

function button(text, cls, fn) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = () => fn(b);
  return b;
}
function note(text) {
  const p = document.createElement('div'); p.textContent = text; p.style.marginBottom = '8px';
  return p;
}
async function copyLink(b) {
  const url = location.href.split('#')[0];
  try { await navigator.clipboard.writeText(url); b.textContent = 'คัดลอกลิงก์แล้ว'; }
  catch { prompt('กดค้างเพื่อคัดลอกลิงก์นี้', url); }
}
// ข้อความสำหรับเบราว์เซอร์ที่ไม่ใช่ Chrome (Android) หรือ Safari (iOS)
function wrongBrowser(target) {
  box.className = 'c';
  box.append(note('การติดตั้งแอปต้องใช้ ' + target + ' กรุณาคัดลอกลิงก์หรือแชร์ไปเปิดใน ' + target),
    button('คัดลอกลิงก์', 'b', copyLink));
  if (navigator.share) box.append(button('แชร์ลิงก์', 'b2', () => navigator.share({ title: 'DHATS', url: location.href }).catch(() => {})));
}

addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; store(false); if (!box) show(); }); // ยังไม่ได้ติดตั้ง
addEventListener('appinstalled', () => { installEvent = null; store(true); hide(); });

async function show() {
  if (standalone || box || !document.body || !(isAndroid || isIOS || installEvent)) return;
  if (!installEvent && store()) return;
  const el = box = document.createElement('div');
  el.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:calc(100% - 40px);max-width:440px;margin:12px auto 0';
  if (isAndroid && !isChrome) wrongBrowser('Google Chrome');
  else if (isIOS && !isSafari) wrongBrowser('Safari');
  else el.append(button('ติดตั้งแอป', 'b2', async () => {
    if (installEvent) { const e = installEvent; installEvent = null; e.prompt(); await e.userChoice; return; }
    if (el.childElementCount > 1) return;
    el.append(note(isIOS ? 'กดปุ่มแชร์ของ Safari แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"' : 'เปิดเมนู ⋮ ของ Chrome แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มลงในหน้าจอหลัก"'),
      button('ติดตั้งแล้ว ไม่ต้องแสดงอีก', 'b3', () => { store(true); hide(); }));
  }));
  document.body.prepend(el);
}
addEventListener('DOMContentLoaded', async () => {
  if (navigator.getInstalledRelatedApps) {
    const apps = await navigator.getInstalledRelatedApps().catch(() => []);
    if (apps.length && !installEvent) return;   // ติดตั้งไว้แล้ว
  }
  show();
});
