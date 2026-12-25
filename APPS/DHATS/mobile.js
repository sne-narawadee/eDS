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
