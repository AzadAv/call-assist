import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
// const firebaseConfig = {
//   apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
//    apiKey : 'AIzaSyAtl0d-dMVO485iI6839hndJJQOI9aHDGQ',
//   authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
//   projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
// };

const firebaseConfig = {
  apiKey: "AIzaSyBXJLgtKxGsrrhxV-0PZ3Ts5ZsliwV27Ts",
  authDomain: "mylogin-58764.firebaseapp.com",
  databaseURL: "https://mylogin-58764-default-rtdb.firebaseio.com",
  projectId: "mylogin-58764",
  storageBucket: "mylogin-58764.firebasestorage.app",
  messagingSenderId: "416562719850",
  appId: "1:416562719850:web:8e7286f52f4d97f02cae13"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app,'calltalk');
export const auth = getAuth(app);
export const storage = getStorage(app);
