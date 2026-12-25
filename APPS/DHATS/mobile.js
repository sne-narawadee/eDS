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
let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
addEventListener('DOMContentLoaded', () => {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; // ติดตั้งแล้ว
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'b2'; b.textContent = 'ติดตั้งแอป';
  b.style.cssText = 'display:block;width:calc(100% - 40px);max-width:440px;margin:12px auto 0';
  b.onclick = async () => {
    const ua = navigator.userAgent;
    if (installEvent) { installEvent.prompt(); const c = await installEvent.userChoice; installEvent = null; if (c.outcome === 'accepted') b.remove(); }
    else if (/Line\/|FBAN|FBAV|Instagram/.test(ua)) alert('กรุณาเปิดลิงก์นี้ใน Chrome (Android) หรือ Safari (iPhone) ก่อนติดตั้ง');
    else if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) alert('กดปุ่มแชร์ แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"');
    else alert('เปิดเมนูของเบราว์เซอร์ (⋮) แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มลงในหน้าจอหลัก" หากเคยติดตั้งแล้ว ให้ดูที่หน้าจอหรือรายการแอป');
  };
  document.body.prepend(b);
});
addEventListener('appinstalled', () => installEvent = null);
