import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBy5L9VgArcM053KTJUX1g_jA1OPSNNWnY',
  authDomain: 'sep-echo.firebaseapp.com',
  projectId: 'sep-echo',
  storageBucket: 'sep-echo.firebasestorage.app',
  messagingSenderId: '194179096719',
  appId: '1:194179096719:web:c87c8474c559b39e5f50fa',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
