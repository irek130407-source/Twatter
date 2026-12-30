class AuthStorage {
  getAccessToken() {
    return localStorage.getItem('accessToken');
  }
  getRefreshToken() {
    return localStorage.getItem('refreshToken');
  }

  setTokens({ accessToken, refreshToken }) {
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
  }

  setUser(user) {
    if (user) localStorage.setItem('user', JSON.stringify(user));
  }

  getUser() {
    const user = localStorage.getItem('user');
    if (!user) return { role: 'guest' };

    try {
      return JSON.parse(user);
    } catch {
      this.clear();
      return { role: 'guest' };
    }
  }

  clear() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }
}

export const authStorage = new AuthStorage();
