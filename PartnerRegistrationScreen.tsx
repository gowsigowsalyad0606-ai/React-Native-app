import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';
import { Image } from 'react-native';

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

const PartnerRegistrationScreen = ({ navigation }: any) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: 'Pizza Palace',
        description: 'Authentic wood-fired pizzas with fresh ingredients and premium toppings.',
        fssaiNumber: '12345678901234',
        gstin: '29AAAAA0000A1Z5',
        address: {
            street: '123 Main Street, Sector 4',
            city: 'Bangalore',
            state: 'Karnataka',
            zipCode: '560001',
        },
        contact: {
            phone: '+91 9876543210',
            email: 'partner@pizzapalace.com',
        },
        image: '',
    });
    const [selectedImage, setSelectedImage] = useState<any>(null);

    const pickImage = async () => {
        const ImagePicker = getImagePickerModule();

        if (!ImagePicker) {
            Alert.alert(
                'Image Picker Not Available',
                'Please enter the image URL manually or install react-native-image-picker.',
                [{ text: 'OK' }]
            );
            return;
        }

        Alert.alert(
            'Restaurant Image',
            'Choose an option',
            [
                {
                    text: 'Camera',
                    onPress: async () => {
                        try {
                            const result = await ImagePicker.launchCamera({
                                mediaType: 'photo',
                                quality: 0.7,
                                maxWidth: 1024,
                                maxHeight: 1024,
                                includeBase64: true,
                            });

                            if (result.assets && result.assets[0]) {
                                const asset = result.assets[0];
                                setSelectedImage(asset);
                                const imageUri = asset.base64
                                    ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                                    : asset.uri;
                                setFormData({ ...formData, image: imageUri || '' });
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to open camera');
                        }
                    },
                },
                {
                    text: 'Gallery',
                    onPress: async () => {
                        try {
                            const result = await ImagePicker.launchImageLibrary({
                                mediaType: 'photo',
                                quality: 0.7,
                                maxWidth: 1024,
                                maxHeight: 1024,
                                includeBase64: true,
                            });

                            if (result.assets && result.assets[0]) {
                                const asset = result.assets[0];
                                setSelectedImage(asset);
                                const imageUri = asset.base64
                                    ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                                    : asset.uri;
                                setFormData({ ...formData, image: imageUri || '' });
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to open gallery');
                        }
                    },
                },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const handleRegister = async () => {
        // Basic validation
        const { name, description, fssaiNumber, gstin, address, contact } = formData;
        if (!name || !description || !fssaiNumber || !gstin ||
            !address.street || !address.city || !address.state || !address.zipCode ||
            !contact.phone || !contact.email) {
            Alert.alert('Required Fields', 'Please fill in all fields marked with *');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(contact.email)) {
            Alert.alert('Invalid Email', 'Please enter a valid business email address');
            return;
        }

        try {
            setLoading(true);
            const response = await api.registerPartner(formData);
            if (response.success) {
                Alert.alert(
                    'Success!',
                    'Your application has been submitted and is pending admin approval.',
                    [{ text: 'OK', onPress: () => navigation.navigate('Profile') }]
                );
            } else {
                let errorMsg = response.message || 'Failed to submit application';
                if (response.errors && Array.isArray(response.errors) && response.errors.length > 0) {
                    errorMsg = response.errors.map((e: any) => `${e.path || e.param}: ${e.msg}`).join('\n');
                }
                Alert.alert('Validation Error', errorMsg);
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const updateAddress = (field: string, value: string) => {
        setFormData({
            ...formData,
            address: { ...formData.address, [field]: value },
        });
    };

    const updateContact = (field: string, value: string) => {
        setFormData({
            ...formData,
            contact: { ...formData.contact, [field]: value },
        });
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <LinearGradient colors={['#FF7A00', '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Partner Registration</Text>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>Restaurant Details</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Restaurant Name * (e.g. Pizza Palace)"
                    placeholderTextColor="#999"
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Description * (Tell us about your cuisine and specialty)"
                    placeholderTextColor="#999"
                    multiline
                    numberOfLines={3}
                    value={formData.description}
                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                />

                <Text style={styles.sectionTitle}>Restaurant Image</Text>
                <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                    {formData.image ? (
                        <Image source={{ uri: formData.image }} style={styles.previewImage} />
                    ) : (
                        <View style={styles.imagePlaceholder}>
                            <Text style={styles.imagePlaceholderText}>📸 Add Restaurant Photo</Text>
                        </View>
                    )}
                </TouchableOpacity>
                <TextInput
                    style={styles.input}
                    placeholder="Or enter image URL"
                    placeholderTextColor="#999"
                    value={formData.image}
                    onChangeText={(text) => setFormData({ ...formData, image: text })}
                />

                <Text style={styles.sectionTitle}>Compliance Info</Text>
                <TextInput
                    style={styles.input}
                    placeholder="FSSAI License Number * (14-digit number)"
                    placeholderTextColor="#999"
                    value={formData.fssaiNumber}
                    onChangeText={(text) => setFormData({ ...formData, fssaiNumber: text })}
                />
                <TextInput
                    style={styles.input}
                    placeholder="GSTIN * (15-digit identification number)"
                    placeholderTextColor="#999"
                    value={formData.gstin}
                    onChangeText={(text) => setFormData({ ...formData, gstin: text })}
                />

                <Text style={styles.sectionTitle}>Address</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Street Address * (e.g. 123 Main St, Sector 4)"
                    placeholderTextColor="#999"
                    value={formData.address.street}
                    onChangeText={(text) => updateAddress('street', text)}
                />
                <View style={styles.row}>
                    <TextInput
                        style={[styles.input, { flex: 1, marginRight: 10 }]}
                        placeholder="City * (e.g. Mumbai)"
                        placeholderTextColor="#999"
                        value={formData.address.city}
                        onChangeText={(text) => updateAddress('city', text)}
                    />
                    <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="State * (e.g. MH)"
                        placeholderTextColor="#999"
                        value={formData.address.state}
                        onChangeText={(text) => updateAddress('state', text)}
                    />
                </View>
                <TextInput
                    style={styles.input}
                    placeholder="Zip Code * (6-digit PIN)"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={formData.address.zipCode}
                    onChangeText={(text) => updateAddress('zipCode', text)}
                />

                <Text style={styles.sectionTitle}>Contact Info</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Business Phone * (e.g. +91 98765 43210)"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                    value={formData.contact.phone}
                    onChangeText={(text) => updateContact('phone', text)}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Business Email * (e.g. partner@pizza.com)"
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                    value={formData.contact.email}
                    onChangeText={(text) => updateContact('email', text)}
                />

                <TouchableOpacity
                    style={[styles.submitBtn, loading && styles.disabledBtn]}
                    onPress={handleRegister}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.submitBtnText}>Submit Application</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backBtn: {
        padding: 8,
    },
    backBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFF',
        marginLeft: 10,
    },
    content: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 20,
        marginBottom: 10,
    },
    input: {
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        marginBottom: 15,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    submitBtn: {
        backgroundColor: '#FF7A00',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 50,
    },
    submitBtnText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    disabledBtn: {
        backgroundColor: '#CCC',
    },
    imagePicker: {
        width: '100%',
        height: 180,
        backgroundColor: '#EEE',
        borderRadius: 12,
        marginBottom: 15,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#DDD',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        alignItems: 'center',
    },
    imagePlaceholderText: {
        color: '#666',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default PartnerRegistrationScreen;
