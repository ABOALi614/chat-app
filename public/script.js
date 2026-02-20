const socket = io();
let mediaRecorder;
let audioChunks = [];

// دالة الدخول بالباسورد
function join() {
    const pass = document.getElementById('pass-input').value;
    socket.emit('join-room', pass);
}

socket.on('auth-success', () => {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('chat-screen').classList.remove('hidden');
});

socket.on('auth-error', (msg) => {
    document.getElementById('error-msg').innerText = msg;
});

// إرسال رسالة نصية
document.getElementById('send-btn').onclick = () => {
    const msg = document.getElementById('msg-input').value;
    if (msg) {
        socket.emit('chat-message', { type: 'text', content: msg });
        document.getElementById('msg-input').value = '';
    }
};

// استقبال الرسايل (نص أو صوت) وعرضها
socket.on('chat-message', (data) => {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'msg';

    if (data.type === 'text') {
        msgDiv.innerText = data.content;
    } else if (data.type === 'audio') {
        const audio = document.createElement('audio');
        audio.src = data.content;
        audio.controls = true;
        msgDiv.appendChild(audio);
    }

    document.getElementById('messages').appendChild(msgDiv);
    document.getElementById('messages').scrollTop = document.getElementById('messages').scrollHeight;
});

// كود تسجيل الريكورد (الميكروفون)
const recordBtn = document.getElementById('record-btn');

recordBtn.onclick = async () => {
    if (!mediaRecorder || mediaRecorder.state === "inactive") {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];

        mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = () => {
                socket.emit('chat-message', { type: 'audio', content: reader.result });
            };
        };

        mediaRecorder.start();
        recordBtn.innerText = "🛑"; // Chagne Valed      
    } else {
        mediaRecorder.stop();
        recordBtn.innerText = "🎤";
    }
};