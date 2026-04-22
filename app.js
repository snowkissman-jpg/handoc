// DOM 요소
const chatWindow = document.getElementById('chat-window');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const apiKeyInput = document.getElementById('api-key');
const saveKeyBtn = document.getElementById('save-key-btn');

let apiKey = localStorage.getItem('medi_ai_key') || '';
if (apiKey) apiKeyInput.value = apiKey;

// 시스템 프롬프트 설정
const SYSTEM_PROMPT = `당신은 전문적인 의료 보조 AI인 'MediAI'입니다. 
사용자가 입력한 증상을 바탕으로 가능성이 있는 질병이나 상태를 분석하여 제공하세요. 
답변 시 다음 규칙을 반드시 지키세요:
1. 전문적이고 친절한 어조를 유지하세요.
2. 분석 결과 끝에는 반드시 "이 결과는 AI의 분석일 뿐이며, 정확한 진단을 위해서는 반드시 가까운 병원을 방문하여 전문의의 진료를 받으시기 바랍니다."라는 문구를 포함하세요.
3. 증상이 심각해 보일 경우(호흡 곤란, 가슴 통증 등) 즉시 응급실로 가라고 안내하세요.
4. 답변은 가독성 좋게 글머리 기호 등을 사용하여 정리하세요.`;

// 메시지 추가 함수
function addMessage(type, content) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}`;
    
    const icon = type === 'ai' ? 'bot' : 'user';
    
    msgDiv.innerHTML = `
        <div class="avatar"><i data-lucide="${icon}"></i></div>
        <div class="text">${content}</div>
    `;
    
    chatWindow.appendChild(msgDiv);
    if (window.lucide) lucide.createIcons();
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return msgDiv;
}

// 타이핑 중 표시
function showTyping() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai typing-indicator';
    typingDiv.innerHTML = `
        <div class="avatar"><i data-lucide="bot"></i></div>
        <div class="text">
            <div class="typing">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    chatWindow.appendChild(typingDiv);
    if (window.lucide) lucide.createIcons();
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return typingDiv;
}

// Gemini API 호출 함수
async function fetchGeminiResponse(prompt) {
    if (!apiKey) {
        alert('API 키를 먼저 입력하고 저장해 주세요!');
        return null;
    }

    const MODEL_NAME = "gemini-3-flash"; 

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: `${SYSTEM_PROMPT}\n\n사용자 입력 증상: ${prompt}` }]
                }]
            })
        });

        const data = await response.json();
        if (data.error) {
            console.error('API Error Details:', data.error);
            return `API 오류 발생: ${data.error.message} (코드: ${data.error.code})`;
        }
        if (!data.candidates || data.candidates.length === 0) {
            return "AI가 응답을 생성하지 못했습니다. 질문을 조금 더 구체적으로 입력해 보세요.";
        }
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error('API Error:', error);
        return `오류가 발생했습니다: ${error.message}`;
    }
}

// 이벤트 리스너
saveKeyBtn.addEventListener('click', () => {
    apiKey = apiKeyInput.value.trim();
    localStorage.setItem('medi_ai_key', apiKey);
    alert('API 키가 저장되었습니다.');
});

async function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage('user', text);
    userInput.value = '';
    userInput.style.height = 'auto';

    const typingIndicator = showTyping();
    const aiResponse = await fetchGeminiResponse(text);
    
    chatWindow.removeChild(typingIndicator);
    if (aiResponse) {
        addMessage('ai', aiResponse);
    }
}

sendBtn.addEventListener('click', handleSend);

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
});

userInput.addEventListener('input', () => {
    userInput.style.height = 'auto';
    userInput.style.height = userInput.scrollHeight + 'px';
});
