/* =========================================================
   STACKD — App Logic
   Single-page app with screens, state, localStorage.
   ========================================================= */

const $ = (id) => document.getElementById(id);
const app = $('app');
const LS_KEY = 'stackd_v1';

// ---------- Haptics ----------
// Light vibration on every tap (where supported: Android Chrome, Opera, Samsung Internet).
// iOS Safari ignores navigator.vibrate but we gracefully no-op.
const hapticsOn = () => { try { return state?.settings?.haptics !== false; } catch (_) { return true; } };
const haptic = (ms = 8) => { try { if (hapticsOn() && navigator.vibrate) navigator.vibrate(ms); } catch (_) {} };
const hapticSuccess = () => { try { if (hapticsOn() && navigator.vibrate) navigator.vibrate([8, 40, 16]); } catch (_) {} };
const hapticError   = () => { try { if (hapticsOn() && navigator.vibrate) navigator.vibrate([24, 40, 24]); } catch (_) {} };

// Global tap handler — vibrate on any interactive element.
document.addEventListener('click', (e) => {
  const t = e.target.closest(
    '.btn, .nav-btn, .hd-btn, .list-item, .chip, .choice, .set-check, ' +
    '.photo-tile, .card-hero, .exercise-card, .friend-card, .suggestion-chip, ' +
    '.auth-social, .toggle, [data-haptic]'
  );
  if (t) haptic(8);
}, true);

// ---------- State ----------
const defaultState = {
  user: null,        // { name, age, gender, bodyType, goal, experience, days, equip, willingness, avatar }
  plan: null,        // selected plan template
  history: [],       // completed workouts: { date, dayIdx, exercises: [{id, sets:[{reps,weight,done}]}] }
  photos: [],        // { date, dataUrl }
  chat: [],          // { role:'ai'|'me', text }
  auth: {            // mock online login (no backend yet — any email + any 6-digit code works)
    email: null,
    loggedIn: false,
    provider: null,  // 'email' | 'google' | 'apple' | 'x'
  },
  settings: {
    appleHealth: false,
    calAI: false,
    notifications: true,
    dark: true,
    haptics: true,
  },
  groups: { friends: [], joined: true },
  formChecks: [],    // { date, exercise, ratings, notes, videoName }
  streak: 0,
  onboarded: false,
  subscription: {   // Pro subscription state
    active: false,
    plan: null,       // 'pro_monthly' | 'pro_annual'
    expiresAt: null,  // timestamp ms
  },
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(defaultState), ...parsed };
  } catch (e) { return structuredClone(defaultState); }
}
function saveState() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
function resetState() { localStorage.removeItem(LS_KEY); state = structuredClone(defaultState); route('splash'); }

// ---------- Router ----------
let currentScreen = null;
let modalOpen = null;

const SCREENS = {}; // populated below

function route(name, params = {}) {
  currentScreen = name;
  app.innerHTML = '';
  const render = SCREENS[name];
  if (!render) { console.warn('Unknown route:', name); return; }
  render(params);
}

// Inline SVG logo — avoids @import restrictions in <img>/background-image contexts.
// The Inter italic 900 font is loaded in index.html <head>, so it applies here.
function logoSVG(variant = 'hd') {
  const isSplash = variant === 'splash';
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', '0 0 540 160');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'Stackd.');
  el.setAttribute('class', isSplash ? 'logo-img splash' : 'hd-logo');
  el.innerHTML = `
    <text x="10" y="126"
      font-family="Inter, 'Helvetica Neue', Arial, system-ui, sans-serif"
      font-weight="900" font-style="italic" font-size="140" letter-spacing="-5" fill="#C8FF00">Stackd</text>
    <circle cx="502" cy="118" r="12" fill="#FFFFFF"/>
  `;
  return el;
}

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  app.appendChild(el);
  setTimeout(() => el.remove(), 2400);
}

/* ========================================================
   PRO PAYWALL — shown when user tries AI features without a subscription
   ======================================================== */
function isProActive() {
  const s = state.subscription;
  if (!s?.active) return false;
  if (s.expiresAt && Date.now() > s.expiresAt) {
    // Expired — clear
    state.subscription.active = false;
    saveState();
    return false;
  }
  return true;
}

function openProPaywall(onSuccess) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-backdrop paywall-backdrop';
  overlay.style.cssText = 'align-items:flex-end;padding:0;';

  let billingCycle = 'annual'; // default to annual (better value)

  function render() {
    overlay.innerHTML = '';
    const modal = document.createElement('div');
    modal.className = 'modal paywall-modal';
    modal.style.cssText = 'max-width:480px;border-radius:24px 24px 0 0;padding:0;overflow:hidden;border-bottom:none;';

    // Lime top bar
    const topBar = document.createElement('div');
    topBar.style.cssText = 'background:var(--lime);padding:20px 24px 16px;text-align:center;';
    topBar.innerHTML = `
      <div style="font-size:13px;font-weight:800;color:#000;letter-spacing:.08em;text-transform:uppercase;opacity:.7;">Unlock</div>
      <div style="font-size:28px;font-weight:900;color:#000;letter-spacing:-.03em;line-height:1.1;margin-top:4px;">Stackd Pro</div>
      <div style="font-size:13px;font-weight:600;color:rgba(0,0,0,.65);margin-top:6px;">AI coaching + smart nutrition tracking</div>
    `;
    modal.appendChild(topBar);

    const body = document.createElement('div');
    body.style.cssText = 'padding:24px;';

    // Billing toggle
    const toggleRow = document.createElement('div');
    toggleRow.style.cssText = 'display:flex;background:var(--surface-2);border-radius:12px;padding:4px;gap:4px;margin-bottom:20px;';
    const makePillBtn = (label, value, badge) => {
      const b = document.createElement('button');
      b.style.cssText = `flex:1;padding:10px 8px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;border:none;transition:background .15s,color .15s;` +
        (billingCycle === value
          ? 'background:var(--lime);color:#000;'
          : 'background:transparent;color:var(--sub);');
      b.innerHTML = label + (badge ? ` <span style="font-size:10px;background:rgba(200,255,0,.18);color:var(--lime);border-radius:999px;padding:1px 6px;margin-left:4px;font-weight:800;">${badge}</span>` : '');
      b.onclick = () => { billingCycle = value; render(); };
      return b;
    };
    toggleRow.appendChild(makePillBtn('Monthly', 'monthly', ''));
    toggleRow.appendChild(makePillBtn('Annual', 'annual', 'SAVE 33%'));
    body.appendChild(toggleRow);

    // Price display
    const priceBox = document.createElement('div');
    priceBox.style.cssText = 'text-align:center;margin-bottom:20px;';
    if (billingCycle === 'annual') {
      priceBox.innerHTML = `
        <div style="font-size:42px;font-weight:900;color:var(--text);letter-spacing:-.04em;">$39.99<span style="font-size:16px;font-weight:600;color:var(--sub);letter-spacing:0;">/yr</span></div>
        <div style="font-size:13px;color:var(--sub);margin-top:4px;">That's just <strong style="color:var(--lime);">$3.33/mo</strong> — billed once a year</div>
      `;
    } else {
      priceBox.innerHTML = `
        <div style="font-size:42px;font-weight:900;color:var(--text);letter-spacing:-.04em;">$4.99<span style="font-size:16px;font-weight:600;color:var(--sub);letter-spacing:0;">/mo</span></div>
        <div style="font-size:13px;color:var(--sub);margin-top:4px;">Billed monthly. Cancel anytime.</div>
      `;
    }
    body.appendChild(priceBox);

    // Feature list
    const features = [
      { icon: '🤖', title: 'AI Coach', desc: 'Real answers from Claude AI, personalized to you' },
      { icon: '📸', title: 'Cal AI Snap', desc: 'Photo scan any meal — instant macro breakdown' },
      { icon: '✍️', title: 'AI Quick-Add', desc: 'Type what you ate, AI estimates the macros' },
      { icon: '📊', title: 'Unlimited plans', desc: 'All workout plans, full progress tracking' },
      { icon: '💪', title: 'Form Check', desc: 'Upload videos, get rated reps & feedback' },
    ];
    const featList = document.createElement('div');
    featList.style.cssText = 'display:flex;flex-direction:column;gap:10px;margin-bottom:24px;';
    features.forEach(f => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:flex-start;gap:12px;';
      row.innerHTML = `
        <div style="width:36px;height:36px;border-radius:10px;background:var(--lime-dim);border:1px solid rgba(200,255,0,.2);display:grid;place-items:center;font-size:18px;flex-shrink:0;">${f.icon}</div>
        <div style="padding-top:2px;">
          <div style="font-weight:700;font-size:14px;color:var(--text);">${f.title}</div>
          <div style="font-size:12px;color:var(--sub);margin-top:2px;">${f.desc}</div>
        </div>
      `;
      featList.appendChild(row);
    });
    body.appendChild(featList);

    // CTA button
    const ctaBtn = document.createElement('button');
    ctaBtn.style.cssText = 'width:100%;padding:16px;background:var(--lime);color:#000;font-weight:900;font-size:16px;border-radius:14px;border:none;cursor:pointer;letter-spacing:-.01em;';
    ctaBtn.textContent = billingCycle === 'annual' ? 'Get Stackd Pro — $39.99/yr' : 'Get Stackd Pro — $4.99/mo';
    ctaBtn.onclick = () => {
      // Mock purchase — in production, wire to Stripe/RevenueCat
      const expMs = billingCycle === 'annual'
        ? Date.now() + 365 * 24 * 60 * 60 * 1000
        : Date.now() + 30 * 24 * 60 * 60 * 1000;
      state.subscription = { active: true, plan: 'pro_' + billingCycle, expiresAt: expMs };
      saveState();
      overlay.remove();
      hapticSuccess();
      toast('🎉 Welcome to Stackd Pro!');
      if (typeof onSuccess === 'function') onSuccess();
    };
    body.appendChild(ctaBtn);

    // Dismiss
    const dismissBtn = document.createElement('button');
    dismissBtn.style.cssText = 'width:100%;padding:12px;background:none;color:var(--dim);font-size:13px;border:none;cursor:pointer;margin-top:8px;';
    dismissBtn.textContent = 'Maybe later';
    dismissBtn.onclick = () => overlay.remove();
    body.appendChild(dismissBtn);

    modal.appendChild(body);
    overlay.appendChild(modal);
  }

  render();
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  app.appendChild(overlay);
}

function openModal(content) {
  closeModal();
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `<div class="modal-handle"></div>${content}`;
  backdrop.appendChild(modal);
  app.appendChild(backdrop);
  modalOpen = backdrop;
  return modal;
}
function closeModal() { if (modalOpen) { modalOpen.remove(); modalOpen = null; } }

// ---------- Helpers ----------
const h = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v;
    else if (k === 'style') el.setAttribute('style', v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return el;
};

const todayKey = () => new Date().toISOString().slice(0, 10);
const exerciseById = (id) => EXERCISES.find(e => e.id === id);

function currentWorkoutDay() {
  if (!state.plan) return null;
  const plan = PLAN_TEMPLATES[state.plan];
  if (!plan) return null;
  // Next day = last completed + 1, mod length
  const completed = state.history.length;
  const idx = completed % plan.days.length;
  return { plan, idx, day: plan.days[idx] };
}

function computeStreak() {
  // Count consecutive days with workouts ending today or yesterday
  const dates = new Set(state.history.map(h => h.date));
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 180; i++) {
    const k = d.toISOString().slice(0, 10);
    if (dates.has(k)) streak++;
    else if (i > 0) break;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/* ========================================================
   SCREEN: Splash / Auth (Whop-style)
   ======================================================== */
SCREENS.splash = () => {
  const s = h('div', { class: 'screen no-nav' },
    h('div', { class: 'auth-shell' },
      h('div', { class: 'auth-hero' },
        logoSVG('splash'),
        h('div', { class: 'title-xl mt-16' }, 'Build your best self.'),
        h('div', { class: 'sub mt-8', style: 'max-width:300px' },
          'Smart workout plans, AI coaching, form checks, and a crew that actually lifts.'),
      ),
      h('div', { class: 'auth-actions' },
        h('button', { class: 'btn btn-primary btn-block', onClick: () => route('auth-email') },
          icon('mail', { size: 18 }), 'Continue with email'),
        h('div', { class: 'auth-divider' }, h('span', {}, 'or')),
        h('button', { class: 'btn auth-social', onClick: () => mockSocialAuth('google') },
          brandIcon('google', { size: 20 }), h('span', {}, 'Continue with Google')),
        h('button', { class: 'btn auth-social', onClick: () => mockSocialAuth('apple') },
          brandIcon('apple',  { size: 20 }), h('span', {}, 'Continue with Apple')),
        h('button', { class: 'btn auth-social', onClick: () => mockSocialAuth('x') },
          brandIcon('x',      { size: 18 }), h('span', {}, 'Continue with X')),
        h('div', { class: 'dim text-center mt-16', style: 'font-size:11px;line-height:1.5' },
          'By continuing you agree to our Terms and Privacy Policy.'),
      ),
    )
  );
  app.appendChild(s);
};

function mockSocialAuth(provider) {
  // Fake a 400ms "OAuth" roundtrip.
  const modal = openModal(`
    <div class="text-center" style="padding:40px 0">
      <div class="auth-spinner"></div>
      <div class="title-md mt-20">Connecting with ${provider[0].toUpperCase() + provider.slice(1)}…</div>
    </div>
  `);
  setTimeout(() => {
    closeModal();
    state.auth = { email: `user@${provider}.com`, loggedIn: true, provider };
    hapticSuccess();
    afterLogin();
  }, 800);
}

function afterLogin() {
  saveState();
  if (state.onboarded) route('home');
  else route('quiz', { step: 0 });
}

SCREENS['auth-email'] = () => {
  const local = SCREENS['auth-email']._s = SCREENS['auth-email']._s || { email: state.auth.email || '', err: '' };
  const container = h('div', { class: 'screen no-nav' });

  container.appendChild(h('div', { class: 'hd' },
    h('div', { class: 'hd-btn', onClick: () => route('splash') }, icon('arrow-left')),
    h('div', {}),
    h('div', { class: 'hd-btn', style: 'visibility:hidden' }, '')
  ));

  const body = h('div', { class: 'auth-shell auth-body' },
    h('div', { class: 'auth-icon-wrap' }, h('div', { class: 'ic-box lg' }, icon('mail', { size: 28 }))),
    h('div', { class: 'title-xl mt-20 text-center' }, "What's your email?"),
    h('div', { class: 'sub text-center mt-8' }, "We'll send you a 6-digit code."),
    h('input', {
      class: 'field field-lg mt-24',
      type: 'email',
      inputmode: 'email',
      autocomplete: 'email',
      placeholder: 'you@example.com',
      value: local.email,
      onInput: (e) => {
        local.email = e.target.value.trim();
        local.err = '';
        const btn = container.querySelector('.btn-primary');
        if (btn) btn[isValidEmail(local.email) ? 'removeAttribute' : 'setAttribute']('disabled', '');
        const errEl = container.querySelector('.auth-err');
        if (errEl) errEl.textContent = '';
      },
      onKeydown: (e) => { if (e.key === 'Enter' && isValidEmail(local.email)) submit(); }
    }),
    h('div', { class: 'auth-err' }, local.err),
  );

  const submit = () => {
    if (!isValidEmail(local.email)) { local.err = 'Enter a valid email'; hapticError(); return route('auth-email'); }
    state.auth.email = local.email;
    saveState();
    route('auth-code');
  };

  container.appendChild(body);
  container.appendChild(h('div', { class: 'auth-footer' },
    h('button', {
      class: 'btn btn-primary btn-block',
      disabled: isValidEmail(local.email) ? null : '',
      onClick: submit,
    }, 'Send code'),
  ));

  app.appendChild(container);
  setTimeout(() => container.querySelector('input')?.focus(), 80);
};

function isValidEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || ''); }

SCREENS['auth-code'] = () => {
  const local = SCREENS['auth-code']._s = { digits: ['', '', '', '', '', ''], err: '', loading: false };
  const container = h('div', { class: 'screen no-nav' });

  container.appendChild(h('div', { class: 'hd' },
    h('div', { class: 'hd-btn', onClick: () => route('auth-email') }, icon('arrow-left')),
    h('div', {}),
    h('div', { class: 'hd-btn', style: 'visibility:hidden' }, '')
  ));

  const body = h('div', { class: 'auth-shell auth-body' },
    h('div', { class: 'auth-icon-wrap' }, h('div', { class: 'ic-box lg' }, icon('lock', { size: 28 }))),
    h('div', { class: 'title-xl mt-20 text-center' }, 'Check your email'),
    h('div', { class: 'sub text-center mt-8' },
      'We sent a 6-digit code to ', h('strong', { style: 'color:var(--text)' }, state.auth.email || 'you')),
  );

  // 6-digit input row
  const row = h('div', { class: 'code-row mt-24' });
  const inputs = [];
  for (let i = 0; i < 6; i++) {
    const inp = h('input', {
      class: 'code-cell', type: 'tel', inputmode: 'numeric', maxlength: '1',
      onInput: (e) => {
        const v = e.target.value.replace(/\D/g, '').slice(0, 1);
        e.target.value = v;
        local.digits[i] = v;
        if (v && inputs[i + 1]) inputs[i + 1].focus();
        const full = local.digits.join('');
        if (full.length === 6) verifyCode();
      },
      onKeydown: (e) => {
        if (e.key === 'Backspace' && !local.digits[i] && inputs[i - 1]) inputs[i - 1].focus();
      },
      onPaste: (e) => {
        const text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
        if (!text) return;
        e.preventDefault();
        for (let j = 0; j < 6; j++) {
          const ch = text[j] || '';
          local.digits[j] = ch;
          if (inputs[j]) inputs[j].value = ch;
        }
        (inputs[Math.min(text.length, 5)] || inputs[0]).focus();
        if (text.length === 6) verifyCode();
      },
    });
    inputs.push(inp);
    row.appendChild(inp);
  }
  body.appendChild(row);
  body.appendChild(h('div', { class: 'auth-err' }, local.err));
  body.appendChild(h('button', {
    class: 'btn btn-link mt-8',
    onClick: () => { toast('Code resent'); }
  }, "Didn't get it? Resend code"));

  const verifyCode = () => {
    if (local.loading) return;
    local.loading = true;
    const full = local.digits.join('');
    // Mock: any 6 digits works. Real: POST to /auth/verify.
    row.classList.add('verifying');
    setTimeout(() => {
      if (full.length !== 6) { local.loading = false; row.classList.remove('verifying'); return; }
      state.auth.loggedIn = true;
      state.auth.provider = 'email';
      hapticSuccess();
      afterLogin();
    }, 600);
  };

  container.appendChild(body);
  app.appendChild(container);
  setTimeout(() => inputs[0]?.focus(), 100);
};

/* ========================================================
   SCREEN: Onboarding Quiz
   ======================================================== */
const QUIZ_STEPS = [
  { key: 'name', type: 'text', q: "What should we call you?", sub: "Just a first name is fine.", placeholder: "Your name" },
  { key: 'age', type: 'choice', q: "How old are you?", options: [
    { v: '13-15', l: '13–15', i: 'user' },
    { v: '16-17', l: '16–17', i: 'user' },
    { v: '18-20', l: '18–20', i: 'user' },
    { v: '21+', l: '21+', i: 'user' },
  ]},
  { key: 'gender', type: 'choice', q: "What's your gender?", sub: "Used to tailor calorie and strength recs.", options: [
    { v: 'male', l: 'Male', i: 'user' },
    { v: 'female', l: 'Female', i: 'user' },
    { v: 'other', l: 'Prefer not to say', i: 'circle' },
  ]},
  { key: 'experience', type: 'choice', q: "How much lifting experience?", options: [
    { v: 'none', l: 'Total beginner', d: 'Never picked up a weight', i: 'leaf' },
    { v: 'some', l: 'Some experience', d: "I've lifted a few months", i: 'zap' },
    { v: 'lots', l: 'Been lifting a while', d: '1+ years in the gym', i: 'dumbbell' },
  ]},
  { key: 'goal', type: 'choice', q: "What's your main goal?", options: [
    { v: 'build', l: 'Build muscle', d: 'Get bigger / stronger', i: 'dumbbell' },
    { v: 'cut', l: 'Lose fat', d: 'Get lean and defined', i: 'flame' },
    { v: 'recomp', l: 'Build + lose fat', d: 'Body recomp', i: 'scale' },
    { v: 'strength', l: 'Get stronger', d: 'Focus on big lifts', i: 'zap' },
    { v: 'health', l: 'Just stay fit', d: 'General health', i: 'heart' },
  ]},
  { key: 'bodyType', type: 'choice', q: "How would you describe your build?", options: [
    { v: 'ecto', l: 'Skinny', d: 'Hard to gain weight', i: 'ruler' },
    { v: 'meso', l: 'Athletic', d: 'Gain muscle easily', i: 'user' },
    { v: 'endo', l: 'Stockier', d: 'Gain weight easily', i: 'box' },
    { v: 'unsure', l: 'Not sure', d: "I'll figure it out", i: 'help-circle' },
  ]},
  { key: 'height', type: 'measurement', q: "What's your height?", sub: "Used to calculate your BMI and tailor nutrition targets.",
    unitA: { label: 'ft / in', fields: [{ p: 'ft', placeholder: "5", max: 8 }, { p: 'in', placeholder: "9", max: 11 }] },
    unitB: { label: 'cm', fields: [{ p: 'cm', placeholder: "175", max: 280 }] },
  },
  { key: 'weight', type: 'measurement', q: "What's your current weight?", sub: "Helps us set your calorie and protein targets.",
    unitA: { label: 'lbs', fields: [{ p: 'lbs', placeholder: "150", max: 600 }] },
    unitB: { label: 'kg', fields: [{ p: 'kg', placeholder: "68", max: 300 }] },
  },
  { key: 'days', type: 'choice', q: "How many days/week can you train?", options: [
    { v: '3', l: '3 days', d: 'Best for beginners', i: 'calendar' },
    { v: '4', l: '4 days', d: 'Balanced split', i: 'calendar' },
    { v: '5', l: '5 days', d: 'Intermediate+', i: 'calendar' },
    { v: '6', l: '6 days', d: 'Dedicated', i: 'calendar' },
  ]},
  { key: 'equip', type: 'choice', q: "Where will you train?", sub: "We'll tailor the plan to whatever you've got.", options: [
    { v: 'gym', l: 'Full gym', d: 'Barbells, racks, machines, cables', i: 'dumbbell' },
    { v: 'home-dbs', l: 'Home with dumbbells', d: 'Some gear at home (DBs, bench)', i: 'house' },
    { v: 'bodyweight', l: 'Bodyweight only', d: "Zero equipment — pure bodyweight", i: 'user' },
  ]},
  { key: 'sport', type: 'search-choice', q: "Do you play a sport?", sub: "Search or pick one. Default is general lifting.",
    placeholder: "Search for a sport…", options: window.SPORTS, defaultVal: 'lifting' },
  { key: 'willingness', type: 'choice', q: "How much effort are you ready to put in?", sub: "Be honest — this sets expectations.", options: [
    { v: 'casual', l: 'Casual', d: 'Stay active, have fun', i: 'smile' },
    { v: 'serious', l: 'Serious', d: "I'll show up and work", i: 'target' },
    { v: 'all-in', l: 'All in', d: 'Nothing stops me', i: 'flame' },
  ]},
  { key: 'diet', type: 'choice', q: "Interested in tracking food?", sub: "We can connect Cal AI to do it automatically.", options: [
    { v: 'yes', l: 'Yes, track everything', d: 'Connect Cal AI', i: 'camera' },
    { v: 'basic', l: 'Just protein / calories', d: 'Keep it simple', i: 'utensils' },
    { v: 'no', l: 'Not right now', d: 'Just workouts', i: 'x' },
  ]},
];

SCREENS.quiz = ({ step = 0 }) => {
  const quizState = SCREENS.quiz._state = SCREENS.quiz._state || {};
  const q = QUIZ_STEPS[step];
  const total = QUIZ_STEPS.length;
  const pct = Math.round(((step + 1) / total) * 100);

  const next = () => {
    if (step + 1 < total) route('quiz', { step: step + 1 });
    else finishQuiz();
  };
  const back = () => {
    if (step === 0) route('splash');
    else route('quiz', { step: step - 1 });
  };

  const selected = quizState[q.key];
  let canContinue = selected !== undefined && selected !== '';

  const container = h('div', { class: 'screen no-nav' });

  // Header
  container.appendChild(h('div', { class: 'hd' },
    h('div', { class: 'hd-btn', onClick: back }, icon('arrow-left')),
    h('div', { class: 'sub' }, `${step + 1} of ${total}`),
    h('div', { class: 'hd-btn', style: 'visibility:hidden' }, '')
  ));

  // Progress
  container.appendChild(h('div', { style: 'padding: 0 18px 8px' },
    h('div', { class: 'progress-track' }, h('div', { class: 'progress-fill', style: `width:${pct}%` }))
  ));

  // Body
  const body = h('div', { class: 'quiz-body' });

  body.appendChild(h('div', { class: 'quiz-head' },
    h('div', { class: 'quiz-q' }, q.q),
    q.sub ? h('div', { class: 'quiz-sub' }, q.sub) : null,
  ));

  if (q.type === 'text') {
    const inp = h('input', {
      class: 'field field-lg',
      placeholder: q.placeholder,
      value: quizState[q.key] || '',
      onInput: (e) => {
        quizState[q.key] = e.target.value.trim();
        // Surgically update button state without destroying DOM (keeps focus)
        const btn = container.querySelector('.quiz-footer .btn-primary');
        if (btn) {
          if (quizState[q.key]) btn.removeAttribute('disabled');
          else btn.setAttribute('disabled', '');
        }
      },
      onKeydown: (e) => {
        if (e.key === 'Enter' && quizState[q.key]) next();
      }
    });
    body.appendChild(inp);
    setTimeout(() => inp.focus(), 100);
  }

  if (q.type === 'measurement') {
    // Dual-unit toggle (imperial ↔ metric)
    const measState = quizState[`${q.key}_unit`] || 'A';
    const unit = measState === 'A' ? q.unitA : q.unitB;

    // Unit toggle row
    const toggle = h('div', { class: 'row gap-8 mb-16' },
      h('div', {
        class: 'chip' + (measState === 'A' ? ' selected' : ''),
        onClick: () => { quizState[`${q.key}_unit`] = 'A'; rerender(); }
      }, q.unitA.label),
      h('div', {
        class: 'chip' + (measState === 'B' ? ' selected' : ''),
        onClick: () => { quizState[`${q.key}_unit`] = 'B'; rerender(); }
      }, q.unitB.label),
    );
    body.appendChild(toggle);

    const row = h('div', { class: 'row gap-8' });
    for (const field of unit.fields) {
      const storeKey = `${q.key}_${field.p}`;
      const inp = h('input', {
        class: 'field field-lg',
        type: 'number',
        inputmode: 'decimal',
        placeholder: field.placeholder,
        value: quizState[storeKey] || '',
        min: 0,
        max: field.max || 9999,
        style: 'flex:1',
        onInput: (e) => {
          quizState[storeKey] = e.target.value;
          // Build display value for storage
          const parts = unit.fields.map(f => quizState[`${q.key}_${f.p}`] || '');
          if (parts.some(p => p)) {
            quizState[q.key] = unit.fields.map(f => `${quizState[`${q.key}_${f.p}`] || '0'}${f.p}`).join(' ');
          }
          const btn = container.querySelector('.quiz-footer .btn-primary');
          if (btn) {
            if (quizState[q.key]) btn.removeAttribute('disabled');
            else btn.setAttribute('disabled', '');
          }
        },
      });
      const wrap = h('div', { class: 'col gap-4', style: 'flex:1' },
        h('div', { class: 'dim', style: 'font-size:12px;font-weight:600' }, field.p.toUpperCase()),
        inp,
      );
      row.appendChild(wrap);
    }
    body.appendChild(row);
    canContinue = !!quizState[q.key];
    setTimeout(() => row.querySelector('input')?.focus(), 100);
  }

  if (q.type === 'choice' || q.type === 'search-choice') {
    // Searchable variant adds a text filter above the choices
    let filter = '';
    const col = h('div', { class: 'col gap-8' });

    const renderOpts = () => {
      col.innerHTML = '';
      const opts = (q.options || []).filter(opt =>
        !filter || opt.l.toLowerCase().includes(filter) || (opt.d || '').toLowerCase().includes(filter)
      );
      for (const opt of opts) {
        const isSel = quizState[q.key] === opt.v;
        col.appendChild(h('div', {
          class: 'choice' + (isSel ? ' selected' : ''),
          onClick: () => { quizState[q.key] = opt.v; rerender(); setTimeout(next, 250); }
        },
          h('div', { class: 'ic-box' }, icon(opt.i || 'circle', { size: 22 })),
          h('div', { class: 'col gap-4 grow' },
            h('div', { class: 'label' }, opt.l),
            opt.d ? h('div', { class: 'desc' }, opt.d) : null,
          )
        ));
      }
      if (!opts.length) {
        // No match — offer to use what they typed as a custom sport
        col.appendChild(h('div', {
          class: 'choice',
          onClick: () => { quizState[q.key] = filter || 'other'; rerender(); setTimeout(next, 250); }
        },
          h('div', { class: 'ic-box' }, icon('plus', { size: 22 })),
          h('div', { class: 'col gap-4 grow' },
            h('div', { class: 'label' }, 'Use "' + (filter || 'other') + '"'),
            h('div', { class: 'desc' }, 'Custom sport'),
          )
        ));
      }
    };

    if (q.type === 'search-choice') {
      const searchInp = h('input', {
        class: 'field mb-12',
        placeholder: q.placeholder || 'Search…',
        onInput: (e) => { filter = e.target.value.trim().toLowerCase(); renderOpts(); },
      });
      body.appendChild(searchInp);
    }
    renderOpts();
    body.appendChild(col);
  }

  container.appendChild(body);

  // Footer
  container.appendChild(h('div', { class: 'quiz-footer' },
    h('button', { class: 'btn btn-ghost', onClick: back, style: 'flex:0 0 auto' }, 'Back'),
    h('button', {
      class: 'btn btn-primary grow',
      onClick: next,
      disabled: !canContinue ? '' : null,
    }, step + 1 === total ? 'Finish' : 'Continue')
  ));

  const rerender = () => route('quiz', { step });

  app.appendChild(container);
};

function finishQuiz() {
  const qs = SCREENS.quiz._state || {};
  state.user = {
    name: qs.name || 'Lifter',
    age: qs.age,
    gender: qs.gender,
    bodyType: qs.bodyType,
    goal: qs.goal,
    experience: qs.experience,
    days: parseInt(qs.days || '3', 10),
    equip: qs.equip,
    sport: qs.sport || 'lifting',
    height: qs.height || null,
    weight: qs.weight || null,
    willingness: qs.willingness,
    diet: qs.diet,
  };
  state.plan = recommendPlan(state.user);
  state.onboarded = true;
  if (qs.diet === 'yes') state.settings.calAI = true;

  // Start with empty crew — user will invite real friends
  state.groups.friends = [];

  // Seed welcome chat message
  state.chat = [{
    role: 'ai',
    text: `Yo ${state.user.name}! I'm your AI coach. Based on your quiz, I set you up with the **${PLAN_TEMPLATES[state.plan].name}** plan. Ask me anything about lifting, nutrition, or form — I've got you.`,
  }];

  saveState();
  route('plan-reveal');
}

function recommendPlan(u) {
  // Bodyweight only — no equipment at all
  if (u.equip === 'bodyweight') {
    return u.days >= 5 ? 'bodyweight-only-5' : 'bodyweight-only-3';
  }
  // Home with dumbbells
  if (u.equip === 'home-dbs') return 'home-nogym-3';
  // Full gym
  if (u.experience === 'none' || u.days <= 3) return 'beginner-full-3';
  if (u.days >= 6) return 'ppl-6';
  return 'upper-lower-4';
}

/* ========================================================
   SCREEN: Plan Reveal
   ======================================================== */
SCREENS['plan-reveal'] = () => {
  const plan = PLAN_TEMPLATES[state.plan];
  const s = h('div', { class: 'screen no-nav' },
    h('div', { class: 'screen-body', style: 'padding:24px 20px' },
      h('div', { class: 'caps', style: 'color:var(--lime)' }, 'Your Plan'),
      h('div', { class: 'title-xl mt-8' }, plan.name),
      h('div', { class: 'sub mt-8' }, plan.desc),

      h('div', { class: 'card-hero mt-24' },
        h('div', { class: 'caps', style: 'color:rgba(0,0,0,.7)' }, 'Goal'),
        h('div', { class: 'title-lg', style: 'color:#000' }, goalLabel(state.user.goal)),
        h('div', { style: 'color:rgba(0,0,0,.7);margin-top:4px;font-size:14px' }, planSubtext(state.user)),
      ),

      h('div', { class: 'title-md mt-24 mb-12' }, 'Your weekly split'),
      ...plan.days.map((d, i) => h('div', { class: 'card mb-8' },
        h('div', { class: 'row between' },
          h('div', {}, h('div', { class: 'title-sm' }, d.name),
            h('div', { class: 'sub mt-4' }, d.exercises.map(id => exerciseById(id)?.name).filter(Boolean).slice(0, 3).join(' · ') + (d.exercises.length > 3 ? '…' : ''))),
          h('div', { class: 'badge badge-outline' }, `${d.exercises.length} lifts`)
        )
      )),

      h('button', { class: 'btn btn-primary btn-block mt-24', onClick: () => route('home') }, "Let's go"),
      h('button', { class: 'btn btn-ghost btn-block mt-8', onClick: () => openPlanPicker() }, 'Change plan'),
    )
  );
  app.appendChild(s);
};

function goalLabel(g) {
  return ({ build: 'Build muscle', cut: 'Lose fat', recomp: 'Body recomp', strength: 'Get stronger', health: 'Stay fit' })[g] || 'General fitness';
}
function experienceLabel(e) {
  return ({ none: 'Beginner', some: 'Intermediate', lots: 'Advanced' })[e] || 'Lifter';
}
function planSubtext(u) {
  return `${u.days} days/week · ${u.equip === 'gym' ? 'Gym' : u.equip === 'home-dbs' ? 'Home + dumbbells' : 'Bodyweight'}`;
}

function openPlanPicker() {
  const content = `
    <div class="title-md mb-12">Choose a plan</div>
    ${Object.entries(PLAN_TEMPLATES).map(([id, p]) => `
      <div class="card mb-8" data-plan="${id}" style="cursor:pointer">
        <div class="title-sm">${p.name}</div>
        <div class="sub mt-4">${p.desc}</div>
      </div>
    `).join('')}
  `;
  const modal = openModal(content);
  modal.querySelectorAll('[data-plan]').forEach(el => {
    el.addEventListener('click', () => {
      state.plan = el.dataset.plan;
      saveState();
      closeModal();
      route(currentScreen === 'plan-reveal' ? 'plan-reveal' : 'home');
    });
  });
}

/* ========================================================
   Layout: Header + Nav
   ======================================================== */
function renderShell(title, activeTab, bodyEl, { headerRight, headerLeft } = {}) {
  const screen = h('div', { class: 'screen' });
  screen.appendChild(h('div', { class: 'hd' },
    headerLeft || h('div', { class: 'hd-btn', style: 'visibility:hidden' }, ''),
    h('div', { class: 'hd-title' }, title),
    headerRight || h('div', { class: 'hd-btn', style: 'visibility:hidden' }, ''),
  ));
  screen.appendChild(bodyEl);
  screen.appendChild(renderNav(activeTab));
  return screen;
}

function renderNav(active) {
  const tabs = [
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'coach', icon: 'bot', label: 'Coach' },
    { id: 'calai', icon: 'utensils', label: 'Cal AI' },
    { id: 'progress', icon: 'chart', label: 'Progress' },
    { id: 'more', icon: 'settings', label: 'More' },
  ];
  const nav = h('div', { class: 'nav' });
  for (const t of tabs) {
    nav.appendChild(h('div', {
      class: 'nav-btn' + (active === t.id ? ' active' : ''),
      onClick: () => route(t.id)
    },
      h('div', { class: 'ic' }, icon(t.icon, { size: 22 })),
      h('div', { class: 'lbl' }, t.label),
    ));
  }
  return nav;
}

/* ========================================================
   SCREEN: Home
   ======================================================== */
SCREENS.home = () => {
  if (!state.auth.loggedIn) return route('splash');
  if (!state.onboarded) return route('quiz', { step: 0 });
  state.streak = computeStreak();

  const body = h('div', { class: 'screen-body' });

  // Greeting
  const hr = new Date().getHours();
  const greeting = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  body.appendChild(h('div', {},
    h('div', { class: 'sub' }, greeting + ','),
    h('div', { class: 'title-xl' }, state.user.name + '.'),
  ));

  // Streak card
  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const today = new Date().getDay(); // 0=Sun
  const mondayIdx = (today + 6) % 7; // 0=Mon
  const dates = new Set(state.history.map(h => h.date));
  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - mondayIdx);

  const streakRow = h('div', { class: 'streak-row mt-16' });
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart); d.setDate(weekStart.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const isDone = dates.has(key);
    const isToday = key === todayKey();
    streakRow.appendChild(h('div', { class: 'streak-day' + (isDone ? ' done' : '') + (isToday ? ' today' : '') },
      h('div', { class: 'dot' }, isDone ? icon('check', { size: 14, stroke: 3 }) : ''),
      h('div', { class: 'lbl' }, daysOfWeek[i]),
    ));
  }
  body.appendChild(streakRow);

  // Today's workout
  const cw = currentWorkoutDay();
  if (cw) {
    body.appendChild(h('div', { class: 'card-hero mt-16', style: 'cursor:pointer', onClick: () => route('workout') },
      h('div', { class: 'caps', style: 'color:rgba(0,0,0,.7)' }, "Today's Workout"),
      h('div', { class: 'title-lg mt-4', style: 'color:#000' }, cw.day.name),
      h('div', { style: 'color:rgba(0,0,0,.75);font-size:13px;margin-top:6px' },
        `${cw.day.exercises.length} exercises · ~${cw.day.exercises.length * 12} min`),
      h('div', { style: 'margin-top:14px' },
        h('button', { class: 'btn', style: 'background:#000;color:var(--lime);padding:10px 20px', onClick: (e) => { e.stopPropagation(); route('workout'); } },
          icon('play', { size: 16, filled: true }), 'Start Workout')
      )
    ));
  }

  // Stats grid
  const totalWorkouts = state.history.length;
  const weekCount = [...dates].filter(k => {
    const d = new Date(k); const now = new Date(); now.setDate(now.getDate() - 7);
    return new Date(k) >= now;
  }).length;

  body.appendChild(h('div', { class: 'stat-grid mt-16' },
    h('div', { class: 'stat' },
      h('div', { class: 'v accent row gap-4', style: 'align-items:baseline' },
        String(state.streak),
        h('span', { style: 'display:inline-flex;color:var(--orange)' }, icon('flame', { size: 16, filled: true, color: 'var(--orange)' }))),
      h('div', { class: 'l' }, 'Day streak')),
    h('div', { class: 'stat' }, h('div', { class: 'v' }, String(totalWorkouts)), h('div', { class: 'l' }, 'Total workouts')),
    h('div', { class: 'stat' }, h('div', { class: 'v' }, String(weekCount), h('span', { style: 'color:var(--sub);font-size:16px' }, '/' + state.user.days)), h('div', { class: 'l' }, 'This week')),
    h('div', { class: 'stat' }, h('div', { class: 'v' }, String(state.photos.length)), h('div', { class: 'l' }, 'Progress photos')),
  ));

  // Quick actions
  body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'Quick actions'));
  body.appendChild(h('div', { class: 'grid-2' },
    h('div', { class: 'card', style: 'cursor:pointer', onClick: () => route('coach') },
      h('div', { class: 'ic-box lg' }, icon('bot', { size: 28 })),
      h('div', { class: 'title-sm mt-8' }, 'Ask Coach'),
      h('div', { class: 'dim mt-4' }, 'AI chat'),
    ),
    h('div', { class: 'card', style: 'cursor:pointer', onClick: () => route('form-check') },
      h('div', { class: 'ic-box lg' }, icon('video', { size: 28 })),
      h('div', { class: 'title-sm mt-8' }, 'Form Check'),
      h('div', { class: 'dim mt-4' }, 'Upload a video'),
    ),
    h('div', { class: 'card', style: 'cursor:pointer', onClick: () => route('progress') },
      h('div', { class: 'ic-box lg' }, icon('camera', { size: 28 })),
      h('div', { class: 'title-sm mt-8' }, 'Add Photo'),
      h('div', { class: 'dim mt-4' }, "Today's check-in"),
    ),
    h('div', { class: 'card', style: 'cursor:pointer', onClick: () => route('calai') },
      h('div', { class: 'ic-box lg' }, icon('utensils', { size: 28 })),
      h('div', { class: 'title-sm mt-8' }, 'Cal AI'),
      h('div', { class: 'dim mt-4' }, 'Track macros'),
    ),
    h('div', { class: 'card', style: 'cursor:pointer', onClick: () => route('groups') },
      h('div', { class: 'ic-box lg' }, icon('users', { size: 28 })),
      h('div', { class: 'title-sm mt-8' }, 'Your Crew'),
      h('div', { class: 'dim mt-4' }, `${state.groups.friends.length} friends`),
    ),
  ));

  // Recent activity
  if (state.history.length) {
    body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'Recent activity'));
    for (const h_ of state.history.slice(-3).reverse()) {
      const day = PLAN_TEMPLATES[state.plan]?.days[h_.dayIdx];
      body.appendChild(h('div', { class: 'card mb-8' },
        h('div', { class: 'row between' },
          h('div', {},
            h('div', { class: 'title-sm' }, day?.name || 'Workout'),
            h('div', { class: 'sub mt-4' }, new Date(h_.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })),
          ),
          h('div', { class: 'badge badge-lime row gap-4', style: 'align-items:center' }, icon('check', { size: 12, stroke: 3 }), 'Done')
        )
      ));
    }
  }

  // Logo on the left, profile avatar (or initial) on the right — settings lives in the More tab.
  const headerAvatar = state.user?.avatar
    ? h('div', { class: 'hd-avatar', onClick: () => route('more') }, h('img', { src: state.user.avatar, alt: 'you' }))
    : h('div', { class: 'hd-avatar hd-avatar-initial', onClick: () => route('more') },
        (state.user?.name?.[0] || '?').toUpperCase());

  const headerLogo = h('div', { class: 'hd-logo-wrap', onClick: () => route('home') },
    logoSVG('hd'),
  );

  // Use a logo as the title — title prop is ignored by CSS when .hd has .hd-with-logo
  const shell = renderShell('', 'home', body, { headerLeft: headerLogo, headerRight: headerAvatar });
  shell.querySelector('.hd')?.classList.add('hd-with-logo');
  app.appendChild(shell);
};

/* ========================================================
   SCREEN: Workout Player
   ======================================================== */
const workoutSession = {
  active: null, // { dayIdx, exerciseIdx, exercises: [{id, sets:[{reps,weight,done}]}] }
  restTimer: null,
};

function startWorkout() {
  const cw = currentWorkoutDay();
  if (!cw) return;
  workoutSession.active = {
    dayIdx: cw.idx,
    exerciseIdx: 0,
    startedAt: Date.now(),
    exercises: cw.day.exercises.map(id => ({
      id,
      sets: [
        { reps: 10, weight: 0, done: false },
        { reps: 10, weight: 0, done: false },
        { reps: 10, weight: 0, done: false },
      ]
    }))
  };
}

SCREENS.workout = () => {
  if (!workoutSession.active) startWorkout();
  const ws = workoutSession.active;
  if (!ws) return route('home');

  const ex = exerciseById(ws.exercises[ws.exerciseIdx].id);
  const exState = ws.exercises[ws.exerciseIdx];
  const totalExs = ws.exercises.length;

  const screen = h('div', { class: 'screen no-nav' });

  // Header
  screen.appendChild(h('div', { class: 'hd' },
    h('div', { class: 'hd-btn', onClick: () => {
      if (confirm('Quit workout? Progress will be lost.')) {
        workoutSession.active = null; route('home');
      }
    } }, icon('x')),
    h('div', {},
      h('div', { class: 'caps', style: 'text-align:center' }, `Exercise ${ws.exerciseIdx + 1} / ${totalExs}`),
    ),
    h('div', { class: 'hd-btn', onClick: () => openExerciseInfo(ex) }, icon('info')),
  ));

  // Progress bar
  const doneSets = ws.exercises.flatMap(e => e.sets).filter(s => s.done).length;
  const totalSets = ws.exercises.flatMap(e => e.sets).length;
  const pct = Math.round((doneSets / totalSets) * 100);
  screen.appendChild(h('div', { style: 'padding:0 18px 8px' },
    h('div', { class: 'progress-track' }, h('div', { class: 'progress-fill', style: `width:${pct}%` }))
  ));

  // Player body
  const body = h('div', { class: 'screen-body', style: 'padding:14px 18px 100px' });

  // Video
  body.appendChild(h('div', { class: 'player-video' },
    h('iframe', {
      src: `https://www.youtube.com/embed/${ex.video}?controls=1&modestbranding=1&rel=0`,
      frameborder: '0',
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
      allowfullscreen: ''
    })
  ));

  // Exercise info
  body.appendChild(h('div', { class: 'row between mt-16' },
    h('div', {}, h('div', { class: 'title-lg' }, ex.name), h('div', { class: 'sub mt-4' }, `${ex.muscle} · ${ex.equip}`)),
    h('div', { class: 'avatar', style: `background:var(--surface-2);color:${MUSCLE_COLORS[ex.muscle] || 'var(--lime)'}` }, icon('dumbbell', { size: 22 }))
  ));

  // Sets
  body.appendChild(h('div', { class: 'title-md mt-20 mb-12' }, 'Sets'));
  const setsWrap = h('div', {});
  exState.sets.forEach((set, i) => {
    const row = h('div', { class: 'set-row' + (set.done ? ' done' : '') });
    row.appendChild(h('div', { class: 'n' }, String(i + 1)));
    row.appendChild(h('div', { class: 'col gap-4' },
      h('div', { class: 'set-label' }, 'Weight'),
      h('input', {
        class: 'set-input', type: 'number', value: set.weight || '', placeholder: '0',
        onInput: (e) => { set.weight = parseInt(e.target.value) || 0; }
      })
    ));
    row.appendChild(h('div', { class: 'col gap-4' },
      h('div', { class: 'set-label' }, 'Reps'),
      h('input', {
        class: 'set-input', type: 'number', value: set.reps || '',
        onInput: (e) => { set.reps = parseInt(e.target.value) || 0; }
      })
    ));
    row.appendChild(h('div', {
      class: 'set-check',
      onClick: () => {
        set.done = !set.done;
        const shouldRest = set.done;
        route('workout');
        if (shouldRest) startRestTimer(90);
      }
    }, set.done ? icon('check', { size: 18, stroke: 3 }) : icon('circle', { size: 18 })));
    setsWrap.appendChild(row);
  });
  body.appendChild(setsWrap);

  // Add set
  body.appendChild(h('button', { class: 'btn btn-ghost btn-block mt-12', onClick: () => {
    exState.sets.push({ reps: 10, weight: 0, done: false });
    route('workout');
  } }, icon('plus', { size: 16 }), 'Add set'));

  // Tips
  body.appendChild(h('div', { class: 'card-dark mt-20' },
    h('div', { class: 'title-sm row gap-8', style: 'align-items:center' }, icon('lightbulb', { size: 16, color: 'var(--lime)' }), 'Form tips'),
    h('ul', { style: 'margin:8px 0 0 18px;color:var(--sub);font-size:14px;line-height:1.6' },
      ...ex.tips.map(t => h('li', {}, t))
    )
  ));

  // Nav buttons
  screen.appendChild(body);

  screen.appendChild(h('div', { style: 'position:absolute;bottom:0;left:0;right:0;padding:12px 18px calc(var(--safe-b) + 12px);background:var(--bg);border-top:1px solid var(--border);display:flex;gap:8px;z-index:5' },
    h('button', {
      class: 'btn btn-ghost',
      onClick: () => { if (ws.exerciseIdx > 0) { ws.exerciseIdx--; route('workout'); } },
      disabled: ws.exerciseIdx === 0 ? '' : null,
      style: 'flex:0 0 auto'
    }, icon('arrow-left', { size: 16 })),
    ws.exerciseIdx + 1 === totalExs
      ? h('button', {
          class: 'btn btn-primary grow',
          onClick: () => finishWorkout()
        }, 'Finish workout', icon('check', { size: 16, stroke: 3 }))
      : h('button', {
          class: 'btn btn-primary grow',
          onClick: () => { ws.exerciseIdx++; route('workout'); }
        }, 'Next exercise', icon('arrow-right', { size: 16 })),
  ));

  app.appendChild(screen);
};

function finishWorkout() {
  const ws = workoutSession.active;
  if (!ws) return;
  state.history.push({
    date: todayKey(),
    dayIdx: ws.dayIdx,
    exercises: ws.exercises,
  });
  saveState();
  workoutSession.active = null;
  toast('Workout complete');
  route('home');
}

function startRestTimer(seconds) {
  if (workoutSession.restTimer) clearInterval(workoutSession.restTimer);

  let remaining = seconds;
  const overlay = h('div', { class: 'rest-overlay' });
  const ring = h('div', { class: 'rest-ring', style: '--p: 0%' });
  const timeEl = h('div', { class: 'rest-time' }, String(remaining) + 's');
  ring.appendChild(timeEl);
  overlay.appendChild(h('div', { class: 'caps', style: 'color:var(--sub)' }, 'Rest'));
  overlay.appendChild(ring);

  // Hoisted so button closures and the interval tick both reference the same cleanup.
  const done = () => {
    clearInterval(workoutSession.restTimer);
    workoutSession.restTimer = null;
    if (overlay.parentNode) overlay.remove();
  };

  overlay.appendChild(h('div', { class: 'row gap-8' },
    h('button', { class: 'btn btn-ghost btn-sm', onClick: () => { remaining = Math.max(0, remaining - 15); } }, '−15s'),
    h('button', { class: 'btn btn-ghost btn-sm', onClick: () => { remaining += 15; } }, '+15s'),
    h('button', { class: 'btn btn-primary btn-sm', onClick: () => { done(); } }, 'Skip'),
  ));

  app.appendChild(overlay);

  workoutSession.restTimer = setInterval(() => {
    // Self-clean if overlay was detached by route() clearing #app.
    if (!overlay.isConnected) { done(); return; }
    remaining--;
    const p = Math.max(0, 100 - (remaining / seconds) * 100);
    ring.style.setProperty('--p', p + '%');
    timeEl.textContent = remaining + 's';
    if (remaining <= 0) { done(); toast('Rest done'); }
  }, 1000);
}

function openExerciseInfo(ex) {
  const content = `
    <div class="title-lg">${ex.name}</div>
    <div class="sub mt-4">${ex.muscle} · ${ex.equip} · ${ex.difficulty}</div>
    <div class="player-video mt-16">
      <iframe src="https://www.youtube.com/embed/${ex.video}?modestbranding=1&rel=0" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope" allowfullscreen></iframe>
    </div>
    <div class="title-sm mt-20 mb-8">Form tips</div>
    <ul style="margin:0 0 0 18px;color:var(--sub);font-size:14px;line-height:1.7">
      ${ex.tips.map(t => `<li>${t}</li>`).join('')}
    </ul>
  `;
  openModal(content);
}

/* ========================================================
   SCREEN: Library (exercises)
   ======================================================== */
SCREENS.library = () => {
  const libState = SCREENS.library._state = SCREENS.library._state || { filter: 'all', search: '' };

  const body = h('div', { class: 'screen-body' });

  body.appendChild(h('input', {
    class: 'field', placeholder: 'Search exercises…', value: libState.search,
    onInput: (e) => { libState.search = e.target.value.toLowerCase(); rerender(); }
  }));

  const muscles = ['all', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
  const chips = h('div', { class: 'row gap-8 wrap mt-12' });
  for (const m of muscles) {
    chips.appendChild(h('div', {
      class: 'chip' + (libState.filter === m ? ' selected' : ''),
      onClick: () => { libState.filter = m; rerender(); }
    }, m === 'all' ? 'All' : m));
  }
  body.appendChild(chips);

  const filtered = EXERCISES.filter(e =>
    (libState.filter === 'all' || e.muscle === libState.filter) &&
    (!libState.search || e.name.toLowerCase().includes(libState.search) || e.muscle.toLowerCase().includes(libState.search))
  );

  body.appendChild(h('div', { class: 'col gap-8 mt-16' },
    ...filtered.map(ex => h('div', { class: 'exercise-card', onClick: () => openExerciseInfo(ex) },
      h('div', { class: 'thumb', style: `color:${MUSCLE_COLORS[ex.muscle] || 'var(--lime)'}` }, icon('dumbbell', { size: 26 })),
      h('div', { class: 'col grow' },
        h('div', { class: 'name' }, ex.name),
        h('div', { class: 'meta' }, `${ex.muscle} · ${ex.equip} · ${ex.difficulty}`),
      ),
      h('div', { style: 'color:var(--dim)' }, icon('chevron-right'))
    ))
  ));

  if (!filtered.length) {
    body.appendChild(h('div', { class: 'empty mt-24' },
      h('div', { class: 'ico' }, icon('search', { size: 36 })),
      h('div', {}, 'No exercises match.'),
    ));
  }

  const rerender = () => route('library');
  app.appendChild(renderShell('Library', 'library', body));
};

/* ========================================================
   SCREEN: Coach (AI chat)
   ======================================================== */
SCREENS.coach = () => {
  const screen = h('div', { class: 'screen' });

  // Header — clean, no "Online" text, clear-chat in the right position
  const hdEl = h('div', { class: 'hd hd-no-border' },
    h('div', { class: 'hd-btn', onClick: () => route('home') }, icon('arrow-left')),
    h('div', { class: 'hd-title' }, 'AI Coach'),
    state.chat.length > 0
      ? h('div', { class: 'hd-btn', onClick: () => {
          if (confirm('Clear chat history?')) {
            state.chat = [];
            saveState();
            route('coach');
          }
        } }, icon('trash', { size: 16 }))
      : h('div', { class: 'hd-btn', style: 'visibility:hidden' }, ''),
  );
  screen.appendChild(hdEl);

  // Chat body
  const chat = h('div', { class: 'chat-body' });
  if (!state.chat.length) {
    const proActive = isProActive();
    chat.appendChild(h('div', { class: 'empty' },
      h('div', { class: 'ico' }, proActive ? icon('bot', { size: 44 }) : '🔒'),
      h('div', { class: 'title-md' }, proActive ? 'Hi! I\'m your coach.' : 'AI Coach — Pro Only'),
      h('div', { class: 'sub mt-8' }, proActive
        ? 'Ask me anything about training, nutrition, or form.'
        : 'Upgrade to Stackd Pro to chat with your personal AI coach.'),
      !proActive ? h('button', { class: 'btn btn-primary mt-16', onClick: () => openProPaywall() }, '⚡ Upgrade to Pro') : null,
    ));
  }
  for (const msg of state.chat) {
    const el = h('div', { class: 'msg ' + msg.role });
    el.innerHTML = formatMessage(msg.text);
    chat.appendChild(el);
  }
  screen.appendChild(chat);

  // Suggestion chips
  const suggs = h('div', { class: 'suggestion-chips' });
  for (const s of COACH_SUGGESTIONS) {
    suggs.appendChild(h('div', { class: 'suggestion-chip', onClick: () => sendMessage(s) }, s));
  }
  screen.appendChild(suggs);

  // Input
  const inp = h('input', { class: 'chat-input', placeholder: 'Message your coach…' });
  const send = h('button', {
    class: 'chat-send',
    onClick: () => { const v = inp.value.trim(); if (v) { inp.value = ''; sendMessage(v); } }
  }, icon('send', { size: 18, color: '#000' }));
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send.click(); });

  screen.appendChild(h('div', { class: 'chat-input-bar' }, inp, send));
  screen.appendChild(renderNav('coach'));

  app.appendChild(screen);

  // Scroll to bottom
  setTimeout(() => { chat.scrollTop = chat.scrollHeight; inp.focus({ preventScroll: true }); }, 50);
};

function formatMessage(text) {
  // Escape ALL HTML entities first, then apply markdown-lite on escaped text.
  // Fixes XSS: previously only "<" was escaped, allowing attribute-injection via quotes.
  const escaped = String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

async function sendMessage(text) {
  // Gate AI responses behind Pro subscription
  if (!isProActive()) {
    openProPaywall(() => sendMessage(text));
    return;
  }

  state.chat.push({ role: 'me', text });
  saveState();
  route('coach');

  // Show typing indicator
  setTimeout(async () => {
    const chatEl = app.querySelector('.chat-body');
    if (!chatEl) return;
    const typing = h('div', { class: 'msg typing' },
      h('span'), h('span'), h('span'),
    );
    chatEl.appendChild(typing);
    chatEl.scrollTop = chatEl.scrollHeight;

    let reply;
    try {
      // Try Claude API first
      const resp = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: state.chat, user: state.user }),
      });
      if (resp.ok) {
        const data = await resp.json();
        reply = data.reply;
      } else {
        throw new Error('API unavailable');
      }
    } catch (e) {
      // Fallback to local intent matcher
      reply = getCoachReply(text);
    }

    typing.remove();
    state.chat.push({ role: 'ai', text: reply });
    saveState();
    route('coach');
  }, 150);
}

/* ========================================================
   AI Coach — intent matcher + personalized reply engine
   - Scores all intents, returns the best match if confident
   - Falls back to a smart conversational reply that uses
     the user's actual profile (goal, sport, equip, streak)
   ======================================================== */
function getCoachReply(text) {
  const t = text.toLowerCase().trim();
  if (!t) return "I'm here — ask me anything about lifting, nutrition, recovery, sport prep, or form.";

  // Greetings
  if (/^(hi|hey|yo|sup|hello|hola|wassup|whats up|what's up)\b/.test(t)) {
    const u = state.user || {};
    const g = greetingByTime();
    return `${g}${u.name ? ', ' + u.name : ''} 💪 What's on your mind today — workout, nutrition, recovery, or sport prep?`;
  }
  if (/\b(thanks|thank you|thx|appreciate|cheers)\b/.test(t)) {
    return "Anytime. Now go put in the work — I want to see that streak grow. 🔥";
  }
  if (/\b(who are you|what are you|are you ai|are you human|are you real)\b/.test(t)) {
    return "I'm your Stackd AI coach. Built to know lifting, nutrition, recovery, and sport-specific training — especially for teens and beginners. Ask away.";
  }

  // Score every intent
  const candidates = [];
  // Legacy COACH_RESPONSES (single regex string)
  for (const [keys, resp] of Object.entries(window.COACH_RESPONSES || {})) {
    const score = scoreMatch(t, keys.split('|'));
    if (score > 0) candidates.push({ score, text: resp.text });
  }
  // New COACH_INTENTS (pattern array)
  for (const intent of (window.COACH_INTENTS || [])) {
    let score = 0;
    for (const p of intent.patterns) {
      if (new RegExp(p, 'i').test(t)) score += 2;
    }
    if (score > 0) candidates.push({ score, text: intent.text });
  }

  if (candidates.length) {
    candidates.sort((a, b) => b.score - a.score);
    return personalize(candidates[0].text);
  }

  // No intent matched — generate a conversational personalized reply
  return generateFallback(text);
}

function scoreMatch(t, words) {
  let score = 0;
  for (const w of words) {
    const re = new RegExp(`\\b${w}\\b`, 'i');
    if (re.test(t)) score += 1;
  }
  return score;
}

function greetingByTime() {
  const h = new Date().getHours();
  return h < 12 ? "Morning" : h < 18 ? "Afternoon" : "Evening";
}

// Append personalized context based on user profile
function personalize(baseText) {
  const u = state.user || {};
  let extras = [];

  // Sport-specific add-on
  if (u.sport && u.sport !== 'lifting' && u.sport !== 'other' && window.SPORT_TIPS?.[u.sport]) {
    const tip = window.SPORT_TIPS[u.sport];
    if (Math.random() < 0.5) {
      extras.push(`\n\n*Since you play ${u.sport}:* focus on **${tip.focus}**.`);
    }
  }
  return baseText + (extras.join('') || '');
}

// Generate a smart free-form-feeling reply when no intent matches
function generateFallback(text) {
  const t = text.toLowerCase();
  const u = state.user || {};

  // Heuristic intent detection — extract topics
  const topics = [];
  if (/\b(weight|kg|lb|pounds|heavier|lighter)\b/.test(t)) topics.push('weight-progression');
  if (/\b(week|month|day|schedule|when|how long|how often)\b/.test(t)) topics.push('timing');
  if (/\b(why|how come|reason)\b/.test(t)) topics.push('explanation');
  if (/\b(should i|can i|is it ok|is it okay|should you)\b/.test(t)) topics.push('advice');
  if (/\b(push.?up|squat|deadlift|bench|press|row|curl|pull.?up|dip)\b/.test(t)) topics.push('exercise');
  if (/\b(bigger|growth|gain|build|stack|stacked|ripped|jacked)\b/.test(t)) topics.push('hypertrophy');
  if (/\b(skinny|thin|underweight|hardgainer|ectomorph)\b/.test(t)) topics.push('skinny');
  if (/\b(fat|chubby|overweight|belly|gut)\b/.test(t)) topics.push('overweight');

  // Build a relevant response
  if (topics.includes('skinny')) {
    return `Skinny → strong is the most common starting point — and it's actually a great spot to be. Here's the honest play:\n\n• **Eat MORE.** Most skinny lifters eat way less than they think. Add 500 cal/day above maintenance.\n• **Track for 1 week** — be honest with yourself.\n• **Hit ${u.experience === 'none' ? '0.7–0.8g' : '0.8–1g'} protein per lb** of bodyweight.\n• **Lift heavy, low reps** (5–8) on compounds. Don't waste sets curling.\n• **Sleep 8+ hours.**\n\n${u.equip === 'bodyweight' ? "Bodyweight CAN build muscle if you're new — push-up variations, pistol squats, dips. But to truly bulk you'll eventually want some resistance." : 'Stick with your current plan and progress the weights weekly.'}\n\nIt takes 6–12 months to see real change. Trust it.`;
  }

  if (topics.includes('overweight')) {
    return `Real talk — you're already doing more than 90% of people just by being here. Plan:\n\n• **300–500 cal/day deficit** (not more — you'll lose muscle)\n• **Protein HIGH**: 0.8–1g per lb bodyweight. Keeps muscle while you cut.\n• **Keep lifting heavy.** Don't switch to "toning" reps.\n• **Add 2–3 walks/cardio sessions** per week (even 20 min walks count)\n• **Sleep 8+** and don't crash diet — it backfires every time\n\nExpect 1–1.5 lb/week. Slower = better. Faster = you lose muscle.`;
  }

  if (topics.includes('weight-progression') && topics.includes('exercise')) {
    return `Adding weight comes down to one principle: **progressive overload**.\n\nHere's how to do it cleanly:\n\n1. **Hit your reps with good form** — every set\n2. **Once you hit the top of the rep range** for all sets (e.g. 3×10), add weight next session\n3. **Smallest jump possible** — 2.5–5 lb on upper body, 5–10 lb on lower\n4. **Track every workout** in this app — your sets are right there\n\nIf you stall: deload 1 week (50% weight), then come back.\n\nWhat lift specifically are you trying to add weight to?`;
  }

  if (topics.includes('exercise')) {
    return `Exercise questions I can break down:\n\n• **Form** — describe what you feel or upload a video to Form Check\n• **How many sets/reps** — depends on your goal (size = 8–12, strength = 3–6)\n• **Substitutes** — if you can't do an exercise, I can swap it\n• **Order in workout** — compounds first, isolations last\n\nWhat exercise are you asking about, and what's the issue?`;
  }

  if (topics.includes('timing')) {
    return `Timing depends on your goal. Generally:\n\n• **See strength gains**: 2–4 weeks\n• **See visible muscle**: 8–12 weeks (with consistent eating + lifting)\n• **Real body recomposition**: 6+ months\n\n${u.streak ? `You're at a ${state.streak}-day streak right now — keep stacking those.` : 'The biggest factor is consistency, not intensity.'}\n\nTell me more — are you asking about a specific result?`;
  }

  if (topics.includes('explanation')) {
    return `Good question — I want to give you the right answer. Can you give me more context?\n\n• What specifically are you curious about?\n• Is this about a lift, a result, recovery, or something else?\n\nThe more specific you are, the better I can help.`;
  }

  if (topics.includes('advice')) {
    // Yes/no style question
    return `Honestly, it depends on a few things:\n\n• Your goal: ${u.goal ? '**' + goalLabel(u.goal) + '**' : 'what are you trying to do?'}\n• Your level: ${u.experience ? '**' + experienceLabel(u.experience) + '**' : 'how long have you been lifting?'}\n• Your setup: ${u.equip ? '**' + equipLabel(u.equip) + '**' : 'gym or home?'}\n\nGive me a bit more on what you're considering and I'll give you a real answer, not a fortune-cookie one.`;
  }

  // Pure fallback — pull personalized version of default reply
  const replies = window.COACH_DEFAULT_REPLIES || ["What can I help with?"];
  const reply = replies[Math.floor(Math.random() * replies.length)];
  return reply;
}

function equipLabel(eq) {
  return ({ gym: 'Full gym', 'home-dbs': 'Home + dumbbells', bodyweight: 'Bodyweight only' })[eq] || 'Training';
}

/* ========================================================
   SCREEN: Progress (photos + stats)
   ======================================================== */
SCREENS.progress = () => {
  const body = h('div', { class: 'screen-body' });

  // Tabs
  const progState = SCREENS.progress._state = SCREENS.progress._state || { tab: 'photos' };
  const tabs = h('div', { class: 'row gap-8' },
    ...['photos', 'stats', 'lifts'].map(t => h('div', {
      class: 'chip' + (progState.tab === t ? ' selected' : ''),
      onClick: () => { progState.tab = t; rerender(); }
    }, t[0].toUpperCase() + t.slice(1))),
  );
  body.appendChild(tabs);

  if (progState.tab === 'photos') {
    body.appendChild(h('div', { class: 'title-md mt-16' }, 'Progress photos'));
    body.appendChild(h('div', { class: 'sub mt-4' }, 'Daily check-ins show your transformation.'));

    const grid = h('div', { class: 'photo-grid mt-16' });

    // Add tile
    const fileInp = h('input', { type: 'file', accept: 'image/*', capture: 'user', style: 'display:none' });
    fileInp.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        state.photos.push({ date: todayKey(), dataUrl: ev.target.result });
        saveState();
        toast('Photo added');
        rerender();
      };
      reader.readAsDataURL(file);
    });

    grid.appendChild(h('div', { class: 'photo-tile add', onClick: () => fileInp.click() },
      icon('plus', { size: 28 }),
      fileInp
    ));

    for (const p of state.photos.slice().reverse()) {
      grid.appendChild(h('div', { class: 'photo-tile' },
        h('img', { src: p.dataUrl, alt: p.date }),
        h('div', { class: 'date' }, new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      ));
    }
    body.appendChild(grid);

    if (!state.photos.length) {
      body.appendChild(h('div', { class: 'empty mt-16' },
        h('div', { class: 'ico' }, icon('camera', { size: 36 })),
        h('div', {}, 'No photos yet. Tap + to take your first check-in.'),
      ));
    }
  }

  if (progState.tab === 'stats') {
    const totalVolume = state.history.reduce((sum, w) =>
      sum + w.exercises.reduce((s, e) =>
        s + e.sets.filter(set => set.done).reduce((ss, set) => ss + (set.weight * set.reps), 0), 0), 0);

    body.appendChild(h('div', { class: 'stat-grid mt-16' },
      h('div', { class: 'stat' },
        h('div', { class: 'v accent row gap-4', style: 'align-items:baseline' },
          String(state.streak),
          h('span', { style: 'display:inline-flex' }, icon('flame', { size: 16, filled: true, color: 'var(--orange)' }))),
        h('div', { class: 'l' }, 'Day streak')),
      h('div', { class: 'stat' }, h('div', { class: 'v' }, String(state.history.length)), h('div', { class: 'l' }, 'Workouts')),
      h('div', { class: 'stat' }, h('div', { class: 'v' }, totalVolume.toLocaleString(), h('span', { style: 'font-size:14px;color:var(--sub)' }, ' lb')), h('div', { class: 'l' }, 'Total volume')),
      h('div', { class: 'stat' }, h('div', { class: 'v' }, String(state.formChecks.length)), h('div', { class: 'l' }, 'Form checks')),
    ));

    body.appendChild(h('div', { class: 'card-dark mt-16' },
      h('div', { class: 'title-sm row gap-8', style: 'align-items:center' }, icon('chart', { size: 16, color: 'var(--lime)' }), 'Weekly summary'),
      h('div', { class: 'sub mt-8' }, 'Your workout consistency over the last 4 weeks.'),
      renderBarChart(lastWeeksData(4)),
    ));
  }

  if (progState.tab === 'lifts') {
    // PRs per exercise
    const prs = {};
    for (const w of state.history) {
      for (const ex of w.exercises) {
        for (const s of ex.sets) {
          if (!s.done || !s.weight) continue;
          const cur = prs[ex.id] || { weight: 0, reps: 0 };
          if (s.weight > cur.weight) prs[ex.id] = { weight: s.weight, reps: s.reps };
        }
      }
    }
    body.appendChild(h('div', { class: 'title-md mt-16 mb-12' }, 'Personal records'));
    if (Object.keys(prs).length === 0) {
      body.appendChild(h('div', { class: 'empty' },
        h('div', { class: 'ico' }, icon('trophy', { size: 36 })),
        h('div', {}, 'Complete some workouts to see your PRs.'),
      ));
    } else {
      for (const [id, pr] of Object.entries(prs)) {
        const e = exerciseById(id);
        if (!e) continue;
        body.appendChild(h('div', { class: 'card mb-8' },
          h('div', { class: 'row between' },
            h('div', {}, h('div', { class: 'title-sm' }, e.name), h('div', { class: 'sub mt-4' }, e.muscle)),
            h('div', { class: 'title-md accent' }, pr.weight + ' lb', h('span', { style: 'color:var(--sub);font-size:13px;font-weight:500' }, ` × ${pr.reps}`)),
          )
        ));
      }
    }
  }

  const rerender = () => route('progress');

  app.appendChild(renderShell('Progress', 'progress', body, {
    headerRight: h('div', { class: 'hd-btn', onClick: () => route('groups') }, icon('users'))
  }));
};

function lastWeeksData(n) {
  const weeks = [];
  for (let i = n - 1; i >= 0; i--) {
    const end = new Date(); end.setDate(end.getDate() - i * 7);
    const start = new Date(end); start.setDate(start.getDate() - 7);
    const count = state.history.filter(w => {
      const d = new Date(w.date);
      return d >= start && d < end;
    }).length;
    weeks.push({ label: `W${n - i}`, value: count });
  }
  return weeks;
}

function renderBarChart(data) {
  const max = Math.max(1, ...data.map(d => d.value));
  const wrap = h('div', { class: 'row gap-8 mt-12', style: 'align-items:flex-end;height:120px' });
  for (const d of data) {
    const pct = (d.value / max) * 100;
    wrap.appendChild(h('div', { class: 'col center grow', style: 'height:100%' },
      h('div', { style: 'flex:1;display:flex;align-items:flex-end;width:100%' },
        h('div', {
          style: `background:var(--lime);height:${pct}%;width:100%;border-radius:4px;min-height:4px;display:grid;place-items:center;color:#000;font-weight:700;font-size:11px;padding:2px`
        }, d.value > 0 ? String(d.value) : '')
      ),
      h('div', { class: 'dim mt-8', style: 'font-size:11px' }, d.label),
    ));
  }
  return wrap;
}

/* ========================================================
   SCREEN: Groups (friends)
   ======================================================== */
SCREENS.groups = () => {
  const body = h('div', { class: 'screen-body' });
  const friends = state.groups.friends || [];
  const hasFriends = friends.length > 0;

  // Invite link — share a URL to this app with PWA install instructions
  const shareLink = `${window.location.origin}/app`;
  const shareText = `Join me on Stackd — free workout plans, AI coaching, and tracking.\n${shareLink}`;

  const inviteFriend = () => {
    if (navigator.share) {
      navigator.share({ title: 'Join Stackd', text: shareText, url: shareLink })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText).then(() => toast('Invite link copied!')).catch(() => toast('Copy this: ' + shareLink));
    }
  };

  if (!hasFriends) {
    // Empty state — clean onboarding
    body.appendChild(h('div', { class: 'empty', style: 'padding:40px 0' },
      h('div', { class: 'ico' }, icon('users', { size: 48 })),
      h('div', { class: 'title-lg mt-16' }, 'Your crew is empty'),
      h('div', { class: 'sub mt-8', style: 'max-width:280px;margin:0 auto' },
        'Invite friends to lift together. They can track their workouts and you\'ll see each other\'s streaks.'),
    ));

    body.appendChild(h('div', { class: 'col gap-12 mt-24' },
      h('button', { class: 'btn btn-primary btn-block', onClick: inviteFriend },
        icon('send', { size: 16 }), 'Invite a friend'),
      h('button', { class: 'btn btn-ghost btn-block', onClick: () => openPWATutorial() },
        icon('smartphone', { size: 16 }), 'How to install on your phone'),
    ));
  } else {
    body.appendChild(h('div', { class: 'card-hero' },
      h('div', { class: 'caps', style: 'color:rgba(0,0,0,.7)' }, 'Your Crew'),
      h('div', { class: 'title-lg mt-4', style: 'color:#000' }, `${friends.length} active friends`),
      h('div', { style: 'color:rgba(0,0,0,.75);font-size:13px;margin-top:6px' }, 'Lift together. Stay accountable.'),
    ));

    body.appendChild(h('div', { class: 'row gap-8 mt-16' },
      h('button', { class: 'btn btn-primary grow', onClick: inviteFriend }, icon('send', { size: 16 }), 'Invite friend'),
      h('button', { class: 'btn btn-ghost grow', onClick: () => openPWATutorial() }, icon('smartphone', { size: 16 }), 'Install guide'),
    ));

    body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'Activity feed'));
    for (const f of friends) {
      body.appendChild(h('div', { class: 'friend-card mb-8' },
        h('div', { class: 'avatar', style: `background:${f.color}` }, f.initial),
        h('div', { class: 'col grow' },
          h('div', { class: 'title-sm' }, f.name),
          h('div', { class: 'sub mt-4' }, f.stat),
        ),
        h('div', { class: 'badge row gap-4', style: 'background:var(--surface-2);color:var(--lime);align-items:center' },
          String(f.streak), icon('flame', { size: 12, filled: true, color: 'var(--orange)' })),
      ));
    }

    body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'Leaderboard this week'));
    const board = [
      { name: state.user?.name || 'You', streak: state.streak, me: true },
      ...friends.map(f => ({ name: f.name, streak: f.streak })),
    ].sort((a, b) => b.streak - a.streak);

    const list = h('div', { class: 'list' });
    board.forEach((b, i) => {
      list.appendChild(h('div', { class: 'list-item' + (b.me ? ' active' : ''), style: b.me ? 'background:var(--lime-dim)' : '' },
        h('div', { class: 'title-sm', style: 'width:24px' }, '#' + (i + 1)),
        h('div', { class: 'avatar', style: 'width:32px;height:32px;font-size:14px' }, (b.name[0] || '?').toUpperCase()),
        h('div', { class: 'grow title-sm' }, b.name + (b.me ? ' (you)' : '')),
        h('div', { class: 'accent title-sm row gap-4', style: 'align-items:center' },
          String(b.streak), icon('flame', { size: 14, filled: true, color: 'var(--orange)' })),
      ));
    });
    body.appendChild(list);
  }

  app.appendChild(renderShell('Crew', 'progress', body, {
    headerLeft: h('div', { class: 'hd-btn', onClick: () => route('home') }, icon('arrow-left')),
  }));
};

// PWA install tutorial modal
function openPWATutorial() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);

  const steps = isIOS
    ? [
        '1. Open this link in **Safari** (not Chrome or other browsers)',
        '2. Tap the **Share** button (square with arrow at the bottom)',
        '3. Scroll down and tap **"Add to Home Screen"**',
        '4. Tap **"Add"** — Stackd now lives on your home screen like a real app',
      ]
    : isAndroid
      ? [
          '1. Open this link in **Chrome**',
          '2. Tap the **three dots** menu (top right)',
          '3. Tap **"Install app"** or **"Add to Home Screen"**',
          '4. Tap **Install** — Stackd appears on your home screen',
        ]
      : [
          '1. Open this link in your mobile browser',
          '2. Look for **"Install"** or **"Add to Home Screen"** in the browser menu',
          '3. The app icon appears on your home screen',
          '4. Open it — runs full-screen like a native app',
        ];

  const content = `
    <div class="title-lg">Get Stackd on your phone</div>
    <div class="sub mt-8">No App Store needed — install it right from the browser.</div>
    <div class="mt-16" style="font-size:14px;line-height:1.8">
      ${steps.map(s => `<div style="margin-bottom:8px">${s.replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--lime)">$1</strong>')}</div>`).join('')}
    </div>
    <div class="mt-16">
      <div class="dim" style="font-size:12px">Share this link with friends:</div>
      <div class="field mt-8" style="cursor:pointer;user-select:all;font-size:13px" onclick="navigator.clipboard.writeText('${window.location.origin}/app');document.querySelector('.toast')?.remove();">${window.location.origin}/app</div>
    </div>
  `;
  openModal(content);
}

/* ========================================================
   SCREEN: Form Check
   ======================================================== */
SCREENS['form-check'] = () => {
  const body = h('div', { class: 'screen-body' });

  body.appendChild(h('div', { class: 'title-lg' }, 'Form Check'));
  body.appendChild(h('div', { class: 'sub mt-4' }, 'Upload a video of your lift — AI will rate your form and give specific fixes.'));

  // Mode tabs
  const modeState = SCREENS['form-check']._state = SCREENS['form-check']._state || { mode: 'upload' };
  body.appendChild(h('div', { class: 'row gap-8 mt-20' },
    h('div', { class: 'chip' + (modeState.mode === 'upload' ? ' selected' : ''), onClick: () => { modeState.mode = 'upload'; rerender(); } },
      icon('video', { size: 14 }), 'Upload'),
    h('div', { class: 'chip' + (modeState.mode === 'live' ? ' selected' : ''), onClick: () => { modeState.mode = 'live'; rerender(); } },
      icon('radio', { size: 14 }), 'Live (beta)'),
  ));

  if (modeState.mode === 'upload') {
    const fileInp = h('input', { type: 'file', accept: 'video/*', style: 'display:none' });
    fileInp.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      analyzeFormVideo(file);
    });
    body.appendChild(h('div', { class: 'form-uploader mt-16', onClick: () => fileInp.click() },
      h('div', { style: 'color:var(--lime);display:flex;justify-content:center' }, icon('video', { size: 42 })),
      h('div', { class: 'title-md mt-8' }, 'Tap to upload a video'),
      h('div', { class: 'sub mt-4' }, 'Film from the side · 5–15 seconds'),
      fileInp
    ));
  }

  if (modeState.mode === 'live') {
    body.appendChild(h('div', { class: 'card-dark mt-16' },
      h('div', { class: 'title-md row gap-8', style: 'align-items:center' }, icon('radio', { size: 16, color: 'var(--red)' }), 'Live form coaching'),
      h('div', { class: 'sub mt-8' }, 'Place your phone on the floor, facing you. AI will watch your sets and rate your form in real time.'),
      h('div', { class: 'sub mt-8' }, 'Coming soon — we\'re still training this model. Tap below to join the beta.'),
      h('button', { class: 'btn btn-primary btn-block mt-16', onClick: () => toast('Added to beta waitlist') }, 'Join beta'),
    ));
  }

  // History
  if (state.formChecks.length) {
    body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'Past checks'));
    for (const fc of state.formChecks.slice().reverse()) {
      body.appendChild(h('div', { class: 'card mb-8', onClick: () => openFormResult(fc) },
        h('div', { class: 'row between' },
          h('div', {},
            h('div', { class: 'title-sm' }, fc.exercise),
            h('div', { class: 'sub mt-4' }, new Date(fc.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + fc.videoName),
          ),
          h('div', { class: 'badge', style: `background:${fc.score >= 8 ? 'var(--lime)' : fc.score >= 6 ? 'var(--orange)' : 'var(--red)'};color:#000` }, fc.score + '/10'),
        )
      ));
    }
  }

  const rerender = () => route('form-check');

  app.appendChild(renderShell('Form Check', 'progress', body, {
    headerLeft: h('div', { class: 'hd-btn', onClick: () => route('home') }, icon('arrow-left')),
  }));
};

function analyzeFormVideo(file) {
  // Mock "analysis" — in a real app this would call a pose estimation + LLM pipeline
  const modal = openModal(`
    <div class="text-center" style="padding:40px 0">
      <div style="color:var(--lime);display:flex;justify-content:center">${iconHTML('brain', { size: 56 })}</div>
      <div class="title-md mt-16">Analyzing your form…</div>
      <div class="sub mt-8">Checking bar path, depth, and joint angles.</div>
      <div class="progress-track mt-20" style="max-width:200px;margin:0 auto">
        <div class="progress-fill" id="formBar" style="width:0%"></div>
      </div>
    </div>
  `);
  let p = 0;
  const bar = modal.querySelector('#formBar');
  const int = setInterval(() => {
    p += 6 + Math.random() * 10;
    if (p >= 100) {
      p = 100; clearInterval(int);
      setTimeout(() => {
        closeModal();
        const result = mockFormResult(file.name);
        state.formChecks.push(result);
        saveState();
        openFormResult(result);
      }, 300);
    }
    if (bar) bar.style.width = p + '%';
  }, 200);
}

function mockFormResult(filename) {
  // Try to guess exercise from filename
  const lower = filename.toLowerCase();
  let exName = 'Squat';
  if (lower.includes('bench')) exName = 'Bench Press';
  else if (lower.includes('dead')) exName = 'Deadlift';
  else if (lower.includes('press') || lower.includes('ohp')) exName = 'Overhead Press';
  else if (lower.includes('row')) exName = 'Barbell Row';

  const ratings = {
    'Depth': Math.round(6 + Math.random() * 4),
    'Bar path': Math.round(6 + Math.random() * 4),
    'Knee tracking': Math.round(6 + Math.random() * 4),
    'Tempo': Math.round(6 + Math.random() * 4),
    'Bracing': Math.round(6 + Math.random() * 4),
  };
  const score = Math.round(Object.values(ratings).reduce((a, b) => a + b, 0) / Object.values(ratings).length);

  const notes = [];
  for (const [k, v] of Object.entries(ratings)) {
    if (v <= 6) {
      notes.push({
        area: k,
        severity: 'warn',
        note: {
          'Depth': 'Try to get deeper — aim for hip crease below knee.',
          'Bar path': 'Bar drifted forward slightly. Keep it over mid-foot.',
          'Knee tracking': 'Knees caved in on the way up. Push them out.',
          'Tempo': 'You\'re rushing the descent. 2 seconds down.',
          'Bracing': 'Take a deep belly breath and brace harder before the rep.',
        }[k]
      });
    }
  }
  if (!notes.length) notes.push({ area: 'Overall', severity: 'good', note: 'Form looks solid! Keep it up.' });

  return {
    date: todayKey(),
    exercise: exName,
    videoName: filename,
    ratings,
    score,
    notes,
  };
}

function openFormResult(fc) {
  const content = `
    <div class="row between">
      <div>
        <div class="title-lg">${fc.exercise}</div>
        <div class="sub mt-4">${new Date(fc.date).toLocaleDateString()}</div>
      </div>
      <div class="avatar-lg" style="background:${fc.score >= 8 ? 'var(--lime)' : fc.score >= 6 ? 'var(--orange)' : 'var(--red)'};color:#000">${fc.score}</div>
    </div>
    <div class="title-md mt-20 mb-12">Breakdown</div>
    ${Object.entries(fc.ratings).map(([k, v]) => `
      <div class="rating-row">
        <div style="width:110px;font-weight:600;font-size:13px">${k}</div>
        <div class="rating-bar ${v <= 5 ? 'bad' : v <= 7 ? 'warn' : ''}"><div class="rating-fill" style="width:${v * 10}%"></div></div>
        <div class="title-sm" style="width:28px;text-align:right">${v}</div>
      </div>
    `).join('')}
    <div class="title-md mt-20 mb-12">Coach notes</div>
    ${fc.notes.map(n => `
      <div class="card mb-8">
        <div class="row gap-8">
          <div style="color:${n.severity === 'good' ? 'var(--lime)' : 'var(--orange)'};flex-shrink:0;padding-top:2px">${iconHTML(n.severity === 'good' ? 'check' : 'alert-triangle', { size: 18, stroke: 2.5 })}</div>
          <div><strong>${n.area}</strong><div class="sub mt-4">${n.note}</div></div>
        </div>
      </div>
    `).join('')}
  `;
  openModal(content);
}

/* ========================================================
   SCREEN: Cal AI — food tracker prototype
   Photo of food → mock AI estimates calories + macros
   ======================================================== */
// Local food DB used by the prototype "AI" — picks the closest match
const CAL_AI_DB = [
  { match: ['chicken', 'breast', 'grilled chicken'], name: 'Grilled Chicken Breast (200g)', cal: 330, p: 62, c: 0, f: 7 },
  { match: ['rice', 'white rice', 'jasmine'], name: 'White Rice (1 cup cooked)', cal: 205, p: 4, c: 45, f: 0 },
  { match: ['salad', 'caesar', 'greens'], name: 'Mixed Salad', cal: 180, p: 6, c: 12, f: 11 },
  { match: ['pasta', 'spaghetti', 'noodles'], name: 'Pasta with Tomato Sauce', cal: 420, p: 14, c: 78, f: 5 },
  { match: ['burger', 'hamburger', 'cheeseburger'], name: 'Cheeseburger', cal: 540, p: 30, c: 40, f: 28 },
  { match: ['pizza', 'slice'], name: 'Pizza (2 slices)', cal: 580, p: 24, c: 70, f: 22 },
  { match: ['eggs', 'scrambled', 'omelette'], name: 'Scrambled Eggs (3)', cal: 220, p: 19, c: 2, f: 15 },
  { match: ['oatmeal', 'oats', 'porridge'], name: 'Oatmeal w/ Banana', cal: 280, p: 8, c: 56, f: 4 },
  { match: ['protein shake', 'whey', 'shake'], name: 'Whey Protein Shake', cal: 140, p: 25, c: 6, f: 2 },
  { match: ['sandwich', 'sub', 'wrap'], name: 'Turkey Sandwich', cal: 380, p: 28, c: 42, f: 12 },
  { match: ['steak', 'beef'], name: 'Sirloin Steak (8oz)', cal: 460, p: 50, c: 0, f: 28 },
  { match: ['salmon', 'fish'], name: 'Grilled Salmon (6oz)', cal: 360, p: 42, c: 0, f: 22 },
  { match: ['banana', 'fruit'], name: 'Banana', cal: 105, p: 1, c: 27, f: 0 },
  { match: ['apple'], name: 'Apple', cal: 95, p: 0, c: 25, f: 0 },
  { match: ['greek yogurt', 'yogurt'], name: 'Greek Yogurt + Berries', cal: 180, p: 18, c: 22, f: 2 },
];
const CAL_AI_RANDOM = [
  { name: 'Mixed Plate', cal: 620, p: 38, c: 64, f: 22 },
  { name: 'Bowl Meal', cal: 540, p: 32, c: 56, f: 18 },
  { name: 'Snack Plate', cal: 280, p: 15, c: 28, f: 12 },
];

function calAITargets() {
  const u = state.user || {};
  // Rough TDEE based on goal/equip
  const base = u.gender === 'female' ? 1700 : 2200;
  const gain = u.goal === 'build' ? 400 : u.goal === 'cut' ? -400 : 0;
  const days = parseInt(u.days || 3, 10);
  const activity = days * 80;
  const cal = base + gain + activity;
  const p = Math.round((u.gender === 'female' ? 0.8 : 0.9) * (u.gender === 'female' ? 140 : 160)); // rough
  // Simpler: protein = bodyweight-ish guess, cal from above
  return {
    cal,
    protein: u.gender === 'female' ? 100 : 140,
    carbs: Math.round((cal * 0.45) / 4),
    fats: Math.round((cal * 0.25) / 9),
  };
}

function todayMeals() {
  const k = todayKey();
  return (state.meals || []).filter(m => m.date === k);
}

function mealTotals(meals) {
  return meals.reduce((acc, m) => ({
    cal: acc.cal + (m.cal || 0),
    p: acc.p + (m.p || 0),
    c: acc.c + (m.c || 0),
    f: acc.f + (m.f || 0),
  }), { cal: 0, p: 0, c: 0, f: 0 });
}

function detectFood(hint) {
  // Mock "AI" — match user-provided text or pick a random plate
  const t = (hint || '').toLowerCase();
  for (const item of CAL_AI_DB) {
    if (item.match.some(m => t.includes(m))) return { ...item };
  }
  return { ...CAL_AI_RANDOM[Math.floor(Math.random() * CAL_AI_RANDOM.length)] };
}

SCREENS.calai = () => {
  if (!state.meals) state.meals = [];

  const body = h('div', { class: 'screen-body' });

  // Pro upsell banner if not subscribed
  if (!isProActive()) {
    body.appendChild(h('div', {
      class: 'card', style: 'border-color:rgba(200,255,0,.3);background:linear-gradient(135deg,rgba(200,255,0,.07),rgba(200,255,0,.02));cursor:pointer;',
      onClick: () => openProPaywall(() => route('calai')),
    },
      h('div', { class: 'row gap-12', style: 'align-items:center' },
        h('div', { style: 'font-size:28px' }, '📸'),
        h('div', { class: 'col grow' },
          h('div', { class: 'title-sm' }, 'AI Food Scanning — Pro'),
          h('div', { class: 'sub', style: 'font-size:12px;margin-top:2px' },
            'Snap any meal for instant calorie + macro breakdown. Upgrade to unlock.'),
        ),
        h('span', { class: 'badge badge-lime', style: 'font-size:11px;flex-shrink:0' }, '⚡ PRO'),
      ),
    ));
  }
  const targets = calAITargets();
  const meals = todayMeals();
  const tot = mealTotals(meals);

  // Hero: today's totals + ring
  const calPct = Math.min(1, tot.cal / targets.cal);
  body.appendChild(h('div', { class: 'calai-hero' },
    h('div', { class: 'calai-ring' },
      h('div', { class: 'calai-ring-track' }),
      h('div', { class: 'calai-ring-fill', style: `--p:${calPct}` }),
      h('div', { class: 'calai-ring-inner' },
        h('div', { class: 'calai-ring-num' }, String(tot.cal)),
        h('div', { class: 'calai-ring-lbl' }, 'of ' + targets.cal + ' cal'),
      )
    ),
    h('div', { class: 'calai-macros' },
      macroBar('Protein', tot.p, targets.protein, 'var(--lime)'),
      macroBar('Carbs', tot.c, targets.carbs, '#ffb84d'),
      macroBar('Fats', tot.f, targets.fats, '#b179ff'),
    ),
  ));

  // Snap a meal CTA
  const fileInp = h('input', { type: 'file', accept: 'image/*', capture: 'environment', style: 'display:none' });
  fileInp.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => openCalAIScan(ev.target.result, file.name);
    reader.readAsDataURL(file);
  });

  body.appendChild(h('div', { class: 'calai-cta-row mt-20' },
    h('button', {
      class: 'btn btn-primary calai-snap-btn',
      onClick: () => { if (!isProActive()) { openProPaywall(); return; } fileInp.click(); },
    }, icon('camera', { size: 20 }), h('span', {}, 'Scan a meal')),
    fileInp,
    h('button', {
      class: 'btn calai-quick-btn',
      onClick: () => openCalAIQuickAdd(),
    }, icon('plus', { size: 18 }), h('span', {}, 'Type it')),
  ));

  // Today's meals
  body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, "Today's meals"));
  if (!meals.length) {
    body.appendChild(h('div', { class: 'empty', style: 'padding:24px 0' },
      h('div', { class: 'ico' }, icon('utensils', { size: 36 })),
      h('div', { class: 'sub' }, 'Snap your first meal to get started.'),
    ));
  } else {
    const list = h('div', { class: 'list' });
    for (const m of meals.slice().reverse()) {
      list.appendChild(h('div', { class: 'list-item calai-meal' },
        m.image
          ? h('div', { class: 'calai-meal-img' }, h('img', { src: m.image, alt: m.name }))
          : h('div', { class: 'ic' }, icon('utensils')),
        h('div', { class: 'col grow' },
          h('div', { class: 'title-sm' }, m.name),
          h('div', { class: 'dim', style: 'font-size:12px' }, `${m.cal} cal · ${m.p}p / ${m.c}c / ${m.f}f`),
        ),
        h('div', { class: 'hd-btn', onClick: () => {
          state.meals = state.meals.filter(x => x.id !== m.id);
          saveState(); route('calai');
        } }, icon('trash', { size: 16 })),
      ));
    }
    body.appendChild(list);
  }

  // Tip card
  body.appendChild(h('div', { class: 'card mt-24' },
    h('div', { class: 'row gap-12' },
      h('div', { class: 'ic-box' }, icon('bot', { size: 22 })),
      h('div', { class: 'col grow' },
        h('div', { class: 'title-sm' }, 'Coach tip'),
        h('div', { class: 'sub mt-4' },
          tot.p < targets.protein * 0.5
            ? "You're low on protein today — add a shake or eggs."
            : tot.cal < targets.cal * 0.4
              ? "Eat up. You're under your target — bulking is a 24/7 job."
              : tot.cal > targets.cal * 1.1
                ? "Slight surplus today. If cutting, dial back tomorrow."
                : "Solid macros so far. Keep stacking. 💪"),
      )
    )
  ));

  body.appendChild(h('div', { class: 'dim text-center mt-24', style: 'font-size:11px' },
    'Cal AI prototype — visual only. We\'ll wire the real API later.'));

  app.appendChild(renderShell('Cal AI', 'calai', body));
};

function macroBar(label, val, target, color) {
  const pct = Math.min(100, Math.round((val / target) * 100));
  return h('div', { class: 'calai-macro' },
    h('div', { class: 'row between' },
      h('div', { class: 'calai-macro-l' }, label),
      h('div', { class: 'dim', style: 'font-size:12px' }, `${val} / ${target}g`),
    ),
    h('div', { class: 'calai-macro-track' },
      h('div', { class: 'calai-macro-fill', style: `width:${pct}%; background:${color}` })
    ),
  );
}

async function openCalAIScan(dataUrl, filename) {
  if (!isProActive()) { openProPaywall(); return; }
  const overlay = h('div', { class: 'modal-backdrop calai-scan-back' });
  const modal = h('div', { class: 'modal calai-scan' });
  modal.appendChild(h('div', { class: 'calai-scan-img-wrap' },
    h('img', { class: 'calai-scan-img', src: dataUrl, alt: 'meal' }),
    h('div', { class: 'calai-scan-laser' }),
    h('div', { class: 'calai-scan-text' }, 'Analyzing meal…'),
  ));
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  haptic(8);

  // Try real AI analysis, fallback to local DB
  let guess;
  try {
    const resp = await fetch('/api/food', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: dataUrl }),
    });
    if (resp.ok) {
      guess = await resp.json();
    } else throw new Error('API unavailable');
  } catch (e) {
    guess = detectFood(filename || '');
  }

  overlay.remove();
  openCalAIConfirm({ ...guess, image: dataUrl });
}

function openCalAIConfirm(item) {
  const overlay = h('div', { class: 'modal-backdrop' });
  const modal = h('div', { class: 'modal' });
  modal.appendChild(h('div', { class: 'title-lg' }, 'Looks like…'));

  if (item.image) {
    modal.appendChild(h('div', { class: 'calai-meal-img lg mt-12' }, h('img', { src: item.image, alt: 'meal' })));
  }

  const nameInp = h('input', { class: 'field mt-12', value: item.name, onInput: (e) => item.name = e.target.value });
  modal.appendChild(nameInp);

  const macros = h('div', { class: 'grid-4 mt-12' },
    macroEditor('cal', 'Cal', item, 5),
    macroEditor('p', 'P', item, 1),
    macroEditor('c', 'C', item, 1),
    macroEditor('f', 'F', item, 1),
  );
  modal.appendChild(macros);

  modal.appendChild(h('div', { class: 'row gap-8 mt-20' },
    h('button', { class: 'btn btn-ghost grow', onClick: () => overlay.remove() }, 'Cancel'),
    h('button', { class: 'btn btn-primary grow', onClick: () => {
      state.meals = state.meals || [];
      state.meals.push({
        id: 'm' + Date.now(),
        date: todayKey(),
        name: item.name, cal: item.cal, p: item.p, c: item.c, f: item.f,
        image: item.image || null,
      });
      saveState();
      hapticSuccess();
      toast('Meal added');
      overlay.remove();
      route('calai');
    } }, 'Log meal'),
  ));

  overlay.appendChild(modal);
  document.body.appendChild(overlay);
}

function macroEditor(key, label, item, step) {
  const inp = h('input', {
    class: 'field calai-macro-input',
    type: 'number', value: String(item[key] || 0), step: String(step),
    onInput: (e) => item[key] = parseFloat(e.target.value) || 0,
  });
  return h('div', { class: 'col gap-4' },
    h('div', { class: 'dim text-center', style: 'font-size:11px;text-transform:uppercase;letter-spacing:.06em' }, label),
    inp,
  );
}

function openCalAIQuickAdd() {
  if (!isProActive()) { openProPaywall(); return; }
  const overlay = h('div', { class: 'modal-backdrop' });
  const modal = h('div', { class: 'modal' });
  modal.appendChild(h('div', { class: 'title-lg' }, 'Quick add'));
  modal.appendChild(h('div', { class: 'sub mt-8' }, 'Type what you ate — I\'ll guess the macros.'));

  const inp = h('input', {
    class: 'field field-lg mt-16',
    placeholder: 'e.g. chicken and rice',
  });
  modal.appendChild(inp);

  modal.appendChild(h('div', { class: 'row gap-8 mt-20' },
    h('button', { class: 'btn btn-ghost grow', onClick: () => overlay.remove() }, 'Cancel'),
    h('button', { class: 'btn btn-primary grow', onClick: async () => {
      const v = inp.value.trim();
      if (!v) return;
      let guess;
      try {
        const resp = await fetch('/api/food', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: v }),
        });
        if (resp.ok) guess = await resp.json();
        else throw new Error('API unavailable');
      } catch (e) {
        guess = detectFood(v);
      }
      overlay.remove();
      openCalAIConfirm(guess);
    } }, 'Estimate'),
  ));

  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  setTimeout(() => inp.focus(), 50);
}

/* ========================================================
   SCREEN: More / Settings
   ======================================================== */
SCREENS.more = () => {
  const body = h('div', { class: 'screen-body' });

  // User card — tap avatar to upload a profile picture
  const avatarFile = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  avatarFile.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      state.user.avatar = ev.target.result;
      saveState();
      toast('Profile picture updated');
      hapticSuccess();
      route('more');
    };
    reader.readAsDataURL(file);
  });

  const avatarEl = state.user?.avatar
    ? h('div', { class: 'avatar avatar-lg avatar-edit', onClick: () => avatarFile.click() },
        h('img', { src: state.user.avatar, alt: 'you' }),
        h('div', { class: 'avatar-edit-badge' }, icon('camera', { size: 14, color: '#000' })))
    : h('div', { class: 'avatar avatar-lg avatar-edit', onClick: () => avatarFile.click() },
        (state.user?.name?.[0] || '?').toUpperCase(),
        h('div', { class: 'avatar-edit-badge' }, icon('camera', { size: 14, color: '#000' })));

  body.appendChild(h('div', { class: 'card' },
    h('div', { class: 'row gap-16' },
      avatarEl,
      avatarFile,
      h('div', { class: 'col grow' },
        h('div', { class: 'title-lg' }, state.user?.name || 'Guest'),
        h('div', { class: 'sub mt-4' }, goalLabel(state.user?.goal) + ' · ' + experienceLabel(state.user?.experience)),
        state.auth?.email ? h('div', { class: 'dim mt-4', style: 'font-size:12px' }, state.auth.email) : null,
        h('div', { class: 'mt-8' },
          h('span', { class: 'badge badge-lime row gap-4', style: 'align-items:center;display:inline-flex' },
            String(state.streak) + ' day streak',
            icon('flame', { size: 12, filled: true, color: '#000' }))
        )
      )
    )
  ));

  // Subscription card
  const isPro = isProActive();
  const subExp = state.subscription?.expiresAt
    ? new Date(state.subscription.expiresAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null;
  body.appendChild(h('div', { class: 'card', style: isPro ? 'border-color:rgba(200,255,0,.4);background:linear-gradient(135deg,rgba(200,255,0,.06),rgba(200,255,0,.02))' : '' },
    h('div', { class: 'row gap-16', style: 'align-items:center' },
      h('div', { class: 'ic-box', style: isPro ? 'background:rgba(200,255,0,.15);color:var(--lime)' : '' },
        isPro ? '⚡' : '🔒'
      ),
      h('div', { class: 'col grow' },
        h('div', { class: 'title-sm' }, isPro ? 'Stackd Pro' : 'Free plan'),
        h('div', { class: 'dim', style: 'font-size:12px;margin-top:2px' },
          isPro
            ? (state.subscription?.plan === 'pro_annual' ? 'Annual · ' : 'Monthly · ') + (subExp ? 'Renews ' + subExp : '')
            : 'Upgrade to unlock AI Coach & Cal AI'
        ),
      ),
      isPro
        ? h('span', { class: 'badge badge-lime', style: 'font-size:11px' }, 'PRO')
        : h('button', { class: 'btn btn-primary', style: 'padding:10px 16px;font-size:13px', onClick: () => openProPaywall(() => route('more')) }, 'Upgrade'),
    ),
    isPro
      ? h('div', { class: 'mt-12', style: 'border-top:1px solid var(--border);padding-top:12px' },
          h('button', {
            class: 'btn btn-ghost', style: 'font-size:12px;padding:8px 12px;color:var(--dim)',
            onClick: () => {
              if (confirm('Cancel Pro and return to free plan?')) {
                state.subscription = { active: false, plan: null, expiresAt: null };
                saveState();
                toast('Subscription cancelled');
                route('more');
              }
            }
          }, 'Cancel subscription'),
        )
      : null,
  ));

  body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'Plan'));
  body.appendChild(h('div', { class: 'list' },
    h('div', { class: 'list-item', onClick: openPlanPicker },
      h('div', { class: 'ic' }, icon('clipboard')),
      h('div', { class: 'grow' }, 'Current: ', h('strong', {}, PLAN_TEMPLATES[state.plan]?.name || '—')),
      h('div', { class: 'arrow' }, icon('chevron-right')),
    ),
    h('div', { class: 'list-item', onClick: () => { SCREENS.quiz._state = {}; route('quiz', { step: 0 }); } },
      h('div', { class: 'ic' }, icon('pencil')),
      h('div', { class: 'grow' }, 'Retake quiz'),
      h('div', { class: 'arrow' }, icon('chevron-right')),
    ),
  ));

  body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'Integrations'));
  body.appendChild(h('div', { class: 'list' },
    h('div', { class: 'list-item' },
      h('div', { class: 'ic' }, icon('heart')),
      h('div', { class: 'col grow' },
        h('div', {}, 'Apple Health'),
        h('div', { class: 'dim', style: 'font-size:12px' }, state.settings.appleHealth ? 'Connected' : 'Not connected'),
      ),
      h('div', {
        class: 'toggle' + (state.settings.appleHealth ? ' on' : ''),
        onClick: () => { state.settings.appleHealth = !state.settings.appleHealth; saveState(); toast(state.settings.appleHealth ? 'Apple Health connected' : 'Disconnected'); route('more'); }
      }),
    ),
    h('div', { class: 'list-item' },
      h('div', { class: 'ic' }, icon('camera')),
      h('div', { class: 'col grow' },
        h('div', {}, 'Cal AI (calorie tracking)'),
        h('div', { class: 'dim', style: 'font-size:12px' }, state.settings.calAI ? 'Scanning food → macros' : 'Disabled'),
      ),
      h('div', {
        class: 'toggle' + (state.settings.calAI ? ' on' : ''),
        onClick: () => { state.settings.calAI = !state.settings.calAI; saveState(); toast(state.settings.calAI ? 'Cal AI connected' : 'Disconnected'); route('more'); }
      }),
    ),
    h('div', { class: 'list-item' },
      h('div', { class: 'ic' }, icon('smartphone')),
      h('div', { class: 'col grow' },
        h('div', {}, 'Google Fit / Fitbit'),
        h('div', { class: 'dim', style: 'font-size:12px' }, 'Not connected'),
      ),
      h('div', { class: 'toggle', onClick: () => toast('Coming soon') }),
    ),
  ));

  body.appendChild(h('div', { class: 'title-md mt-24 mb-12' }, 'App'));
  body.appendChild(h('div', { class: 'list' },
    h('div', { class: 'list-item' },
      h('div', { class: 'ic' }, icon('bell')),
      h('div', { class: 'grow' }, 'Notifications'),
      h('div', {
        class: 'toggle' + (state.settings.notifications ? ' on' : ''),
        onClick: () => { state.settings.notifications = !state.settings.notifications; saveState(); route('more'); }
      }),
    ),
    h('div', { class: 'list-item' },
      h('div', { class: 'ic' }, icon('zap')),
      h('div', { class: 'col grow' },
        h('div', {}, 'Haptics'),
        h('div', { class: 'dim', style: 'font-size:12px' }, 'Vibrate on tap (Android)'),
      ),
      h('div', {
        class: 'toggle' + (state.settings.haptics !== false ? ' on' : ''),
        onClick: () => { state.settings.haptics = state.settings.haptics === false; saveState(); if (state.settings.haptics) haptic(12); route('more'); }
      }),
    ),
    h('div', { class: 'list-item', onClick: () => openModal(`
      <div class="title-lg">About Stackd</div>
      <div class="sub mt-12">Built for teens and beginner lifters who want to get stronger without the confusion.</div>
      <div class="mt-20"><strong>v0.1.0</strong></div>
      <div class="sub mt-8">Built with grit, iron, and sweat.</div>
    `) },
      h('div', { class: 'ic' }, icon('info')),
      h('div', { class: 'grow' }, 'About'),
      h('div', { class: 'arrow' }, icon('chevron-right')),
    ),
    h('div', { class: 'list-item', onClick: () => {
      if (confirm('Log out? Your data stays on this device.')) {
        state.auth = { email: null, loggedIn: false, provider: null };
        saveState();
        route('splash');
      }
    } },
      h('div', { class: 'ic' }, icon('arrow-left')),
      h('div', { class: 'grow' }, 'Log out'),
    ),
    h('div', { class: 'list-item', onClick: () => { if (confirm('Reset all data? This cannot be undone.')) resetState(); } },
      h('div', { class: 'ic', style: 'color:var(--red)' }, icon('trash')),
      h('div', { class: 'grow', style: 'color:var(--red)' }, 'Reset all data'),
    ),
  ));

  body.appendChild(h('div', { class: 'dim text-center mt-32', style: 'font-size:11px' },
    'stackd · v0.1.0',
  ));

  app.appendChild(renderShell('More', 'more', body));
};

/* ========================================================
   Boot
   ======================================================== */
(function boot() {
  if (!state.auth.loggedIn) route('splash');
  else if (!state.onboarded) route('quiz', { step: 0 });
  else route('home');
})();
