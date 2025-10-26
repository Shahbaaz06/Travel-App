export interface Post {
  id: number;
  title: string;
  body: string;
  tags: string[];
  reactions: {
    likes: number;
    dislikes: number;
  };
  views: number;
  userId: number;
  isFavorite?: boolean;
}

export interface ApiResponse {
  posts: Post[];
  total: number;
  skip: number;
  limit: number;
}

export interface FavoriteState {
  favorites: Post[];
}

export interface SearchState {
  query: string;
  results: Post[];
  loading: boolean;
  error: string | null;
}


export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Details: { post: Post };
};