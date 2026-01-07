import { db } from './firebase-config.js';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const noteInput = document.getElementById('noteInput');
const scoreInput = document.getElementById('scoreInput');
const statusInput = document.getElementById('statusInput');
const sendBtn = document.getElementById('sendBtn');
const entriesList = document.getElementById('entriesList');

// --- 1. Добавление записи (WRITE) ---
sendBtn.addEventListener('click', async () => {
    const text = noteInput.value;
    const number = scoreInput.value;
    const bool = statusInput.checked;

    if (!text && !number) {
        alert("Введите хотя бы текст или число!");
        return;
    }

    try {
        sendBtn.disabled = true;
        sendBtn.textContent = "Отправка...";

        await addDoc(collection(db, "mood_logs"), {
            text: text,
            number: Number(number),
            bool: bool,
            timestamp: serverTimestamp() // Время сервера
        });

        // Очистка формы
        noteInput.value = '';
        scoreInput.value = '';
        statusInput.checked = false;

    } catch (e) {
        console.error("Ошибка при добавлении: ", e);
        alert("Ошибка отправки! См. консоль. Возможно, нужно создать базу данных в Firestore Console.");
    } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = "Отправить";
    }
});

// --- 2. Чтение и отображение (READ / REALTIME) ---
const q = query(collection(db, "mood_logs"), orderBy("timestamp", "desc"));

onSnapshot(q, (snapshot) => {
    entriesList.innerHTML = ''; // Очищаем список перед перерисовкой

    snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = docSnap.id;

        // Форматирование даты
        let dateStr = "---";
        if (data.timestamp) {
            const date = data.timestamp.toDate();
            dateStr = date.toLocaleString('ru-RU', {
                day: '2-digit', month: '2-digit', year: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit'
            });
        }

        // Создаем элемент списка
        const el = document.createElement('div');
        el.className = 'entry-item';
        el.innerHTML = `
            <div class="entry-content">
                <span class="entry-meta">${dateStr}</span>
                <span class="entry-data">
                    ${data.text ? `<b>${escapeHtml(data.text)}</b>` : ''} 
                    ${data.number ? `[Число: ${data.number}]` : ''} 
                    ${data.bool ? '<span style="color: #4caf50;">(✔ Активно)</span>' : '<span style="color: #f44336;">(✘ Нет)</span>'}
                </span>
            </div>
            <button class="delete-btn" data-id="${id}" title="Удалить">✕</button>
        `;
        entriesList.appendChild(el);
    });

    if (snapshot.empty) {
        entriesList.innerHTML = '<div class="loading">Записей пока нет</div>';
    }
}, (error) => {
    console.error("Ошибка при получении данных:", error);
    entriesList.innerHTML = `<div class="loading" style="color: red">Ошибка доступа к базе данных. <br>Проверьте, создана ли база в консоли Firestore.</div>`;
});

// Функция удаления (опционально, для удобства)
entriesList.addEventListener('click', async (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const id = e.target.getAttribute('data-id');
        if (confirm('Удалить эту запись?')) {
            try {
                await deleteDoc(doc(db, "mood_logs", id));
            } catch (err) {
                console.error("Ошибка удаления:", err);
                alert("Не удалось удалить.");
            }
        }
    }
});

// Защита от XSS
function escapeHtml(text) {
    if (!text) return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
