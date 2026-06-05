# 어디아파? 🏥

> 증상으로 찾는 병원 — AI 기반 진료과 추천 앱

Figma 디자인: `3PviAqHlAFnv266d9TK5Uk`

---

## 📱 화면 구성

| 화면 | 설명 |
|------|------|
| 01. 스플래시 | 앱 시작 화면 |
| 02. 홈/검색 | 증상 검색, 추천 키워드 |
| 03. 신체부위 선택 | 8개 부위 그리드 선택 |
| 04. 증상 상세 | 증상 유형, 기간, 통증 강도 |
| 05. AI 분석 | 로딩 애니메이션 |
| 06. AI 결과 | 진료과 순위 추천 |
| 07. 주변 병원 | 지도 + 병원 목록 |
| 08. 병원 상세 | 진료시간, 주소, 전화 |
| 09. 마이페이지 | 프로필, 기록, 설정 |
| 10. 로그인 | 이메일/소셜 로그인 |
| 11. 회원가입 | 회원 정보 등록 |

---

## 🚀 로컬 실행

```bash
# 바로 브라우저에서 열기
open index.html

# 또는 로컬 서버 실행
npx serve .
# http://localhost:3000
```

---

## 🔥 Firebase 설정

### 1단계: Firebase 프로젝트 생성
1. [Firebase Console](https://console.firebase.google.com) 접속
2. **새 프로젝트 만들기** 클릭
3. 프로젝트 이름: `where-does-it-hurt`
4. Google Analytics: 원하는 대로 설정

### 2단계: 웹 앱 등록
1. 프로젝트 홈 → **웹 앱 추가** (</> 아이콘)
2. 앱 닉네임: `어디아파-web`
3. Firebase SDK 설정 코드를 복사

### 3단계: firebase.js 수정
`js/firebase.js` 파일의 `firebaseConfig` 수정:

```javascript
const firebaseConfig = {
  apiKey: "실제-API-키",
  authDomain: "프로젝트ID.firebaseapp.com",
  projectId: "실제-프로젝트-ID",
  storageBucket: "프로젝트ID.appspot.com",
  messagingSenderId: "실제-발신자-ID",
  appId: "실제-앱-ID"
};
```

### 4단계: Authentication 활성화
1. Firebase Console → **Authentication** → **시작하기**
2. **이메일/비밀번호** → 사용 설정 ✅

### 5단계: Firestore 데이터베이스 생성
1. Firebase Console → **Firestore Database** → **데이터베이스 만들기**
2. 프로덕션 모드 선택 → 지역: `asia-northeast3 (서울)`

### 6단계: Firestore 보안 규칙 설정
Firebase Console → **Firestore Database** → **규칙** 탭에 붙여넣기:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /symptom_records/{recordId} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    match /search_history/{histId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

---

## 📂 Firebase 데이터 구조

```
Firestore
├── users/
│   └── {userId}
│       ├── displayName: string
│       ├── email: string
│       ├── gender: string
│       ├── createdAt: timestamp
│       └── favoriteHospitals: array
│
├── symptom_records/
│   └── {recordId}
│       ├── userId: string
│       ├── bodyPart: string         // 복부, 머리, 등...
│       ├── symptomType: string      // 타는 듯한, 찌르는 듯한...
│       ├── duration: string         // 오늘, 2~3일, 1주일 이상
│       ├── painLevel: number        // 1~10
│       ├── extraSymptoms: string
│       ├── results: array           // [{dept, score}]
│       └── createdAt: timestamp
│
└── search_history/
    └── {histId}
        ├── userId: string
        ├── term: string
        └── createdAt: timestamp
```

---

## 🌐 Vercel 배포

### 방법 1: GitHub 연동 자동 배포 (권장)
```bash
# 1. GitHub 레포지토리 생성
git init
git add .
git commit -m "feat: 어디아파? 초기 배포"
git remote add origin https://github.com/YOUR_USERNAME/where-does-it-hurt.git
git push -u origin main

# 2. Vercel 연동
# https://vercel.com → GitHub 로그인 → Import Repository 선택
# → 프레임워크: Other → Deploy 클릭
```

### 방법 2: Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## 🛠 기술 스택

| 구분 | 기술 |
|------|------|
| 프론트엔드 | HTML5, CSS3, Vanilla JavaScript (SPA) |
| 폰트 | Noto Sans KR (Google Fonts) |
| 백엔드/DB | Firebase Firestore |
| 인증 | Firebase Authentication |
| 배포 | Vercel (Static Hosting) |
| 디자인 | Figma (3PviAqHlAFnv266d9TK5Uk) |

---

## 📋 개발 로드맵

- [ ] 실제 병원 API 연동 (건강보험심사평가원 API)
- [ ] 카카오맵/네이버맵 실제 지도 연동
- [ ] 카카오 소셜 로그인
- [ ] 네이버 소셜 로그인
- [ ] 병원 예약 시스템
- [ ] 푸시 알림 (Firebase Cloud Messaging)
- [ ] PWA (Progressive Web App) 적용

---

## 👩‍💻 제작

신민하(Shin MinHa), SINCE 2026.04  
Korea Art Tech Studio
