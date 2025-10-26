import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  StatusBar
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import type { RootStackParamList } from "../types";

const { width } = Dimensions.get("window");

const getImageForTitle = (title?: string) => {
  if (!title) {
    return "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80";
  }

  const keywords = title
    .replace(/[^\w\s]/gi, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .join(",");

  return `https://source.unsplash.com/800x600/?${encodeURIComponent(
    keywords || "mountain,travel,landscape"
  )}`;
};

const DetailsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "Details">>();
  const { post } = route.params || {};

  useEffect(() => {
    console.log("Received post data:", post);
  }, [post]);

  const imageUrl = useMemo(() => getImageForTitle(post?.title), [post?.title]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#7FABD8" />
      <ImageBackground
        source={{
          uri:
            imageUrl ||
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
        }}
        style={styles.image}
        resizeMode="cover"
        imageStyle={{
          borderBottomLeftRadius: 30,
          borderBottomRightRadius: 30,
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.goBack()}
            >
              <MaterialIcons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconButton}>
              <MaterialIcons name="favorite-border" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomText}>
            <Text style={styles.title}>{post?.title || "Andes Mountain"}</Text>
            <View style={styles.locationRow}>
              <MaterialIcons name="place" size={18} color="#fff" />
              <Text style={styles.locationText}>
                {post?.tags?.[0] || "South America"}
              </Text>
            </View>
          </View>
        </View>
      </ImageBackground>

      <ScrollView
        style={styles.detailsSection}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <MaterialIcons name="schedule" size={20} color="#000" />
            <Text style={styles.infoText}>8 Hours</Text>
          </View>
          <View style={styles.infoBox}>
            <MaterialIcons name="wb-sunny" size={20} color="#000" />
            <Text style={styles.infoText}>16°C</Text>
          </View>
          <View style={styles.infoBox}>
            <MaterialIcons name="star" size={20} color="#000" />
            <Text style={styles.infoText}>4.8</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Overview</Text>
        <Text style={styles.desc}>
          {post?.body ||
            "The Andes Mountains stretch across seven countries in South America and are home to stunning peaks, ancient cultures, and breathtaking landscapes — a true paradise for explorers and nature lovers."}
        </Text>

        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => console.log("Book Now pressed")}
        >
          <Text style={styles.bookText}>Book Now</Text>
          <MaterialIcons name="arrow-forward" size={22} color="#fff" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default DetailsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  image: {
    width,
    height: 340,
    justifyContent: "flex-end",
  },
  overlay: {
    flex: 1,
    backgroundColor: "#7FABD8",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  iconButton: {
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 8,
    borderRadius: 22,
  },
  bottomText: {
    backgroundColor: "#1D334099",
    marginTop: "auto",
    borderRadius: 12,
    padding: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 6,
  },
  locationRow: { flexDirection: "row", alignItems: "center" },
  locationText: {
    color: "#fff",
    marginLeft: 6,
    fontSize: 15,
  },
  detailsSection: { marginTop: 20, paddingHorizontal: 20 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f5fa",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  infoText: { marginLeft: 6, color: "#333", fontWeight: "600" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
    marginTop: 10,
    marginBottom: 6,
  },
  desc: { fontSize: 15, color: "#555", lineHeight: 22 },
  bookButton: {
    marginTop: 28,
    backgroundColor: "#000",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 16,
    elevation: 4,
  },
  bookText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    marginRight: 8,
  },
});
