
const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const thirdCatTarget = document.querySelector('#third-cat-target');
const catMotion = document.querySelector('#cat-motion');
const thirdCatMotion = document.querySelector('#third-cat-motion');
const catPairPower = document.querySelector('#cat-pair-power');
const thirdCatPairPower = document.querySelector('#third-cat-pair-power');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const thirdCatStatus = document.querySelector('#third-cat-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');

// สถานะการ์ดทั้งสามใบ
const state = {
  catSeen: false,
  itemSeen: false,
  thirdCatSeen: false
};

let powered = false;
let pairPowered = false;

// พลังอาหาร: แมวสีส้ม + อาหาร
function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

// พลังแมวคู่: แมวสีส้ม + แมวสีขาว
function shouldPowerPair() {
  return state.catSeen && state.thirdCatSeen;
}

function render() {

  // คำนวณพลังทั้งสองแยกจากกัน
  const nextPowered = demoMode
    ? state.catSeen && state.itemSeen
    : shouldPowerCat();

  const nextPairPowered = shouldPowerPair();

  // อัปเดตสถานะการ์ด
  catStatus.textContent = state.catSeen
    ? 'พบแล้ว' : 'ยังไม่พบ';

  itemStatus.textContent = state.itemSeen
    ? 'พบแล้ว' : 'ยังไม่พบ';

  thirdCatStatus.textContent = state.thirdCatSeen
    ? 'พบแล้ว' : 'ยังไม่พบ';

  // ==========================================
  // ควบคุมวงพลังทั้งสองแบบแยกกัน
  // ==========================================

  // วงพลังอาหารของแมวสีส้ม
  powerRing.setAttribute('visible', nextPowered);

  // วงพลังแมวคู่ของแมวสีส้ม
  catPairPower.setAttribute('visible', nextPairPowered);

  // วงพลังแมวคู่ของแมวสีขาว
  thirdCatPairPower.setAttribute('visible', nextPairPowered);

  // ==========================================
  // เอฟเฟกต์อาหาร: แมวสีส้มลอยขึ้นลง
  // ==========================================

  if (nextPowered !== powered) {
    powered = nextPowered;

    if (catMotion) {
      if (powered) {
        catMotion.setAttribute('animation__float', {
          property: 'position',
          from: '0 0 0',
          to: '0 0.25 0',
          dur: 800,
          dir: 'alternate',
          loop: true,
          easing: 'easeInOutSine'
        });
      } else {
        catMotion.removeAttribute('animation__float');
        catMotion.setAttribute('position', '0 0 0');
      }
    }
  }

  // ==========================================
  // เอฟเฟกต์แมวคู่: แมวสีขาวกระโดด
  // ==========================================

  if (nextPairPowered !== pairPowered) {
    pairPowered = nextPairPowered;

    if (pairPowered) {
      thirdCatMotion.setAttribute('animation__jump', {
        property: 'position',
        from: '0 0 0',
        to: '0 0.3 0',
        dur: 380,
        dir: 'alternate',
        loop: true,
        easing: 'easeOutQuad'
      });

    } else {
      thirdCatMotion.removeAttribute('animation__jump');
      thirdCatMotion.setAttribute('position', '0 0 0');
    }
  }

  // เปลี่ยนสีข้อความเมื่อมีพลังอย่างน้อยหนึ่งประเภท
  message.classList.toggle('powered', powered || pairPowered);

  // ==========================================
  // แสดงข้อความตามสถานะ
  // ==========================================

  if (powered && pairPowered) {

    message.textContent =
      'พลังขั้นสุดยอด! อาหารและพลังแมวคู่ทำงานพร้อมกัน! ⚡';

  } else if (powered) {

    message.textContent =
      'แมวสีส้มได้รับพลังจากอาหาร! 🐟';

  } else if (pairPowered) {

    message.textContent =
      'พลังแมวคู่! ⚡ แมวสีขาวกระโดดรับพลัง!';

  } else if (state.catSeen) {

    message.textContent =
      'แมวสีส้มรออาหารหรือเพื่อน';

  } else if (state.thirdCatSeen && state.itemSeen) {

    message.textContent =
      'พบแมวสีขาวและอาหาร · รอแมวสีส้ม';

  } else if (state.thirdCatSeen) {

    message.textContent =
      'พบแมวสีขาวแล้ว! 🐱';

  } else if (state.itemSeen) {

    message.textContent =
      'พบอาหาร · ขยับการ์ดแมวสีส้มเข้ากล้อง';

  } else {

    message.textContent =
      'ส่องการ์ดแมว การ์ดอาหาร หรือการ์ดแมวใบที่ 3';

  }
}

// ==========================================
// ติดตามสถานะของการ์ดแต่ละใบ
// ==========================================

function watchTarget(target, key) {

  // เมื่อพบการ์ด
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });

  // เมื่อการ์ดหายไป
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

// เริ่มติดตามการ์ดทั้งสามใบ
watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(thirdCatTarget, 'thirdCatSeen');

// เมื่อระบบ AR พร้อมใช้งาน
scene.addEventListener('arReady', render);

// เมื่อเกิดข้อผิดพลาด
scene.addEventListener('arError', () => {
  message.textContent =
    'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});

// ตรวจสอบ HTTPS
if (!window.isSecureContext) {
  message.textContent =
    'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
