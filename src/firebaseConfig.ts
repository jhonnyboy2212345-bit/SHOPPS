import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCCJZjB6FGnJUK6qDcc7pGizxlUdovK5gg",
  authDomain: "shopps-cb7d1.firebaseapp.com",
  projectId: "shopps-cb7d1",
  storageBucket: "shopps-cb7d1.firebasestorage.app",
  messagingSenderId: "1005437829148",
  appId: "1:1005437829148:web:735a36e0cd46f1d32adfd9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);