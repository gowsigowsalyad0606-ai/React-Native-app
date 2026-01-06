import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Image,
    TextInput,
    Alert,
    ActivityIndicator,
    Modal,
    Animated,
    Switch,
    Linking,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './src/AuthContext';
import { useTheme, ThemeName } from './src/ThemeContext';

// Check if image picker is available
const getImagePickerModule = () => {
    try {
        const module = require('react-native-image-picker');
        if (module && typeof module.launchImageLibrary === 'function') {
            return module;
        }
        return null;
    } catch (e) {
        return null;
    }
};

type RootStackParamList = {
    RestaurantList: undefined;
    Profile: undefined;
    PartnerRegistration: undefined;
    DeliveryHistory: undefined;
    UserOrderHistory: undefined;
};

interface ProfileScreenProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Profile'>;
}

interface UserProfile {
    name: string;
    email: string;
    phone: string;
    address: string;
    profileImage?: string;
}

const PROFILE_STORAGE_KEY = '@FoodBuddy:userProfile';

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
    const { user, logout } = useAuth();
    const { theme, themeName, setTheme, availableThemes } = useTheme();

    const [profile, setProfile] = useState<UserProfile>({
        name: '',
        email: '',
        phone: '',
        address: '',
        profileImage: '',
    });

    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [themeModalVisible, setThemeModalVisible] = useState(false);
    const [settingsExpanded, setSettingsExpanded] = useState(false);

    // Preferences
    const [notifications, setNotifications] = useState(true);
    const [orderUpdates, setOrderUpdates] = useState(true);
    const [promotions, setPromotions] = useState(false);
    const [darkMode, setDarkMode] = useState(themeName === 'dark');

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        loadProfile();
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }),
        ]).start();
    }, [user]); // Re-load when user changes

    const loadProfile = async () => {
        try {
            // Start with user context data
            const baseProfile: UserProfile = {
                name: user?.name || '',
                email: user?.email || '',
                phone: (user as any)?.phone || '',
                address: (user as any)?.addresses?.[0]?.street || '',
                profileImage: (user as any)?.profileImage || '',
            };

            // Merge with any saved profile data
            const savedProfile = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
            if (savedProfile) {
                const parsed = JSON.parse(savedProfile);
                setProfile({ ...baseProfile, ...parsed });
            } else {
                setProfile(baseProfile);
            }

            // Load preferences
            const notifPref = await AsyncStorage.getItem('@FoodBuddy:notifications');
            const orderPref = await AsyncStorage.getItem('@FoodBuddy:orderUpdates');
            const promoPref = await AsyncStorage.getItem('@FoodBuddy:promotions');

            if (notifPref !== null) setNotifications(notifPref === 'true');
            if (orderPref !== null) setOrderUpdates(orderPref === 'true');
            if (promoPref !== null) setPromotions(promoPref === 'true');
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    };

    const saveProfile = async () => {
        setSaving(true);
        try {
            await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
            Alert.alert('Success', 'Profile updated successfully!');
            setIsEditing(false);
        } catch (error) {
            Alert.alert('Error', 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    const savePref = async (key: string, value: boolean) => {
        try {
            await AsyncStorage.setItem(`@FoodBuddy:${key}`, value.toString());
        } catch (error) {
            console.error('Error saving preference:', error);
        }
    };

    const pickProfileImage = async () => {
        const ImagePicker = getImagePickerModule();

        if (!ImagePicker) {
            Alert.alert(
                'Enter Image URL',
                'Please paste a valid image URL',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Enter URL',
                        onPress: () => {
                            Alert.prompt?.(
                                'Profile Image URL',
                                'Enter the URL of your profile image',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    {
                                        text: 'Save',
                                        onPress: (url: string | undefined) => {
                                            if (url) {
                                                setProfile({ ...profile, profileImage: url });
                                            }
                                        },
                                    },
                                ],
                                'plain-text',
                                profile.profileImage
                            );
                        },
                    },
                ]
            );
            return;
        }

        Alert.alert('Select Image', 'Choose an option', [
            {
                text: 'Camera',
                onPress: async () => {
                    try {
                        const result = await ImagePicker.launchCamera({
                            mediaType: 'photo',
                            quality: 0.8,
                            maxWidth: 512,
                            maxHeight: 512,
                            includeBase64: true,
                        });
                        if (result.assets?.[0]) {
                            const asset = result.assets[0];
                            const imageUri = asset.base64
                                ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                                : asset.uri;
                            setProfile({ ...profile, profileImage: imageUri || '' });
                        }
                    } catch (error) {
                        console.error('Camera error:', error);
                    }
                },
            },
            {
                text: 'Gallery',
                onPress: async () => {
                    try {
                        const result = await ImagePicker.launchImageLibrary({
                            mediaType: 'photo',
                            quality: 0.8,
                            maxWidth: 512,
                            maxHeight: 512,
                            includeBase64: true,
                        });
                        if (result.assets?.[0]) {
                            const asset = result.assets[0];
                            const imageUri = asset.base64
                                ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                                : asset.uri;
                            setProfile({ ...profile, profileImage: imageUri || '' });
                        }
                    } catch (error) {
                        console.error('Gallery error:', error);
                    }
                },
            },
            { text: 'Cancel', style: 'cancel' },
        ]);
    };

    const handleThemeChange = (newTheme: ThemeName) => {
        setTheme(newTheme);
        setDarkMode(newTheme === 'dark');
        setThemeModalVisible(false);
    };

    const handleDarkModeToggle = (value: boolean) => {
        setDarkMode(value);
        setTheme(value ? 'dark' : 'light');
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: logout,
            },
        ]);
    };

    const getThemeColor = (name: ThemeName) => {
        switch (name) {
            case 'light': return '#FFFFFF';
            case 'dark': return '#1E1E1E';
            case 'orange': return '#FF7A00';
            case 'blue': return '#3498DB';
            case 'green': return '#1ABC9C';
            default: return '#FF7A00';
        }
    };

    const styles = createStyles(theme.colors);

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.primaryDark]}
                style={styles.header}
            >
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profile</Text>
                <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
                    <Text style={styles.editBtnText}>{isEditing ? 'Cancel' : 'Edit'}</Text>
                </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    {/* Profile Card */}
                    <View style={styles.profileCard}>
                        <TouchableOpacity style={styles.avatarContainer} onPress={pickProfileImage}>
                            {profile.profileImage ? (
                                <Image source={{ uri: profile.profileImage }} style={styles.avatar} />
                            ) : (
                                <LinearGradient
                                    colors={[theme.colors.primary, theme.colors.primaryDark]}
                                    style={styles.avatarPlaceholder}
                                >
                                    <Text style={styles.avatarInitial}>
                                        {profile.name?.charAt(0)?.toUpperCase() || 'U'}
                                    </Text>
                                </LinearGradient>
                            )}
                            <View style={styles.cameraIcon}>
                                <Text style={styles.cameraIconText}>📷</Text>
                            </View>
                        </TouchableOpacity>

                        {isEditing ? (
                            <View style={styles.editForm}>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={profile.name}
                                        onChangeText={(text) => setProfile({ ...profile, name: text })}
                                        placeholder="Your name"
                                        placeholderTextColor={theme.colors.placeholder}
                                    />
                                </View>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Email</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={profile.email}
                                        onChangeText={(text) => setProfile({ ...profile, email: text })}
                                        placeholder="Email address"
                                        placeholderTextColor={theme.colors.placeholder}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                    />
                                </View>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Phone</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={profile.phone}
                                        onChangeText={(text) => setProfile({ ...profile, phone: text })}
                                        placeholder="Phone number"
                                        placeholderTextColor={theme.colors.placeholder}
                                        keyboardType="phone-pad"
                                    />
                                </View>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Address</Text>
                                    <TextInput
                                        style={[styles.input, styles.textArea]}
                                        value={profile.address}
                                        onChangeText={(text) => setProfile({ ...profile, address: text })}
                                        placeholder="Delivery address"
                                        placeholderTextColor={theme.colors.placeholder}
                                        multiline
                                        numberOfLines={3}
                                    />
                                </View>
                                <TouchableOpacity
                                    style={styles.saveBtn}
                                    onPress={saveProfile}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <ActivityIndicator color="#FFF" />
                                    ) : (
                                        <Text style={styles.saveBtnText}>Save Changes</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View style={styles.profileInfo}>
                                <Text style={styles.profileName}>{profile.name || 'Guest User'}</Text>
                                <Text style={styles.profileEmail}>{profile.email || 'No email set'}</Text>
                                {profile.phone && (
                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoIcon}>📱</Text>
                                        <Text style={styles.infoText}>{profile.phone}</Text>
                                    </View>
                                )}
                                {profile.address && (
                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoIcon}>📍</Text>
                                        <Text style={styles.infoText}>{profile.address}</Text>
                                    </View>
                                )}
                            </View>
                        )}
                    </View>

                    {/* Theme Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Appearance</Text>

                        <TouchableOpacity style={styles.menuItem} onPress={() => setThemeModalVisible(true)}>
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: theme.colors.primaryLight }]}>
                                    <Text>🎨</Text>
                                </View>
                                <Text style={styles.menuItemText}>Theme</Text>
                            </View>
                            <View style={styles.menuItemRight}>
                                <View style={[styles.themePreview, { backgroundColor: getThemeColor(themeName) }]} />
                                <Text style={styles.menuItemValue}>{themeName.charAt(0).toUpperCase() + themeName.slice(1)}</Text>
                                <Text style={styles.chevron}>›</Text>
                            </View>
                        </TouchableOpacity>

                        <View style={styles.menuItem}>
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#2D2D2D' }]}>
                                    <Text>🌙</Text>
                                </View>
                                <Text style={styles.menuItemText}>Dark Mode</Text>
                            </View>
                            <Switch
                                value={darkMode}
                                onValueChange={handleDarkModeToggle}
                                trackColor={{ false: '#E0E0E0', true: theme.colors.primary }}
                                thumbColor="#FFF"
                            />
                        </View>
                    </View>

                    {/* Notifications Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Notifications</Text>

                        <View style={styles.menuItem}>
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#E8F6F3' }]}>
                                    <Text>🔔</Text>
                                </View>
                                <Text style={styles.menuItemText}>Push Notifications</Text>
                            </View>
                            <Switch
                                value={notifications}
                                onValueChange={(val) => {
                                    setNotifications(val);
                                    savePref('notifications', val);
                                }}
                                trackColor={{ false: '#E0E0E0', true: theme.colors.primary }}
                                thumbColor="#FFF"
                            />
                        </View>

                        <View style={styles.menuItem}>
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#EBF5FB' }]}>
                                    <Text>📦</Text>
                                </View>
                                <Text style={styles.menuItemText}>Order Updates</Text>
                            </View>
                            <Switch
                                value={orderUpdates}
                                onValueChange={(val) => {
                                    setOrderUpdates(val);
                                    savePref('orderUpdates', val);
                                }}
                                trackColor={{ false: '#E0E0E0', true: theme.colors.primary }}
                                thumbColor="#FFF"
                            />
                        </View>

                        <View style={styles.menuItem}>
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#FEF9E7' }]}>
                                    <Text>🎁</Text>
                                </View>
                                <Text style={styles.menuItemText}>Promotions & Offers</Text>
                            </View>
                            <Switch
                                value={promotions}
                                onValueChange={(val) => {
                                    setPromotions(val);
                                    savePref('promotions', val);
                                }}
                                trackColor={{ false: '#E0E0E0', true: theme.colors.primary }}
                                thumbColor="#FFF"
                            />
                        </View>
                    </View>

                    {/* Account Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Account</Text>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => navigation.navigate('ActiveOrders' as any)}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#FFEBEE' }]}>
                                    <Text>🚚</Text>
                                </View>
                                <Text style={styles.menuItemText}>Track Active Orders</Text>
                            </View>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => {
                                if (user?.role === 'delivery') {
                                    navigation.navigate('DeliveryHistory');
                                } else {
                                    navigation.navigate('UserOrderHistory');
                                }
                            }}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#E8F6F3' }]}>
                                    <Text>📋</Text>
                                </View>
                                <Text style={styles.menuItemText}>Order History</Text>
                            </View>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => Alert.alert('Addresses', 'Manage saved addresses')}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#FDEDEC' }]}>
                                    <Text>🏠</Text>
                                </View>
                                <Text style={styles.menuItemText}>Saved Addresses</Text>
                            </View>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => Alert.alert('Payment', 'Manage payment methods')}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#EBF5FB' }]}>
                                    <Text>💳</Text>
                                </View>
                                <Text style={styles.menuItemText}>Payment Methods</Text>
                            </View>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => Alert.alert('Favorites', 'View favorite restaurants')}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#FCF3CF' }]}>
                                    <Text>❤️</Text>
                                </View>
                                <Text style={styles.menuItemText}>Favorites</Text>
                            </View>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Partner Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Partner Management</Text>

                        {user?.role === 'restaurant' ? (
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => Alert.alert('Dashboard', 'Switching to Partner Dashboard...')}
                            >
                                <View style={styles.menuItemLeft}>
                                    <View style={[styles.menuIcon, { backgroundColor: '#FF7A0020' }]}>
                                        <Text>🏪</Text>
                                    </View>
                                    <Text style={styles.menuItemText}>Go to Restaurant Dashboard</Text>
                                </View>
                                <Text style={styles.chevron}>›</Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => navigation.navigate('PartnerRegistration')}
                            >
                                <View style={styles.menuItemLeft}>
                                    <View style={[styles.menuIcon, { backgroundColor: '#2ECC7120' }]}>
                                        <Text>🤝</Text>
                                    </View>
                                    <Text style={styles.menuItemText}>Become a Partner</Text>
                                </View>
                                <Text style={styles.chevron}>›</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Support Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Support</Text>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => Linking.openURL('mailto:support@foodbuddy.com')}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#E8F8F5' }]}>
                                    <Text>📧</Text>
                                </View>
                                <Text style={styles.menuItemText}>Contact Us</Text>
                            </View>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => Alert.alert('Help', 'FAQ & Help Center')}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#FEF9E7' }]}>
                                    <Text>❓</Text>
                                </View>
                                <Text style={styles.menuItemText}>Help & FAQ</Text>
                            </View>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => Alert.alert('About', 'FoodBuddy v1.0.0\n\n© 2026 FoodBuddy Inc.')}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#F4ECF7' }]}>
                                    <Text>ℹ️</Text>
                                </View>
                                <Text style={styles.menuItemText}>About</Text>
                            </View>
                            <Text style={styles.menuItemValue}>v1.0.0</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                        <Text style={styles.logoutBtnText}>Log Out</Text>
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Made with ❤️ by FoodBuddy Team</Text>
                    </View>
                </Animated.View>
            </ScrollView>

            {/* Theme Selection Modal */}
            <Modal visible={themeModalVisible} transparent animationType="fade">
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setThemeModalVisible(false)}
                >
                    <View style={styles.themeModal}>
                        <Text style={styles.themeModalTitle}>Choose Theme</Text>
                        {availableThemes.map((t) => (
                            <TouchableOpacity
                                key={t}
                                style={[styles.themeOption, themeName === t && styles.themeOptionActive]}
                                onPress={() => handleThemeChange(t)}
                            >
                                <View style={[styles.themeColorDot, { backgroundColor: getThemeColor(t) }]} />
                                <Text style={[styles.themeOptionText, themeName === t && styles.themeOptionTextActive]}>
                                    {t.charAt(0).toUpperCase() + t.slice(1)}
                                </Text>
                                {themeName === t && <Text style={styles.checkmark}>✓</Text>}
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    backBtn: { padding: 8 },
    backBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
    editBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },

    content: { flex: 1 },

    profileCard: {
        backgroundColor: colors.card,
        margin: 16,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    avatarContainer: { position: 'relative', marginBottom: 16 },
    avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: colors.primary },
    avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center' },
    avatarInitial: { fontSize: 40, fontWeight: 'bold', color: '#FFF' },
    cameraIcon: { position: 'absolute', bottom: 0, right: 0, backgroundColor: colors.card, width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
    cameraIconText: { fontSize: 16 },

    profileInfo: { alignItems: 'center' },
    profileName: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 4 },
    profileEmail: { fontSize: 14, color: colors.textSecondary, marginBottom: 12 },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    infoIcon: { fontSize: 16, marginRight: 8 },
    infoText: { fontSize: 14, color: colors.textSecondary },

    editForm: { width: '100%' },
    inputGroup: { marginBottom: 16 },
    inputLabel: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
    input: { backgroundColor: colors.inputBackground, borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 12, padding: 14, fontSize: 16, color: colors.inputText },
    textArea: { height: 80, textAlignVertical: 'top' },
    saveBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
    saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

    section: { backgroundColor: colors.card, marginHorizontal: 16, marginBottom: 16, borderRadius: 16, padding: 16 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: colors.textSecondary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },

    menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.divider },
    menuItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    menuItemText: { fontSize: 16, color: colors.text },
    menuItemRight: { flexDirection: 'row', alignItems: 'center' },
    menuItemValue: { fontSize: 14, color: colors.textMuted, marginRight: 8 },
    chevron: { fontSize: 20, color: colors.textMuted },
    themePreview: { width: 20, height: 20, borderRadius: 10, marginRight: 8, borderWidth: 2, borderColor: colors.border },

    logoutBtn: { marginHorizontal: 16, marginVertical: 24, backgroundColor: '#E74C3C', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
    logoutBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

    footer: { alignItems: 'center', paddingBottom: 40 },
    footerText: { fontSize: 12, color: colors.textMuted },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    themeModal: { backgroundColor: colors.card, borderRadius: 20, padding: 24, width: '80%', maxWidth: 320 },
    themeModalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text, textAlign: 'center', marginBottom: 20 },
    themeOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.divider },
    themeOptionActive: { backgroundColor: colors.primaryLight, marginHorizontal: -8, paddingHorizontal: 8, borderRadius: 10 },
    themeColorDot: { width: 24, height: 24, borderRadius: 12, marginRight: 14, borderWidth: 2, borderColor: colors.border },
    themeOptionText: { fontSize: 16, color: colors.text, flex: 1 },
    themeOptionTextActive: { fontWeight: 'bold', color: colors.primary },
    checkmark: { fontSize: 18, color: colors.primary, fontWeight: 'bold' },
});

export default ProfileScreen;
