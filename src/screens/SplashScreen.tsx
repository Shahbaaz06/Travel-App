import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

type RootStackParamList = {
  Home: undefined;
  Splash: undefined;
};

type SplashScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Splash"
>;

const { width } = Dimensions.get("window");

const SplashScreen: React.FC = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();
  const globePosition = useRef(new Animated.Value(-100)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startAnimation();
  }, []);

  const startAnimation = () => {
    Animated.parallel([
      Animated.timing(globePosition, {
        toValue: width / 2 - 40,
        duration: 1500,
        useNativeDriver: true,
      }),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(globePosition, {
            toValue: width + 100,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(textOpacity, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]).start(() => {
          navigation.replace("Home");
        });
      }, 1200);
    });
  };

  return (
    <LinearGradient
      colors={["#0073B7", "#002D73"]}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0073B7" />
      <Animated.View
        style={[
          styles.globeContainer,
          {
            transform: [{ translateX: globePosition }],
          },
        ]}
      >
        <Text style={styles.globe}>🌍</Text>
      </Animated.View>
      <Animated.View style={[styles.textContainer, { opacity: textOpacity }]}>
        <Text style={styles.logoText}>Travel</Text>
        <Text style={styles.tagline}>Find Your Dream</Text>
        <Text style={styles.tagline}>Destination With Us</Text>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  globeContainer: {
    position: "absolute",
    top: "35%",
  },
  globe: {
    fontSize: 60,
  },
  textContainer: {
    position: "absolute",
    bottom: "30%",
    alignItems: "center",
  },
  logoText: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#fff",
    fontFamily: "serif",
    marginBottom: 12,
  },
  tagline: {
    fontSize: 16,
    color: "#fff",
    letterSpacing: 0.5,
  },
});

export default SplashScreen;
