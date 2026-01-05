// FoodBuddy Theme Configuration
// Consistent styling across the app

export const Colors = {
    // Primary Colors
    primary: '#FF7A00',
    primaryLight: '#FF9500',
    primaryDark: '#E66900',

    // Secondary Colors
    secondary: '#2ECC71',
    secondaryLight: '#58D68D',
    secondaryDark: '#27AE60',

    // Accent Colors
    accent: '#3498DB',
    warning: '#F39C12',
    error: '#E74C3C',
    success: '#2ECC71',
    info: '#3498DB',

    // Neutral Colors
    white: '#FFFFFF',
    black: '#000000',
    gray100: '#F8F9FA',
    gray200: '#E9ECEF',
    gray300: '#DEE2E6',
    gray400: '#CED4DA',
    gray500: '#ADB5BD',
    gray600: '#6C757D',
    gray700: '#495057',
    gray800: '#343A40',
    gray900: '#212529',

    // Text Colors
    textPrimary: '#333333',
    textSecondary: '#666666',
    textMuted: '#999999',
    textLight: '#FFFFFF',

    // Background Colors
    background: '#FAFAFA',
    backgroundDark: '#F0F0F0',
    card: '#FFFFFF',

    // Status Colors
    orderPending: '#F39C12',
    orderPreparing: '#3498DB',
    orderReady: '#9B59B6',
    orderDelivered: '#2ECC71',
    orderCancelled: '#E74C3C',

    // Veg/Non-veg Indicators
    vegGreen: '#2ECC71',
    nonVegRed: '#E74C3C',
};

export const Typography = {
    // Font Families
    fontFamily: {
        regular: 'System',
        medium: 'System',
        semibold: 'System',
        bold: 'System',
    },

    // Font Sizes
    fontSize: {
        xs: 10,
        sm: 12,
        md: 14,
        base: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 28,
        '4xl': 32,
        '5xl': 40,
    },

    // Line Heights
    lineHeight: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },

    // Font Weights
    fontWeight: {
        normal: '400' as const,
        medium: '500' as const,
        semibold: '600' as const,
        bold: '700' as const,
        extrabold: '800' as const,
    },
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 64,
};

export const BorderRadius = {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    '2xl': 20,
    '3xl': 24,
    full: 9999,
};

export const Shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 8,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 12,
    },
    primary: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    success: {
        shadowColor: Colors.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
};

// Common button styles
export const ButtonStyles = {
    primary: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.lg,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        ...Shadows.primary,
    },
    secondary: {
        backgroundColor: Colors.secondary,
        borderRadius: BorderRadius.lg,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        ...Shadows.success,
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: Colors.primary,
        borderRadius: BorderRadius.lg,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
    },
    ghost: {
        backgroundColor: 'transparent',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
    },
};

// Common input styles
export const InputStyles = {
    default: {
        borderWidth: 1.5,
        borderColor: Colors.gray300,
        borderRadius: BorderRadius.lg,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.base,
        fontSize: Typography.fontSize.base,
        backgroundColor: Colors.gray100,
    },
    focused: {
        borderColor: Colors.primary,
        backgroundColor: Colors.white,
    },
    error: {
        borderColor: Colors.error,
        backgroundColor: '#FEF5F5',
    },
};

// Card styles
export const CardStyles = {
    default: {
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.xl,
        padding: Spacing.base,
        ...Shadows.md,
    },
    elevated: {
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.xl,
        padding: Spacing.base,
        ...Shadows.lg,
    },
};

const Theme = {
    Colors,
    Typography,
    Spacing,
    BorderRadius,
    Shadows,
    ButtonStyles,
    InputStyles,
    CardStyles,
};

export default Theme;
