import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { app } from "./firebase";

export const db = getFirestore(app);

export const addTask = async (userId: string, title: string) => {
  try {
    const ref = await addDoc(collection(db, "tasks"), {
      userId,
      title,
      completed: false,
      createdAt: new Date(),
    });
    console.log("✅ Task added with ID:", ref.id);
  } catch (error) {
    console.error("❌ Error adding task:", error);
  }
};

export const getUserTasks = async (userId: string) => {
  try {
    const snapshot = await getDocs(collection(db, "tasks"));
    const tasks: any[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.userId === userId) {
        tasks.push({ id: docSnap.id, ...data });
      }
    });
    return tasks;
  } catch (error) {
    console.error("❌ Error getting tasks:", error);
    return [];
  }
};

export const deleteTask = async (taskId: string) => {
  try {
    await deleteDoc(doc(db, "tasks", taskId));
    console.log("🗑 Task deleted:", taskId);
  } catch (error) {
    console.error("❌ Error deleting task:", error);
  }
};

export const toggleTaskCompletion = async (
  taskId: string,
  completed: boolean
) => {
  try {
    await updateDoc(doc(db, "tasks", taskId), { completed });
    console.log("🔁 Task updated:", taskId, "→ completed:", completed);
  } catch (error) {
    console.error("❌ Error updating task:", error);
  }
};
