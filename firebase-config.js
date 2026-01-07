import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyD4suUHFmxpthdII-84ZCZY_dQgxP139Zc",
    authDomain: "ag-t-1.firebaseapp.com",
    projectId: "ag-t-1",
    storageBucket: "ag-t-1.firebasestorage.app",
    messagingSenderId: "751871766274",
    appId: "1:751871766274:web:c62474ea4df9f7addc1c1b",
    measurementId: "G-3XHZLL5LRD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
