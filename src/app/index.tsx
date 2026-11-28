import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { getAuthSession } from "@/services/authService";

export default function Index() {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuthSession = async () => {
      try {
        const session = await getAuthSession();
        if (session && session.token) {
          setIsLoggedIn(true);
        }
      } catch (error) {
        console.log("Error checking auth session:", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthSession();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8FAFC" }}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  // Auto-login jika ada session
  if (isLoggedIn) {
    return <Redirect href="/(tabs)/home" />;
  }

  // Jika tidak ada session, ke login
  return <Redirect href="../login" />;
}
