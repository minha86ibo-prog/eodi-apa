// ================================
// firebase.js — 어디아파? Firebase 설정 & 초기화
// ================================
// 🔧 사용 방법:
// 1. https://console.firebase.google.com → 프로젝트 선택
// 2. 프로젝트 설정 → 내 앱 → SDK 설정 및 구성 → "구성" 선택
// 3. 아래 FIREBASE_CONFIG 에 값 붙여넣기
// ================================

const FIREBASE_CONFIG = {
  apiKey:            "여기에_apiKey_값",            // Firebase Console에서 복사
  authDomain:        "여기에_authDomain_값",         // ex) xxx.firebaseapp.com
  projectId:         "여기에_projectId_값",           // ex) my-project-12345
  storageBucket:     "여기에_storageBucket_값",       // ex) xxx.appspot.com
  messagingSenderId: "여기에_messagingSenderId_값",   // 숫자
  appId:             "여기에_appId_값"               // 1:xxx:web:xxx
};

// Firebase 초기화
let _app, _auth, _db;

const FIREBASE_READY = (function () {
  if (!FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey.startsWith("여기에")) {
    console.warn("⚠️ Firebase 설정이 필요합니다. firebase.js의 FIREBASE_CONFIG에 실제 값을 입력해주세요.");
    return false;
  }
  try {
    _app  = firebase.initializeApp(FIREBASE_CONFIG);
    _auth = firebase.auth();
    _db   = firebase.firestore();
    console.log("✅ Firebase 초기화 완료");
    return true;
  } catch (err) {
    console.error("Firebase 초기화 실패:", err);
    return false;
  }
})();

// ================================
// Firestore 보안 규칙 (Firebase Console에서 설정)
// ================================
/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // 유저 프로필
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // 증상 기록
    match /symptom_records/{recordId} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
*/
