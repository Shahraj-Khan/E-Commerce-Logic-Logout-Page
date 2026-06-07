
// ==========================================
// CONFIGURATION
// ==========================================
const foodEmojis = ['🥕','🫑','🧅','🌽','🍅','🥦','🫚','🧄','🥬','🫛','🍆','🥒'];

// ==========================================
// BACKGROUND ICONS
// ==========================================
const bgIconsEl = document.getElementById('bgIcons');
for (let i = 0; i < 18; i++) {
  const el = document.createElement('div');
  el.className = 'bg-icon';
  el.textContent = foodEmojis[i % foodEmojis.length];
  el.style.left = Math.random() * 100 + 'vw';
  el.style.top = Math.random() * 100 + 'vh';
  el.style.animationDuration = (4 + Math.random() * 5) + 's';
  el.style.animationDelay = (-Math.random() * 6) + 's';
  el.style.fontSize = (18 + Math.random() * 18) + 'px';
  bgIconsEl.appendChild(el);
}

// Panel icons
const panelIconsEl = document.getElementById('panelIcons');
const panelPositions = [
  [10,8],[55,5],[80,15],[5,40],[70,45],[15,75],[60,78],[85,60],[40,90],[25,55]
];
panelPositions.forEach(([l, t], i) => {
  const el = document.createElement('div');
  el.className = 'panel-icon';
  el.textContent = foodEmojis[(i+3) % foodEmojis.length];
  el.style.left = l + '%';
  el.style.top = t + '%';
  el.style.animationDuration = (3 + Math.random() * 4) + 's';
  el.style.animationDelay = (-Math.random() * 4) + 's';
  panelIconsEl.appendChild(el);
});

// ==========================================
// CHARACTER REFERENCES
// ==========================================
const chars = {
  pepper:  document.querySelector('.char-pepper'),
  pumpkin: document.querySelector('.char-pumpkin'),
  bottle:  document.querySelector('.char-bottle'),
  carrot:  document.querySelector('.char-carrot'),
};

function getSvg(char)        { return char.querySelector('.char-svg'); }
function getOpenEyes(char)   { return char.querySelectorAll('.eyes-open-group'); }
function getClosedEyes(char) { return char.querySelectorAll('.eyes-closed-group'); }
function getShadow(char)     { return char.querySelector('.char-shadow'); }

let currentState = 'idle'; // idle | curious | password
let blinkInterval = null;
let typingTimeout = null;

// ==========================================
// PUPIL TRACKING
// ==========================================
function movePupils(targetX, targetY) {
  Object.values(chars).forEach(char => {
    const pupils = char.querySelectorAll('.pupil-l, .pupil-r');
    pupils.forEach(pupil => {
      const rect = pupil.closest('svg').getBoundingClientRect();
      const cx = parseFloat(pupil.getAttribute('cx'));
      const cy = parseFloat(pupil.getAttribute('cy'));
      // Center of eye in viewport
      const svgW = rect.width, svgH = rect.height;
      const vb = pupil.closest('svg').viewBox.baseVal;
      const scaleX = svgW / vb.width;
      const scaleY = svgH / vb.height;
      const eyeVX = rect.left + cx * scaleX;
      const eyeVY = rect.top  + cy * scaleY;
      const dx = targetX - eyeVX;
      const dy = targetY - eyeVY;
      const dist = Math.hypot(dx, dy);
      const maxShift = 1.5;
      const ox = dist > 0 ? (dx / dist) * Math.min(maxShift, dist * 0.03) : 0;
      const oy = dist > 0 ? (dy / dist) * Math.min(maxShift, dist * 0.03) : 0;
      const base = parseFloat(pupil.getAttribute('cx'));
      // Store original if needed
      if (!pupil._origCx) { pupil._origCx = cx; pupil._origCy = cy; }
      pupil.setAttribute('cx', pupil._origCx + ox);
      pupil.setAttribute('cy', pupil._origCy + oy);
    });
  });
}

document.addEventListener('mousemove', e => {
  if (currentState === 'curious') movePupils(e.clientX, e.clientY);
});

// ==========================================
// BLINK
// ==========================================
function startBlink() {
  stopBlink();
  function doBlink() {
    if (currentState === 'password') return;
    Object.values(chars).forEach(char => {
      if (char._eyesClosed) return; // skip if already closed for password
    });
    blink();
    blinkInterval = setTimeout(doBlink, 2000 + Math.random() * 3000);
  }
  blinkInterval = setTimeout(doBlink, 1500 + Math.random() * 2000);
}

function stopBlink() {
  clearTimeout(blinkInterval);
}

function blink() {
  if (currentState === 'password') return;
  Object.values(chars).forEach(char => {
    const open = char.querySelectorAll('.eyes-open-group');
    const closed = char.querySelectorAll('.eyes-closed-group');
    open.forEach(e => e.style.display = 'none');
    closed.forEach(e => { e.style.display = ''; e.querySelector && e.querySelectorAll && null; });
    // Only show the blink version (not hand-covering version)
    const closedGroups = char.querySelectorAll('.eyes-closed-group');
    closedGroups.forEach(g => {
      // Show the SVG paths, hide the "hands" if present
      Array.from(g.children).forEach(child => {
        if (child.tagName === 'path' && child.getAttribute('stroke') === '#F9C52A') {
          child.style.display = 'none';
        }
      });
    });
    setTimeout(() => {
      if (currentState !== 'password') {
        open.forEach(e => e.style.display = '');
        closed.forEach(e => e.style.display = 'none');
      }
    }, 150);
  });
}

// ==========================================
// SET CURIOUS
// ==========================================
function setCurious() {
  if (currentState === 'password') return;
  currentState = 'curious';

  // Lean each char
  const svgPepper  = getSvg(chars.pepper);
  const svgPumpkin = getSvg(chars.pumpkin);
  const svgBottle  = getSvg(chars.bottle);
  const svgCarrot  = getSvg(chars.carrot);

  svgPepper.style.transform  = 'rotate(-12deg) translateY(-6px)';
  svgPumpkin.style.transform = 'rotate(10deg) translateY(-4px)';
  svgBottle.style.transform  = 'rotate(6deg) translateY(-8px)';
  svgCarrot.style.transform  = 'rotate(-8deg) translateY(-3px)';

  // Show open eyes
  Object.values(chars).forEach(char => {
    char.querySelectorAll('.eyes-open-group').forEach(e => e.style.display = '');
    char.querySelectorAll('.eyes-closed-group').forEach(e => e.style.display = 'none');
  });

  startBlink();
}

// ==========================================
// SET IDLE
// ==========================================
function setIdle() {
  currentState = 'idle';
  stopBlink();

  Object.values(chars).forEach(char => {
    const svg = getSvg(char);
    svg.style.transform = '';
    svg.style.transition = 'transform 0.5s cubic-bezier(0.34,1.2,0.64,1)';
    // Restore pupils
    char.querySelectorAll('.pupil-l, .pupil-r').forEach(p => {
      if (p._origCx) { p.setAttribute('cx', p._origCx); p.setAttribute('cy', p._origCy); }
    });
    // Open eyes
    char.querySelectorAll('.eyes-open-group').forEach(e => e.style.display = '');
    char.querySelectorAll('.eyes-closed-group').forEach(e => e.style.display = 'none');
  });

  startBlink();
}

// ==========================================
// SET PASSWORD (hide eyes)
// ==========================================
function setPasswordMode() {
  if (currentState === 'password') return;
  currentState = 'password';
  stopBlink();

  // Pepper: close eyes + lean away
  const svgPepper = getSvg(chars.pepper);
  svgPepper.style.transform = 'rotate(20deg) translateX(10px)';
  svgPepper.style.transition = 'transform 0.4s cubic-bezier(0.34,1.2,0.64,1)';

  // Pumpkin: close eyes shyly
  const svgPumpkin = getSvg(chars.pumpkin);
  svgPumpkin.style.transform = 'rotate(-15deg) translateX(-8px)';

  // Bottle: hands over eyes (full cover)
  const svgBottle = getSvg(chars.bottle);
  svgBottle.style.transform = 'rotate(0deg)';

  // Carrot: look down-away
  const svgCarrot = getSvg(chars.carrot);
  svgCarrot.style.transform = 'rotate(15deg) translateY(4px)';

  // For all: show closed eyes group
  Object.values(chars).forEach(char => {
    char.querySelectorAll('.eyes-open-group').forEach(e => {
      e.style.transition = 'opacity 0.3s';
      e.style.display = 'none';
    });
    char.querySelectorAll('.eyes-closed-group').forEach(e => {
      e.style.display = '';
      // show hands for bottle
      if (char === chars.bottle) {
        Array.from(e.children).forEach(child => child.style.display = '');
      }
    });
  });
}

// ==========================================
// TYPING REACTION
// ==========================================
function onTyping() {
  // Small happy bounce on chars
  Object.values(chars).forEach((char, i) => {
    const svg = getSvg(char);
    clearTimeout(svg._bounceTimer);
    svg._bounceTimer = setTimeout(() => {
      const origTransform = svg.style.transform;
      const y = -6 - Math.random() * 4;
      svg.style.transition = 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1)';
      svg.style.transform = (origTransform || '') + ` translateY(${y}px)`;
      setTimeout(() => {
        svg.style.transition = 'transform 0.3s cubic-bezier(0.34,1.2,0.64,1)';
        svg.style.transform = origTransform || '';
      }, 200);
    }, i * 60);
  });
}

// ==========================================
// INPUT EVENTS
// ==========================================
const nameInput     = document.getElementById('inputName');
const emailInput    = document.getElementById('inputEmail');
const passInput     = document.getElementById('inputPassword');
const loginEmailIn  = document.getElementById('loginEmail');
const loginPassIn   = document.getElementById('loginPassword');

[nameInput, emailInput, loginEmailIn].forEach(input => {
  input.addEventListener('focus', setCurious);
  input.addEventListener('blur', () => { if (currentState === 'curious') setIdle(); });
  input.addEventListener('input', () => {
    if (input.value.length > 0) onTyping();
    // Ripple
    input.classList.remove('typing');
    void input.offsetWidth;
    input.classList.add('typing');
    setTimeout(() => input.classList.remove('typing'), 400);
  });
});

[passInput, loginPassIn].forEach(input => {
  input.addEventListener('focus', setPasswordMode);
  input.addEventListener('blur', () => {
    if (currentState === 'password') setIdle();
  });
});

// ==========================================
// JUMP ON HOVER
// ==========================================
Object.entries(chars).forEach(([key, char]) => {
  let jumpCooldown = false;
  char.addEventListener('mouseenter', () => {
    if (jumpCooldown || currentState === 'password') return;
    jumpCooldown = true;
    const svg = getSvg(char);
    const shadow = getShadow(char);
    // Remove idle, add jump
    svg.classList.remove('char-idle');
    svg.classList.add('jumping');
    // Shadow scale
    if (shadow) {
      shadow.style.transition = 'transform 0.3s, opacity 0.3s';
      shadow.style.transform = 'scaleX(1.5)';
      shadow.style.opacity = '0.06';
    }
    setTimeout(() => {
      svg.classList.remove('jumping');
      svg.classList.add('char-idle');
      if (shadow) {
        shadow.style.transform = 'scaleX(1)';
        shadow.style.opacity = '';
      }
      setTimeout(() => { jumpCooldown = false; }, 400);
    }, 700);
  });
});

// ==========================================
// EYE TOGGLE
// ==========================================
function togglePassword() {
  const input = document.getElementById('inputPassword');
  const icon  = document.getElementById('eyeIcon');
  if (input.type === 'password') {
    input.type = 'text';
    icon.textContent = '🙈';
  } else {
    input.type = 'password';
    icon.textContent = '👁';
  }
  // Bounce the eye button
  const btn = document.getElementById('eyeBtn');
  btn.style.transform = 'translateY(-50%) scale(1.4)';
  setTimeout(() => btn.style.transform = 'translateY(-50%) scale(1)', 200);
}

function togglePasswordLogin() {
  const input = document.getElementById('loginPassword');
  const icon  = document.getElementById('eyeIconLogin');
  if (input.type === 'password') { input.type = 'text'; icon.textContent = '🙈'; }
  else { input.type = 'password'; icon.textContent = '👁'; }
}

// ==========================================
// TAB SWITCH
// ==========================================
function switchTab(tab) {
  const signup  = document.getElementById('formSignup');
  const login   = document.getElementById('formLogin');
  const tabS    = document.getElementById('tabSignup');
  const tabL    = document.getElementById('tabLogin');
  const btn     = document.getElementById('mainBtn');
  const hint    = document.getElementById('switchHint');
  const swLink  = document.getElementById('switchLink');

  if (tab === 'signup') {
    signup.style.display = '';
    login.style.display = 'none';
    tabS.classList.add('active');
    tabL.classList.remove('active');
    btn.textContent = 'Sign Up';
    hint.innerHTML = 'Already have an account? <a href="#" onclick="switchTab(\'login\'); return false;">Login</a>';
  } else {
    signup.style.display = 'none';
    login.style.display = '';
    tabL.classList.add('active');
    tabS.classList.remove('active');
    btn.textContent = 'Login';
    hint.innerHTML = 'Don\'t have an account? <a href="#" onclick="switchTab(\'signup\'); return false;">Sign Up</a>';
  }
  setIdle();
}

// ==========================================
// INIT
// ==========================================
startBlink();

// Entrance: stagger chars
Object.values(chars).forEach((char, i) => {
  const svg = getSvg(char);
  svg.style.opacity = '0';
  svg.style.transform = 'translateY(40px) scale(0.7)';
  svg.style.transition = `opacity 0.6s ${0.4 + i*0.12}s, transform 0.7s cubic-bezier(0.34,1.56,0.64,1) ${0.4 + i*0.12}s`;
  requestAnimationFrame(() => {
    setTimeout(() => {
      svg.style.opacity = '1';
      svg.style.transform = '';
    }, 100);
  });
});

// Subtle continuous gentle sway for chars in idle (override idle animation timing once)
setTimeout(() => {
  Object.values(chars).forEach((char, i) => {
    const svg = getSvg(char);
    svg.style.transition = '';
  });
}, 2000);