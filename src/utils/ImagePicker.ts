/**
 * Image Picker Utility for FoodBuddy Admin
 * 
 * This utility provides image picking and upload functionality using react-native-image-picker.
 * 
 * SETUP REQUIRED:
 * Run: npm install react-native-image-picker
 * 
 * For Android, add to android/app/src/main/AndroidManifest.xml:
 * <uses-permission android:name="android.permission.CAMERA" />
 * <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
 * <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
 * 
 * For iOS, add to ios/YourApp/Info.plist:
 * <key>NSPhotoLibraryUsageDescription</key>
 * <string>Access to photo library to select images</string>
 * <key>NSCameraUsageDescription</key>
 * <string>Access to camera to take photos</string>
 */

import { Alert, Platform } from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse, ImageLibraryOptions, CameraOptions } from 'react-native-image-picker';
import Config from './config';

export interface ImageAsset {
    uri: string;
    type: string;
    fileName: string;
    fileSize?: number;
    width?: number;
    height?: number;
    base64?: string;
}

// Options for image picker
const imagePickerOptions: ImageLibraryOptions & CameraOptions = {
    mediaType: 'photo',
    quality: 0.8,
    maxWidth: 1024,
    maxHeight: 1024,
    includeBase64: true, // For preview and upload
};

/**
 * Pick an image from the device gallery
 */
export const pickImageFromGallery = async (): Promise<ImageAsset | null> => {
    try {
        const result: ImagePickerResponse = await launchImageLibrary(imagePickerOptions);

        if (result.didCancel) {
            console.log('User cancelled image picker');
            return null;
        }

        if (result.errorCode) {
            console.error('ImagePicker Error:', result.errorMessage);
            Alert.alert('Error', result.errorMessage || 'Failed to pick image');
            return null;
        }

        if (result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            return {
                uri: asset.uri || '',
                type: asset.type || 'image/jpeg',
                fileName: asset.fileName || `image_${Date.now()}.jpg`,
                fileSize: asset.fileSize,
                width: asset.width,
                height: asset.height,
                base64: asset.base64,
            };
        }

        return null;
    } catch (error) {
        console.error('Pick image error:', error);
        Alert.alert('Error', 'Failed to pick image');
        return null;
    }
};

/**
 * Take a photo using the camera
 */
export const takePhoto = async (): Promise<ImageAsset | null> => {
    try {
        const result: ImagePickerResponse = await launchCamera(imagePickerOptions);

        if (result.didCancel) {
            console.log('User cancelled camera');
            return null;
        }

        if (result.errorCode) {
            console.error('Camera Error:', result.errorMessage);
            Alert.alert('Error', result.errorMessage || 'Failed to take photo');
            return null;
        }

        if (result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            return {
                uri: asset.uri || '',
                type: asset.type || 'image/jpeg',
                fileName: asset.fileName || `photo_${Date.now()}.jpg`,
                fileSize: asset.fileSize,
                width: asset.width,
                height: asset.height,
                base64: asset.base64,
            };
        }

        return null;
    } catch (error) {
        console.error('Take photo error:', error);
        Alert.alert('Error', 'Failed to take photo');
        return null;
    }
};

/**
 * Show action sheet to choose between camera and gallery
 */
export const showImagePickerOptions = (): Promise<ImageAsset | null> => {
    return new Promise((resolve) => {
        Alert.alert(
            'Select Image',
            'Choose an option',
            [
                {
                    text: 'Camera',
                    onPress: async () => {
                        const result = await takePhoto();
                        resolve(result);
                    },
                },
                {
                    text: 'Gallery',
                    onPress: async () => {
                        const result = await pickImageFromGallery();
                        resolve(result);
                    },
                },
                {
                    text: 'Cancel',
                    style: 'cancel',
                    onPress: () => resolve(null),
                },
            ]
        );
    });
};

/**
 * Upload image to server
 * Returns the uploaded image URL
 */
export const uploadImage = async (
    image: ImageAsset,
    endpoint: string = '/upload'
): Promise<string | null> => {
    try {
        const formData = new FormData();

        formData.append('image', {
            uri: Platform.OS === 'ios' ? image.uri.replace('file://', '') : image.uri,
            type: image.type,
            name: image.fileName,
        } as any);

        const response = await fetch(`${Config.API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            body: formData,
        });

        const data = await response.json();

        if (data.success) {
            return data.imageUrl || data.url || data.path;
        }

        console.error('Upload error:', data.message);
        return null;
    } catch (error) {
        console.error('Upload image error:', error);
        return null;
    }
};

/**
 * Get base64 data URL for preview
 */
export const getImageDataUrl = (image: ImageAsset): string => {
    if (image.base64) {
        return `data:${image.type};base64,${image.base64}`;
    }
    return image.uri;
};

/**
 * Generate a placeholder image URL
 */
export const getPlaceholderImage = (type: 'restaurant' | 'food' | 'user' = 'food'): string => {
    switch (type) {
        case 'restaurant':
            return 'https://via.placeholder.com/400x300/FF7A00/FFFFFF?text=Restaurant';
        case 'food':
            return 'https://via.placeholder.com/400x300/2ECC71/FFFFFF?text=Food+Item';
        case 'user':
            return 'https://via.placeholder.com/200x200/3498DB/FFFFFF?text=User';
        default:
            return 'https://via.placeholder.com/400x300/95A5A6/FFFFFF?text=No+Image';
    }
};

export default {
    pickImageFromGallery,
    takePhoto,
    showImagePickerOptions,
    uploadImage,
    getImageDataUrl,
    getPlaceholderImage,
};
