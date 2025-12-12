import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { initDB } from "../database/db";
import * as FileSystem from "expo-file-system/legacy";

export default function RootLayout() {
  const deleteDatabase = async () => {
    try {
      const dbPath = FileSystem.documentDirectory + "SQLite/gym.db";

      // Check if DB exists
      const fileInfo = await FileSystem.getInfoAsync(dbPath);
      console.log("DB exists:", fileInfo.exists);

      if (fileInfo.exists) {
        await FileSystem.deleteAsync(dbPath, { idempotent: true });
        console.log("Database deleted!");
      } else {
        console.log("No DB found to delete.");
      }
    } catch (error) {
      console.log("Error deleting DB:", error);
    }
  };
  useEffect(() => {
    deleteDatabase(); // <-- uncomment ONLY when you want to wipe all data
  }, []);

  useEffect(() => {
    Notifications.requestPermissionsAsync();
  }, []);

  // Initialize SQLite database
  useEffect(() => {
    initDB();
  }, []);

  return (
    <>
      <StatusBar style="auto" />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack>
    </>
  );
}
