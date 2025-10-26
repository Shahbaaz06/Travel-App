import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import type { StackNavigationProp } from "@react-navigation/stack";
import { LinearGradient } from "expo-linear-gradient";

import { RootState } from "../store";
import { toggleFavorite, setFavorites } from "../store/favoritesSlice";
import type { Post } from "../types";
import type { RootStackParamList } from "../types";

const { width } = Dimensions.get("window");
const UNSPLASH_BASE = "https://source.unsplash.com/800x600/?";

const getImageForTitle = (title: string) => {
  if (!title) return `${UNSPLASH_BASE}travel,landscape`;
  const words = title
    .replace(/[^\w\s]/gi, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .join(",");
  return `${UNSPLASH_BASE}${encodeURIComponent(words + ",travel,nature")}`;
};

const HomeScreen: React.FC = () => {
  const dispatch = useDispatch();
  const navigation =
    useNavigation<StackNavigationProp<RootStackParamList>>();
  const favorites = useSelector((s: RootState) => s.favorites.favorites || []);

  const [searchText, setSearchText] = useState<string>("");
  const [results, setResults] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("home");
  const [activeCategory, setActiveCategory] = useState("Most Viewed");

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("favorites");
        if (stored) dispatch(setFavorites(JSON.parse(stored)));
      } catch (e) {
        console.warn("Failed to load favorites:", e);
      }
    })();
  }, [dispatch]);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem("favorites", JSON.stringify(favorites));
      } catch (e) {
        console.warn("Failed to save favorites:", e);
      }
    })();
  }, [favorites]);

  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed.length <= 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      (async () => {
        try {
          const q = encodeURIComponent(trimmed);
          const res = await fetch(`https://dummyjson.com/posts/search?q=${q}`);
          const json = await res.json();
          const posts = Array.isArray(json.posts) ? json.posts : [];
          const mapped: Post[] = posts.map((p: any) => ({
            id: p.id,
            title: p.title,
            body: p.body ?? "",
            tags: p.tags ?? [],
            reactions: p.reactions ?? {},
            views: p.views ?? 0,
            userId: p.userId ?? 0,
          }));
          setResults(mapped);
        } catch (e) {
          console.warn("Search fetch error:", e);
          setResults([]);
        } finally {
          setLoading(false);
        }
      })();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  const handleFavoriteToggle = useCallback(
    (item: Post) => {
      dispatch(toggleFavorite(item));
    },
    [dispatch]
  );

  const isFavorite = (id: number) => favorites.some((f: Post) => f.id === id);

  const renderFavoriteCard = ({ item }: { item: Post }) => {
    const imageUrl = getImageForTitle(item.title);
    return (
      <TouchableOpacity
        style={styles.favoriteCard}
        onPress={() => navigation.navigate("Details", { post: item })}
        activeOpacity={0.9}
      >
        <Image source={{ uri: imageUrl }} style={styles.favoriteImage} />
        <LinearGradient
          colors={['rgba(135,206,250,0.3)', 'rgba(70,130,180,0.3)']} // sky to water gradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.favoriteOverlay}
        />
        <TouchableOpacity
          style={styles.favoriteHeart}
          onPress={() => handleFavoriteToggle(item)}
        >
          <MaterialIcons
            name={isFavorite(item.id) ? "favorite" : "favorite-border"}
            size={20}
            color={isFavorite(item.id) ? "#ff6b6b" : "#fff"}
          />
        </TouchableOpacity>
        <View style={styles.favoriteInfo}>
          <Text style={styles.favoriteTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.favoriteMeta}>
            <MaterialIcons name="place" size={12} color="#fff" />
            <Text style={styles.favoriteMetaText}>
              {item.tags && item.tags.length > 0 ? item.tags[0] : "Unknown"}
            </Text>
            <View style={{ width: 8 }} />
            <MaterialIcons name="star" size={12} color="#FFD700" />
            <Text style={styles.favoriteMetaText}>4.8</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderResultItem = ({ item }: { item: Post }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => navigation.navigate("Details", { post: item })}
    >
      <Text style={styles.resultTitle} numberOfLines={2}>
        {item.title}
      </Text>
      <TouchableOpacity onPress={() => handleFavoriteToggle(item)}>
        <MaterialIcons
          name={isFavorite(item.id) ? "favorite" : "favorite-border"}
          size={22}
          color={isFavorite(item.id) ? "#e74c3c" : "#777"}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const footerTabs = [
    { id: "home", icon: "home" },
    { id: "clock", icon: "schedule" },
    { id: "favorites", icon: "favorite" },
    { id: "profile", icon: "person" },
  ];

  const renderFooterTab = ({ item }: { item: any }) => {
    const active = activeTab === item.id;
    return (
      <TouchableOpacity
        style={styles.footerTab}
        onPress={() => setActiveTab(item.id)}
      >
        <MaterialIcons
          name={item.icon}
          size={27}
          color={active ? "black" : "#777"}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <View>
          <Text style={styles.hello}>Hi, David 👋</Text>
          <Text style={styles.sub}>Explore the world</Text>
        </View>
        <TouchableOpacity style={styles.avatarWrap}>
          <Image
            source={{ uri: "https://randomuser.me/api/portraits/men/32.jpg" }}
            style={styles.avatar}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <MaterialIcons name="search" size={22} color="#666" />
        <TextInput
          placeholder="Search places"
          placeholderTextColor="#999"
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
        />
        <MaterialIcons name="tune" size={22} color="#666" />
      </View>

      {favorites && favorites.length > 0 && (
        <View style={{ marginTop: 14 }}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Popular places</Text>
            <Text style={styles.viewAll}>View all</Text>
          </View>
          <View style={styles.categoryRow}>
            {["Most Viewed", "Nearby", "Latest"].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryBtn,
                  activeCategory === cat && styles.categoryBtnActive,
                ]}
                onPress={() => setActiveCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    activeCategory === cat && styles.categoryTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <FlatList
            horizontal
            data={favorites}
            showsHorizontalScrollIndicator={false}
            keyExtractor={(i: Post) => i.id.toString()}
            contentContainerStyle={styles.favListContainer}
            renderItem={renderFavoriteCard}
          />
        </View>
      )}

      <View style={styles.resultsWrap}>
        <Text style={styles.resultsHeading}>
          {searchText ? `Search results for "${searchText}"` : "Recent Places"}
        </Text>
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2D6CDF"
            style={{ marginTop: 24 }}
          />
        ) : results.length > 0 ? (
          <FlatList
            data={results}
            keyExtractor={(i: Post) => i.id.toString()}
            renderItem={renderResultItem}
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyBox}>
            <MaterialIcons name="travel-explore" size={64} color="#ddd" />
            <Text style={styles.emptyText}>
              Search for amazing places to visit
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <FlatList
          data={footerTabs}
          renderItem={renderFooterTab}
          keyExtractor={(it) => it.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.footerList}
        />
      </View>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingTop: Platform.OS === "android" ? 8 : 55,
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hello: { fontSize: 24, fontWeight: "700", color: "#222" },
  sub: { fontSize: 14, color: "#777", marginTop: 4 },
  avatarWrap: { width: 50, height: 50, borderRadius: 25, overflow: "hidden" },
  avatar: { width: 50, height: 50 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    backgroundColor: "#f2f5fa",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderColor: "gray",
    borderWidth: 0.3,
    marginTop: 10,
  },
  searchInput: { flex: 1, marginHorizontal: 8, fontSize: 15, color: "#333" },
  sectionTitleRow: {
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#222" },
  viewAll: { color: "#2D6CDF", fontWeight: "600" },
  favListContainer: { paddingLeft: 20, paddingRight: 12 },
  favoriteCard: {
    width: width * 0.58,
    height: 220,
    borderRadius: 18,
    overflow: "hidden",
    marginRight: 14,
    backgroundColor: "#000",
    elevation: 4,
  },
  favoriteImage: { width: "100%", height: "100%", position: "absolute" },
  favoriteOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
  },
  favoriteHeart: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.36)",
    padding: 8,
    borderRadius: 20,
  },
  favoriteInfo: {
    position: "absolute",
    left: 12,
    bottom: 12,
    right: 12,
    backgroundColor: "#80808080",
    padding: 10,
    borderRadius: 10,
  },
  favoriteTitle: { fontSize: 16, fontWeight: "700", color: "#fff" },
  favoriteMeta: { marginTop: 6, flexDirection: "row", alignItems: "center" },
  favoriteMetaText: {
    color: "#fff",
    fontSize: 12,
    marginLeft: 6,
    fontWeight: "500",
  },
  resultsWrap: { flex: 1, paddingHorizontal: 20, marginTop: 14 },
  resultsHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 10,
  },
  resultItem: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  resultTitle: { flex: 1, fontSize: 15, color: "#222", marginRight: 10 },
  emptyBox: { alignItems: "center", justifyContent: "center", marginTop: 30 },
  emptyText: { color: "#888", marginTop: 10, fontSize: 15 },
  footer: {
    height: 50,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  footerList: {
    width: "100%",
    justifyContent: "space-around",
    alignItems: "center",
  },
  footerTab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
    justifyContent: "space-between",
    height: 50,
  },
  categoryBtn: {
    backgroundColor: "#f2f5fa",
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginRight: 10,
    height: 40,
  },
  categoryBtnActive: { backgroundColor: "black" },
  categoryText: { fontSize: 15, color: "#555", fontWeight: "600" },
  categoryTextActive: { color: "#fff" },
});

