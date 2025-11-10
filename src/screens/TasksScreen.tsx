import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";
import {
  addTask,
  getUserTasks,
  deleteTask,
  toggleTaskCompletion,
} from "../services/firestore";

export default function TasksScreen() {
  const [userId, setUserId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log("✅ Logged in as:", user.uid);
        setUserId(user.uid);
        loadTasks(user.uid);
      } else {
        console.log("⚠️ No user signed in.");
      }
    });
    return unsub;
  }, []);

  const loadTasks = async (uid: string) => {
    setLoading(true);
    try {
      const data = await getUserTasks(uid);
      setTasks(data);
      console.log("📦 Loaded tasks:", data.length);
    } catch (error) {
      console.error("❌ Error loading tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async () => {
    if (!newTask.trim()) {
      Alert.alert("Enter a task", "Task name cannot be empty!");
      return;
    }
    if (!userId) {
      Alert.alert("Error", "User not signed in!");
      return;
    }

    console.log("🟢 Adding task:", newTask);
    try {
      await addTask(userId, newTask);
      setNewTask("");
      await loadTasks(userId);
    } catch (error) {
      console.error("❌ Error adding task:", error);
      Alert.alert("Error", "Failed to add task.");
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTask(id);
            if (userId) loadTasks(userId);
          } catch (error) {
            console.error("❌ Error deleting task:", error);
          }
        },
      },
    ]);
  };

  const handleToggle = async (id: string, current: boolean) => {
    try {
      await toggleTaskCompletion(id, !current);
      if (userId) loadTasks(userId);
    } catch (error) {
      console.error("❌ Error toggling task:", error);
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.taskItem}>
      <Pressable onPress={() => handleToggle(item.id, item.completed)}>
        <Text
          style={[
            styles.taskText,
            item.completed && styles.completedTaskText,
          ]}
        >
          {item.title}
        </Text>
      </Pressable>
      <Pressable onPress={() => handleDelete(item.id)}>
        <Text style={styles.deleteText}>🗑</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Tasks</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add a new task..."
          placeholderTextColor="#9CA3AF"
          value={newTask}
          onChangeText={setNewTask}
        />
        <Pressable style={styles.addButton} onPress={handleAddTask}>
          <Text style={styles.addButtonText}>＋</Text>
        </Pressable>
      </View>

      {loading ? (
        <Text style={{ textAlign: "center", color: "#6B7280" }}>
          Loading tasks...
        </Text>
      ) : tasks.length === 0 ? (
        <Text style={styles.noTasks}>No tasks yet — start adding some!</Text>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F9FAFB",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
    color: "#111827",
  },
  inputContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    padding: 12,
    borderRadius: 10,
    color: "#111827",
  },
  addButton: {
    backgroundColor: "#4F46E5",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  taskText: {
    fontSize: 16,
    color: "#1F2937",
  },
  completedTaskText: {
    textDecorationLine: "line-through",
    color: "#9CA3AF",
  },
  deleteText: {
    color: "#EF4444",
    fontSize: 18,
  },
  noTasks: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#6B7280",
  },
});
