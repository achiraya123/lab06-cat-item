const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const thirdCatTarget = document.querySelector('#third-cat-target');
const thirdCatMotion = document.querySelector('#third-cat-motion');
const catPairPower = document.querySelector('#cat-pair-power');
const thirdCatPairPower = document.querySelector('#third-cat-pair-power');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const thirdCatStatus = document.querySelector('#third-cat-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
// เก็บสถานะการ์ดแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = { catSeen: false, itemSeen: false, thirdCatSeen: false };
let powered = false;
let pairPowered = false;

function shouldPowerCat() {
  // TODO: แก้บรรทัด return false ด้านล่าง ให้ตรวจ state.catSeen และ state.itemSeen ด้วย &&
  // ให้คืน true เฉพาะเมื่อทั้งสองค่าเป็น true พร้อมกัน ถ้าหายไปหนึ่งใบต้องคืน false
  return state.catSeen && state.itemSeen;
}

function render() {
  // หน้าเดโม (?demo) ใช้เงื่อนไขที่เตรียมไว้ URL ปกติเรียก shouldPowerCat() ที่นิสิตเติม
  const nextPairPowered = state.catSeen && state.thirdCatSeen;
  // วงพลังจากไอเท็มก็ต้องเห็นแมวทั้งสองตัวด้วย
  const nextPowered = nextPairPowered && (demoMode ? state.catSeen && state.itemSeen : shouldPowerCat());
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  thirdCatStatus.textContent = state.thirdCatSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);
  }

  // เมื่อเห็นแมวทั้งคู่ ให้เฉพาะแมวสีขาวกระโดด และหยุดเมื่อหายไปหนึ่งใบ
  if (nextPairPowered !== pairPowered) {
    pairPowered = nextPairPowered;
    catPairPower.setAttribute('visible', pairPowered);
    thirdCatPairPower.setAttribute('visible', pairPowered);
    if (pairPowered) {
      thirdCatMotion.setAttribute('animation__jump', {
        property: 'position', from: '0 0 0', to: '0 0.3 0',
        dur: 380, dir: 'alternate', loop: true, easing: 'easeOutQuad'
      });
    } else {
      thirdCatMotion.removeAttribute('animation__jump');
      thirdCatMotion.setAttribute('position', '0 0 0');
    }
  }

  message.classList.toggle('powered', powered || pairPowered);

  if (pairPowered) {
    message.textContent = 'พลังแมวคู่! ⚡ แมวสีขาวกระโดดรับพลัง!';
  } else if (powered) {
    message.textContent = 'ปลดล็อกพลังแมวขั้นสุดยอด! ⚡';
  } else if (state.thirdCatSeen) {
    message.textContent = 'พบการ์ดใบที่ 3 · แมวตัวใหม่มาแล้ว! 🐱';
  } else if (state.catSeen && state.itemSeen) {
    message.textContent = 'พบแมวสีส้มและไอเท็ม · ส่องแมวสีขาวด้วยเพื่อเปิดเอฟเฟกต์พลัง';
  } else if (state.catSeen) {
    message.textContent = 'แมวสีส้มรอเพื่อน · ส่องการ์ดแมวสีขาวเพื่อเปิดเอฟเฟกต์พลัง';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็ม · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว การ์ดไอเท็ม หรือการ์ดแมวใบที่ 3';
  }
}

// key ระบุว่าจะอัปเดต catSeen หรือ itemSeen ตามการ์ดที่ส่งเข้ามา
function watchTarget(target, key) {
  // พบการ์ดใบนี้ ให้ตั้งสถานะเป็น true แล้วตรวจเงื่อนไขทั้งคู่อีกครั้ง
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  // ติดตามการ์ดใบนี้ไม่ได้แล้ว ให้ตั้งสถานะเป็น false แล้วอัปเดตหน้าจอและพลังของแมว
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(thirdCatTarget, 'thirdCatSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
