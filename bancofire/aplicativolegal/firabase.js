import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: "AIzaSyDWm6DpAymQPBDasxqhLAs0W2dEoGiFiVQ",
  authDomain: "aplicativolegal-1b4e9.firebaseapp.com",
  projectId: "aplicativolegal-1b4e9",
  storageBucket: "aplicativolegal-1b4e9.firebasestorage.app",
  messagingSenderId: "171379175464",
  appId: "1:171379175464:web:5d961e612cf8b8224a051d",
  measurementId: "G-S4CXZGF1CW"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);