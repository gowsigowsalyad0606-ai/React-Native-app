import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Theme types
export type ThemeName = 'light' | 'dark' | 'orange' | 'blue' | 'green';

export interface ThemeColors {
    // Background colors
    background: string;
    surface: string;
    card: string;
    modal: string;

    // Text colors
    text: string;
    textSecondary: string;
    textMuted: string;
    textInverse: string;

    // Primary colors
    primary: string;
    primaryLight: string;
    primaryDark: string;

    // Status colors
    success: string;
    warning: string;
    error: string;
    info: string;

    // Border and divider
    border: string;
    divider: string;

    // Navigation
    tabBar: string;
    tabBarActive: string;
    tabBarInactive: string;

    // Header
    headerBackground: string;
    headerText: string;

    // Input
    inputBackground: string;
    inputBorder: string;
    inputText: string;
    placeholder: string;
}

export interface Theme {
    name: ThemeName;
    isDark: boolean;
    colors: ThemeColors;
}

// Theme Definitions
const themes: Record<ThemeName, Theme> = {
    light: {
        name: 'light',
        isDark: false,
        colors: {
            background: '#F5F6FA',
            surface: '#FFFFFF',
            card: '#FFFFFF',
            modal: '#FFFFFF',
            text: '#333333',
            textSecondary: '#666666',
            textMuted: '#999999',
            textInverse: '#FFFFFF',
            primary: '#FF7A00',
            primaryLight: '#FFE5CC',
            primaryDark: '#CC6200',
            success: '#2ECC71',
            warning: '#F39C12',
            error: '#E74C3C',
            info: '#3498DB',
            border: '#E0E0E0',
            divider: '#F0F0F0',
            tabBar: '#FFFFFF',
            tabBarActive: '#FF7A00',
            tabBarInactive: '#999999',
            headerBackground: '#FF7A00',
            headerText: '#FFFFFF',
            inputBackground: '#F5F5F5',
            inputBorder: '#E0E0E0',
            inputText: '#333333',
            placeholder: '#999999',
        },
    },
    dark: {
        name: 'dark',
        isDark: true,
        colors: {
            background: '#121212',
            surface: '#1E1E1E',
            card: '#2D2D2D',
            modal: '#1E1E1E',
            text: '#FFFFFF',
            textSecondary: '#B0B0B0',
            textMuted: '#808080',
            textInverse: '#121212',
            primary: '#FF9F40',
            primaryLight: '#3D2A1A',
            primaryDark: '#FF7A00',
            success: '#4CD97B',
            warning: '#FFB84D',
            error: '#FF6B6B',
            info: '#5DADE2',
            border: '#404040',
            divider: '#333333',
            tabBar: '#1E1E1E',
            tabBarActive: '#FF9F40',
            tabBarInactive: '#808080',
            headerBackground: '#1E1E1E',
            headerText: '#FFFFFF',
            inputBackground: '#2D2D2D',
            inputBorder: '#404040',
            inputText: '#FFFFFF',
            placeholder: '#808080',
        },
    },
    orange: {
        name: 'orange',
        isDark: false,
        colors: {
            background: '#FFF5EB',
            surface: '#FFFFFF',
            card: '#FFFFFF',
            modal: '#FFFFFF',
            text: '#333333',
            textSecondary: '#666666',
            textMuted: '#999999',
            textInverse: '#FFFFFF',
            primary: '#FF7A00',
            primaryLight: '#FFE5CC',
            primaryDark: '#CC6200',
            success: '#2ECC71',
            warning: '#F39C12',
            error: '#E74C3C',
            info: '#3498DB',
            border: '#FFD4B3',
            divider: '#FFE5CC',
            tabBar: '#FFFFFF',
            tabBarActive: '#FF7A00',
            tabBarInactive: '#CC9966',
            headerBackground: '#FF7A00',
            headerText: '#FFFFFF',
            inputBackground: '#FFF5EB',
            inputBorder: '#FFD4B3',
            inputText: '#333333',
            placeholder: '#CC9966',
        },
    },
    blue: {
        name: 'blue',
        isDark: false,
        colors: {
            background: '#EBF5FB',
            surface: '#FFFFFF',
            card: '#FFFFFF',
            modal: '#FFFFFF',
            text: '#2C3E50',
            textSecondary: '#5D6D7E',
            textMuted: '#85929E',
            textInverse: '#FFFFFF',
            primary: '#3498DB',
            primaryLight: '#D4E6F1',
            primaryDark: '#2980B9',
            success: '#27AE60',
            warning: '#F39C12',
            error: '#E74C3C',
            info: '#2980B9',
            border: '#AED6F1',
            divider: '#D4E6F1',
            tabBar: '#FFFFFF',
            tabBarActive: '#3498DB',
            tabBarInactive: '#85929E',
            headerBackground: '#3498DB',
            headerText: '#FFFFFF',
            inputBackground: '#EBF5FB',
            inputBorder: '#AED6F1',
            inputText: '#2C3E50',
            placeholder: '#85929E',
        },
    },
    green: {
        name: 'green',
        isDark: false,
        colors: {
            background: '#E8F8F5',
            surface: '#FFFFFF',
            card: '#FFFFFF',
            modal: '#FFFFFF',
            text: '#1E3D32',
            textSecondary: '#4A6259',
            textMuted: '#7D9991',
            textInverse: '#FFFFFF',
            primary: '#1ABC9C',
            primaryLight: '#D1F2EB',
            primaryDark: '#16A085',
            success: '#27AE60',
            warning: '#F39C12',
            error: '#E74C3C',
            info: '#3498DB',
            border: '#A3E4D7',
            divider: '#D1F2EB',
            tabBar: '#FFFFFF',
            tabBarActive: '#1ABC9C',
            tabBarInactive: '#7D9991',
            headerBackground: '#1ABC9C',
            headerText: '#FFFFFF',
            inputBackground: '#E8F8F5',
            inputBorder: '#A3E4D7',
            inputText: '#1E3D32',
            placeholder: '#7D9991',
        },
    },
};

interface ThemeContextType {
    theme: Theme;
    themeName: ThemeName;
    setTheme: (name: ThemeName) => void;
    availableThemes: ThemeName[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@FoodBuddy:theme';

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [themeName, setThemeName] = useState<ThemeName>('light');

    useEffect(() => {
        loadSavedTheme();
    }, []);

    const loadSavedTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
            if (savedTheme && themes[savedTheme as ThemeName]) {
                setThemeName(savedTheme as ThemeName);
            }
        } catch (error) {
            console.error('Error loading theme:', error);
        }
    };

    const setTheme = async (name: ThemeName) => {
        try {
            setThemeName(name);
            await AsyncStorage.setItem(THEME_STORAGE_KEY, name);
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    };

    const value: ThemeContextType = {
        theme: themes[themeName],
        themeName,
        setTheme,
        availableThemes: Object.keys(themes) as ThemeName[],
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export { themes };
export default ThemeContext;
