const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const ROOM_PASSWORD = "Ahmed 2026"; // The Password

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    console.log('مستخدم جديد اتصل');

    // التحقق من الباسورد
    socket.on('join-room', (pass) => {
        if (pass === ROOM_PASSWORD) {
            socket.join('main-room');
            socket.emit('auth-success');
        } else {
            socket.emit('auth-error', 'الباسورد غلط يا صاحبي!');
        }
    });

    // استقبال وإرسال الرسايل والريكوردات
    socket.on('chat-message', (data) => {
        io.to('main-room').emit('chat-message', data);
    });

    socket.on('disconnect', () => {
        console.log('مستخدم فصل الاتصال');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});