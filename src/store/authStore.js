import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiService from '../services/apiService';

const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            appOptions: null,
            LangData: null,
            defaultLang: null,
            isLoading: false,

            login: async (username, password) => {
                set({ isLoading: true });

                try {
                    // Step 1: Login
                    const result = await apiService.login(username, password);
                    console.log(result);
                    if (!result) {
                        set({ isLoading: false });
                        return { success: false, message: 'Login failed' };
                    }

                    const token = result.token;
                    set({ 
                        token: token,
                        user: result,  // Store full user object including userId, userType
                        isAuthenticated: true,
                        isLoading: false 
                      });
                    return { success: true, message: 'Login successful' };

                } catch (error) {
                    console.error('Login error:', error);
                    set({ isLoading: false });
                    return { success: false, message: error.message || 'Network error during login' };
                }
            },
            logout: () => {
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    isLoading: false
                });
            }
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                isAuthenticated: state.isAuthenticated,
            })
        }
    )
);

export default useAuthStore;