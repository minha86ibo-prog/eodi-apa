// ================================
// app.js — 어디아파? 통합 앱 로직
// (firebase.js와 별도로 동작, index.html 인라인 스크립트 불필요)
// ================================

// ============ [1] 앱 상태 ============
const state = {
  currentScreen:    'splash',
  selectedBody:     null,
  selectedSymptom:  null,
  selectedDuration: null,
  painLevel:        5,
  user:             null
};

// ============ [2] 화면 전환 ============
const SCREEN_MAP = {
  'splash':          'screen-splash',
  'home':            'screen-home',
  'body-select':     'screen-body-select',
  'symptom-check':   'screen-symptom-check',
  'ai-loading':      'screen-ai-loading',
  'ai-result':       'screen-ai-result',
  'nearby':          'screen-nearby',
  'hospital-detail': 'screen-hospital-detail',
  'mypage':          'screen-mypage',
  'login':           'screen-login',
  'register':        'screen-register',
  'search':          'screen-search'
};

function navigate(target) {
  const prev = document.querySelector('.screen.active');
  const next = document.getElementById(SCREEN_MAP[target]);
  if (!next || prev === next) return;

  if (prev) { prev.classList.remove('active'); prev.style.display = 'none'; }
  next.style.display = 'flex';
  next.offsetHeight; // reflow for transition
  next.classList.add('active');
  state.currentScreen = target;

  if (target === 'home') updateHomeDate();
}

// ============ [3] 홈 화면 ============
function updateHomeDate() {
  const el = document.getElementById('home-date');
  if (!el) return;
  const now  = new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  el.textContent = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 (${days[now.getDay()]})`;
}

function toggleMenu() { alert('메뉴는 준비 중입니다.'); }

function quickSearch(term) {
  navigate('search');
  setTimeout(() => {
    const el = document.getElementById('main-search-input');
    if (el) { el.value = term; el.focus(); }
  }, 100);
}

function clearHistory() { alert('검색 기록이 삭제되었습니다.'); }
function startDiagnosis(keyword) {
  if (keyword && keyword.includes('등')) {
    localStorage.setItem('preSelectBody', '등');
  } else {
    localStorage.removeItem('preSelectBody');
  }
  navigate('body-select');
  checkPreSelectBody();
}

function checkPreSelectBody() {
  const part = localStorage.getItem('preSelectBody');
  if (part) {
    const card = document.querySelector(`.body-card[data-part="${part}"]`);
    if (card) selectBodyPart(card);
  }
}

// ============ [4] 신체 부위 선택 ============
function selectBodyPart(el) {
  document.querySelectorAll('.body-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  state.selectedBody = el.dataset.part;

  const btn = document.getElementById('btn-next-body');
  if (btn) { btn.disabled = false; btn.style.opacity = '1'; }

  const tag = document.getElementById('symptom-body-tag');
  if (tag) tag.textContent = state.selectedBody + ' 선택됨';
}

// ============ [5] 증상 선택 ============
// CSS 정의: .symptom-btn.selected (active 아님)
function selectSymptom(el) {
  document.querySelectorAll('.symptom-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  state.selectedSymptom = el.dataset.val;
}

// CSS 정의: .duration-btn.selected
function selectDuration(el) {
  document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  state.selectedDuration = el.dataset.val;
}

function updatePain(val) {
  state.painLevel = parseInt(val);
  const display = document.getElementById('pain-display');
  if (display) display.textContent = val;
  const slider = document.getElementById('pain-slider');
  if (slider) {
    const pct = ((val - 1) / 9 * 100).toFixed(1);
    slider.style.background = `linear-gradient(to right, var(--primary) ${pct}%, var(--border) ${pct}%)`;
  }
}

// ============ [6] AI 분석 로딩 ============
function startAnalysis() {
  navigate('ai-loading');
  runLoadingAnimation();
}

function runLoadingAnimation() {
  const steps   = ['증상 패턴 분석 중...', '의료 데이터베이스 검색 중...', '진료과 추천 생성 중...'];
  const offsets = [553, 370, 185, 0];
  let current = 0;

  const ring   = document.getElementById('ring-progress');
  const stepEl = document.getElementById('loading-step');

  // 체크 아이콘 초기화
  [1, 2, 3].forEach(i => {
    const check = document.getElementById('check-' + i);
    if (check) {
      check.querySelector('.check-icon').innerHTML =
        `<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="#9CA3AF" stroke-width="1.5"/></svg>`;
      check.style.color = '';
    }
  });

  const tick = setInterval(() => {
    if (current >= 3) {
      clearInterval(tick);
      generateResult();
      navigate('ai-result');
      return;
    }
    const check = document.getElementById('check-' + (current + 1));
    if (check) {
      check.querySelector('.check-icon').innerHTML =
        `<svg viewBox="0 0 20 20" fill="none">
           <circle cx="10" cy="10" r="9" fill="#009688"/>
           <path d="M6 10l3 3 5-5" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
         </svg>`;
      check.style.color = '#006D62';
    }
    if (ring)   ring.setAttribute('stroke-dashoffset', offsets[current + 1]);
    if (stepEl) stepEl.textContent = steps[current];
    current++;
  }, 1000);
}

// ============ [7] AI 결과 생성 ============
const DEPT_MAP = {
  '머리':   [['신경과',     94, ['두통', '편두통', '현기증']],     ['신경외과',    72, ['뇌졸중 의심']], ['가정의학과',   55, ['일반 두통']]],
  '목':     [['이비인후과', 90, ['목 통증', '인후염']],             ['내과',        70, ['발열 동반']],  ['가정의학과',   50, ['가벼운 통증']]],
  '가슴':   [['심장내과',   92, ['흉통', '두근거림']],              ['내과',        80, ['역류성 식도염']], ['호흡기내과', 65, ['기침 동반']]],
  '복부':   [['내과',       96, ['복통', '소화불량']],              ['외과',        74, ['급성 통증']],  ['가정의학과',   58, ['가벼운 복통']]],
  '등':     [['정형외과',   88, ['허리통증', '디스크']],            ['신경외과',    75, ['방사통']],     ['재활의학과',   60, ['만성통증']]],
  '어깨':   [['정형외과',   91, ['어깨통증', '회전근개']],          ['재활의학과',  72, ['재활 필요']],  ['류마티스내과', 55, ['관절염 의심']]],
  '팔/손':  [['정형외과',   87, ['골절', '염좌']],                  ['재활의학과',  70, ['손 저림']],    ['신경과',       58, ['신경 이상']]],
  '다리/발':[['정형외과',   90, ['무릎 통증', '발목']],             ['재활의학과',  73, ['보행 불편']], ['혈관외과',     55, ['부종']]]
};

function generateResult() {
  const body  = state.selectedBody || '복부';
  const depts = DEPT_MAP[body] || DEPT_MAP['복부'];

  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setText('result-dept-1',  depts[0][0]);
  setText('result-score-1', '적합도 ' + depts[0][1] + '%');
  const tagsEl = document.getElementById('result-tags-1');
  if (tagsEl) tagsEl.innerHTML = depts[0][2].map(t => `<span class="tag">${t}</span>`).join('');
  setText('result-dept-2',  depts[1][0]);
  setText('result-score-2', '적합도 ' + depts[1][1] + '%');
  setText('result-dept-3',  depts[2][0]);
  setText('result-score-3', '적합도 ' + depts[2][1] + '%');

  const symptom  = state.selectedSymptom  || '불편함';
  const duration = state.selectedDuration || '잠시';
  const pain     = state.painLevel;
  const adviceEl = document.getElementById('ai-advice-text');
  if (adviceEl) {
    adviceEl.innerHTML =
      `<p>선택하신 <strong>"${body}"</strong> 부위의 <strong>"${symptom}"</strong> 증상(${duration}, 강도 ${pain}/10)을 분석했습니다.</p>
       <p>가장 먼저 <strong>${depts[0][0]}</strong> 전문의의 진료를 권장드립니다. 증상이 심화되거나 지속되면 반드시 내원하세요.</p>`;
  }

  // Firebase Firestore에 저장 (로그인 상태일 때만)
  if (typeof FIREBASE_READY !== 'undefined' && FIREBASE_READY && typeof _auth !== 'undefined' && _auth.currentUser) {
    _db.collection('symptom_records').add({
      userId:      _auth.currentUser.uid,
      bodyPart:    body,
      symptomType: symptom,
      duration:    duration,
      painLevel:   pain,
      results:     depts.map(d => ({ dept: d[0], score: d[1] })),
      createdAt:   firebase.firestore.FieldValue.serverTimestamp()
    }).then(ref => console.log('✅ 증상 기록 저장:', ref.id))
      .catch(err => console.error('증상 기록 저장 실패:', err));
  }
}

// ============ [8] 검색 ============
function handleSearch(e) {
  if (e.key === 'Enter') {
    const val = e.target.value.trim();
    if (val) startDiagnosis(val);
  }
}
function clearSearch() {
  const el = document.getElementById('main-search-input');
  if (el) { el.value = ''; el.focus(); }
}
function setSearch(term) {
  const el = document.getElementById('main-search-input');
  if (el) { el.value = term; el.focus(); }
}

// ============ [9] 즐겨찾기 ============
function toggleFavorite(btn) {
  btn.classList.toggle('active');
  const isFav = btn.classList.contains('active');
  alert(isFav ? '즐겨찾기에 추가되었습니다. ❤️' : '즐겨찾기에서 제거되었습니다.');
  if (typeof FIREBASE_READY !== 'undefined' && FIREBASE_READY && _auth && _auth.currentUser) {
    _db.collection('users').doc(_auth.currentUser.uid).update({
      favoriteHospitals: isFav
        ? firebase.firestore.FieldValue.arrayUnion('hospital_1')
        : firebase.firestore.FieldValue.arrayRemove('hospital_1')
    }).catch(err => console.error('즐겨찾기 업데이트 실패:', err));
  }
}

// ============ [10] 인증 ============
function doLogin() {
  const email = document.getElementById('login-email')?.value?.trim();
  const pw    = document.getElementById('login-pw')?.value;
  if (!email || !pw) { alert('이메일과 비밀번호를 입력해주세요.'); return; }

  if (typeof FIREBASE_READY !== 'undefined' && FIREBASE_READY) {
    _auth.signInWithEmailAndPassword(email, pw)
      .then(uc => { state.user = uc.user; updateProfile(uc.user); navigate('home'); })
      .catch(err => alert('로그인 실패: ' + getAuthError(err.code)));
  } else {
    // Firebase 미설정 시 데모 로그인
    const demo = { email, displayName: email.split('@')[0] };
    state.user = demo;
    updateProfile(demo);
    navigate('home');
  }
}

function doRegister() {
  const email = document.getElementById('reg-email')?.value?.trim();
  const pw    = document.getElementById('reg-pw')?.value;
  const name  = document.getElementById('reg-name')?.value?.trim();
  if (!email || !pw || !name) { alert('필수 항목을 모두 입력해주세요.'); return; }
  if (pw.length < 8)          { alert('비밀번호는 8자 이상이어야 합니다.'); return; }
  if (!document.getElementById('agree-1')?.checked || !document.getElementById('agree-2')?.checked) {
    alert('필수 약관에 동의해주세요.'); return;
  }

  if (typeof FIREBASE_READY !== 'undefined' && FIREBASE_READY) {
    _auth.createUserWithEmailAndPassword(email, pw)
      .then(uc => uc.user.updateProfile({ displayName: name }).then(() => {
        state.user = uc.user;
        if (_db) {
          _db.collection('users').doc(uc.user.uid).set({
            displayName: name,
            email,
            createdAt:       firebase.firestore.FieldValue.serverTimestamp(),
            symptomHistory:  []
          }).catch(err => console.error('유저 프로필 저장 실패:', err));
        }
        updateProfile({ email, displayName: name });
        navigate('home');
        alert(`${name}님, 환영합니다! 🎉`);
      }))
      .catch(err => alert('회원가입 실패: ' + getAuthError(err.code)));
  } else {
    // 데모 회원가입
    const demo = { email, displayName: name };
    state.user = demo;
    updateProfile(demo);
    navigate('home');
    alert(`${name}님, 환영합니다! 🎉`);
  }
}

function doSocialLogin(provider) { alert(provider + ' 소셜 로그인은 준비 중입니다.'); }

function updateProfile(user) {
  const name    = user.displayName || (user.email ? user.email.split('@')[0] : '사용자');
  const email   = user.email || '';
  const nameEl  = document.getElementById('profile-name');
  const emailEl = document.getElementById('profile-email');
  if (nameEl)  nameEl.textContent  = name;
  if (emailEl) emailEl.textContent = email;
  const editBtn = document.querySelector('.profile-edit-btn');
  if (editBtn) {
    editBtn.textContent = '편집';
    editBtn.onclick = () => alert('프로필 편집은 준비 중입니다.');
  }
}

function getAuthError(code) {
  const map = {
    'auth/user-not-found':        '등록되지 않은 이메일입니다.',
    'auth/wrong-password':        '비밀번호가 올바르지 않습니다.',
    'auth/email-already-in-use':  '이미 사용 중인 이메일입니다.',
    'auth/weak-password':         '비밀번호는 6자 이상이어야 합니다.',
    'auth/invalid-email':         '올바른 이메일 형식이 아닙니다.',
    'auth/too-many-requests':     '잠시 후 다시 시도해주세요.',
    'auth/network-request-failed':'네트워크 연결을 확인해주세요.'
  };
  return map[code] || '오류가 발생했습니다. 다시 시도해주세요.';
}

// ============ [11] 회원가입 UI ============
function selectGender(g) {
  document.getElementById('gender-male')?.classList.toggle('active', g === 'male');
  document.getElementById('gender-female')?.classList.toggle('active', g === 'female');
}

function toggleAllAgree(el) {
  ['agree-1', 'agree-2', 'agree-3'].forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = el.checked;
  });
}

// ============ [12] 앱 초기화 ============
document.addEventListener('DOMContentLoaded', () => {
  updateHomeDate();
  updatePain(5);
  checkPreSelectBody();

  // 필터 칩 UI
  document.querySelectorAll('.filter-chips .filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.filter-chips').querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
  document.querySelectorAll('.view-toggle .toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.view-toggle').querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Firebase 인증 상태 감지
  if (typeof FIREBASE_READY !== 'undefined' && FIREBASE_READY && typeof _auth !== 'undefined') {
    _auth.onAuthStateChanged(user => {
      if (user) { state.user = user; updateProfile(user); }
    });
  }

  // 스플래시 → 홈 자동 이동 (3초)
  setTimeout(() => {
    if (state.currentScreen === 'splash') navigate('home');
  }, 3000);
});
