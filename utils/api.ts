import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "https://localhost:8000/api";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  token?: string;
}

export const apiClient = async <T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    const headers = new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
    });

    if (options.headers) {
      const extraHeaders = new Headers(options.headers);
      extraHeaders.forEach((value, key) => headers.append(key, value));
    }

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const json: ApiResponse<T> = await response.json();
    return json;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
};

export const API_URL = API_BASE;
