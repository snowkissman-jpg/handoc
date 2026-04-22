import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    onAuthStateChanged, 
    signOut 
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

// TODO: 아래 설정을 본인의 Firebase 프로젝트 설정으로 교체하세요.
const firebaseConfig = {
    apiKey: "AIzaSyD6EPsTM-QxcXNs9BhMX7Vo6nDOMH_xikk",
    authDomain: "handdoc-b22e4.firebaseapp.com",
    projectId: "handdoc-b22e4",
    storageBucket: "handdoc-b22e4.firebasestorage.app",
    messagingSenderId: "528751561775",
    appId: "1:528751561775:web:febfc15118a95d904ccada",
    measurementId: "G-ZLPMG7L24C"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// DOM 요소
const authOverlay = document.getElementById('auth-overlay');
const settingsAside = document.getElementById('settings');
const chatContainer = document.getElementById('chat-container');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const authError = document.getElementById('auth-error');
const userEmailDisplay = document.getElementById('user-email-display');
const logoutBtn = document.getElementById('logout-btn');

const showSignup = document.getElementById('show-signup');
const showLogin = document.getElementById('show-login');

// 화면 전환 함수
showSignup.onclick = (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    authError.innerText = '';
};

showLogin.onclick = (e) => {
    e.preventDefault();
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    authError.innerText = '';
};

// 인증 상태 감지
onAuthStateChanged(auth, (user) => {
    if (user) {
        // 로그인 상태
        authOverlay.classList.add('hidden');
        settingsAside.classList.remove('hidden');
        chatContainer.classList.remove('hidden');
        userEmailDisplay.innerText = user.email;
        lucide.createIcons();
    } else {
        // 로그아웃 상태
        authOverlay.classList.remove('hidden');
        settingsAside.classList.add('hidden');
        chatContainer.classList.add('hidden');
    }
});

// 회원가입
signupForm.onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    try {
        await createUserWithEmailAndPassword(auth, email, password);
    } catch (error) {
        authError.innerText = `회원가입 실패: ${error.message}`;
    }
};

// 로그인
loginForm.onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        authError.innerText = `로그인 실패: ${error.message}`;
    }
};

// 로그아웃
logoutBtn.onclick = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("로그아웃 실패:", error);
    }
};

export { auth };
