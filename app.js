import { db } from './firebase-config.js';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

// DOM Elements
const usernameInput = document.getElementById('usernameInput');
const colorOptions = document.querySelectorAll('.color-option');
const chatWindow = document.getElementById('chatWindow');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const quickBtns = document.querySelectorAll('.quick-btn');

// State
let selectedColor = '#ffffff'; // Default

// --- 1. LOCAL STORAGE & INITIALIZATION ---

// Load saved data
const savedName = localStorage.getItem('chat_username');
const savedColor = localStorage.getItem('chat_color');

if (savedName) usernameInput.value = savedName;
if (savedColor) {
    selectedColor = savedColor;
    updateColorSelection(selectedColor);
} else {
    // Select first color by default if nothing saved
    updateColorSelection(selectedColor);
}

// Save name on change
usernameInput.addEventListener('input', (e) => {
    localStorage.setItem('chat_username', e.target.value);
});

// Color selection logic
colorOptions.forEach(option => {
    option.addEventListener('click', () => {
        const color = option.getAttribute('data-color');
        selectedColor = color;
        localStorage.setItem('chat_color', color);
        updateColorSelection(color);
    });
});

function updateColorSelection(activeColor) {
    colorOptions.forEach(opt => {
        if (opt.getAttribute('data-color') === activeColor) {
            opt.classList.add('selected');
        } else {
            opt.classList.remove('selected');
        }
    });
}

// --- 2. QUICK BUTTONS ---

quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const textToAdd = btn.textContent;
        const currentText = messageInput.value;

        // Если поле не пустое и не заканчивается пробелом, добавляем пробел
        if (currentText.length > 0 && !currentText.endsWith(' ')) {
            messageInput.value += ' ' + textToAdd;
        } else {
            messageInput.value += textToAdd;
        }

        messageInput.focus();
    });
});

// --- 3. FIREBASE CHAT LOGIC ---

// Send Message
async function sendMessage() {
    const text = messageInput.value.trim();
    const username = usernameInput.value.trim() || 'Аноним';

    if (!text) return;

    try {
        messageInput.disabled = true;
        await addDoc(collection(db, "chat_messages"), {
            text: text,
            user: username,
            color: selectedColor,
            timestamp: serverTimestamp()
        });
        messageInput.value = '';
    } catch (e) {
        console.error("Error sending message:", e);
        alert("Ошибка отправки сообщения (проверьте интернет)");
    } finally {
        messageInput.disabled = false;
        messageInput.focus();
    }
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Read Messages
const q = query(collection(db, "chat_messages"), orderBy("timestamp", "asc"));

onSnapshot(q, (snapshot) => {
    chatWindow.innerHTML = '';

    snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = docSnap.id;
        const el = document.createElement('div');
        el.className = 'message-bubble';

        el.style.backgroundColor = data.color || '#fff';

        const isDark = data.color === '#808080' || data.color === '#000000';
        el.style.color = isDark ? '#fff' : '#000';

        // Форматирование времени
        let timeStr = "";
        if (data.timestamp) {
            const date = data.timestamp.toDate();
            timeStr = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        }

        el.innerHTML = `
            <button class="delete-ctx-btn" data-id="${id}">×</button>
            <div class="message-header">
                <span class="message-author">${escapeHtml(data.user)}</span>
                <span class="message-time">${timeStr}</span>
            </div>
            <div class="message-content">${escapeHtml(data.text)}</div>
        `;

        chatWindow.appendChild(el);
    });

    chatWindow.scrollTop = chatWindow.scrollHeight;

    if (snapshot.empty) {
        chatWindow.innerHTML = '<div class="loading">Нет сообщений. Напишите первое!</div>';
    }
});

// Удаление сообщения
chatWindow.addEventListener('click', async (e) => {
    if (e.target.classList.contains('delete-ctx-btn')) {
        e.stopPropagation(); // Чтобы не триггерить другие клики если будут
        const id = e.target.getAttribute('data-id');

        if (confirm("Вотафа, вы уверены что хотите удалить, Шнене, пэ-пэ")) {
            try {
                await deleteDoc(doc(db, "chat_messages", id));
            } catch (err) {
                console.error("Ошибка удаления:", err);
                alert("Не удалось удалить (возможно нет прав или ошибка сети).");
            }
        }
    }
});

function escapeHtml(text) {
    if (!text) return text;
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
