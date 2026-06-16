import AsyncStorage from '@react-native-async-storage/async-storage';

const ADMIN_TOKEN_KEY = 'admin_token';

export async function saveAdminToken(token: string) {
  await AsyncStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export async function getAdminToken() {
  return await AsyncStorage.getItem(ADMIN_TOKEN_KEY);
}

export async function removeAdminToken() {
  await AsyncStorage.removeItem(ADMIN_TOKEN_KEY);
}

export async function getAdminAuthHeaders() {
  const token = await getAdminToken();

  if (!token) {
    return null;
  }

  return {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };
}