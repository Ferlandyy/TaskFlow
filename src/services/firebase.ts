import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC4zY5w3Dr0MDZvOMcB8kYD8HPgWmIXTJA",
  authDomain: "taskflowapp-2b34c.firebaseapp.com",
  projectId: "taskflowapp-2b34c",
  storageBucket: "taskflowapp-2b34c.appspot.com",
  messagingSenderId: "280326821892",
  appId: "1:280326821892:web:f1531d3aa89d791f91bd51",
  measurementId: "G-STJLEYHRLZ",
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
