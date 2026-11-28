import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export type AlertType = "success" | "error" | "warning" | "info";

interface AlertProps {
  visible: boolean;
  type: AlertType;
  message: string;
  onDismiss: () => void;
  autoHide?: boolean;
  duration?: number;
}

export default function Alert({
  visible,
  type,
  message,
  onDismiss,
  autoHide = true,
  duration = 4000,
}: AlertProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  
  // useNativeDriver tidak support di web, gunakan false untuk web
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    if (visible) {
      // Animasi masuk
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 65,
          friction: 8,
          useNativeDriver,
        }),
      ]).start();

      // Auto hide
      if (autoHide) {
        const timer = setTimeout(() => {
          handleDismiss();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      // Animasi keluar
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver,
        }),
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 200,
          useNativeDriver,
        }),
      ]).start();
    }
  }, [visible]);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver,
      }),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver,
      }),
    ]).start(() => {
      onDismiss();
    });
  };

  if (!visible) return null;

  const getAlertConfig = () => {
    switch (type) {
      case "success":
        return {
          icon: "checkmark-circle" as const,
          iconColor: "#10B981",
          backgroundColor: "#ECFDF5",
          borderColor: "#10B981",
          textColor: "#065F46",
        };
      case "error":
        return {
          icon: "close-circle" as const,
          iconColor: "#EF4444",
          backgroundColor: "#FEF2F2",
          borderColor: "#EF4444",
          textColor: "#991B1B",
        };
      case "warning":
        return {
          icon: "warning" as const,
          iconColor: "#F59E0B",
          backgroundColor: "#FFFBEB",
          borderColor: "#F59E0B",
          textColor: "#92400E",
        };
      case "info":
        return {
          icon: "information-circle" as const,
          iconColor: "#3B82F6",
          backgroundColor: "#EFF6FF",
          borderColor: "#3B82F6",
          textColor: "#1E40AF",
        };
    }
  };

  const config = getAlertConfig();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View
        style={[
          styles.alertBox,
          {
            backgroundColor: config.backgroundColor,
            borderColor: config.borderColor,
          },
        ]}
      >
        <Ionicons name={config.icon} size={24} color={config.iconColor} />
        <Text
          style={[
            styles.message,
            { color: config.textColor },
          ]}
        >
          {message}
        </Text>
        <TouchableOpacity onPress={handleDismiss} style={styles.closeButton}>
          <Ionicons name="close" size={20} color={config.textColor} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  alertBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    gap: 12,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  closeButton: {
    padding: 2,
  },
});
