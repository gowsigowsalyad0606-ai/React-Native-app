# FoodBuddy - React Native Food Delivery App

A modern, fully-functional food delivery mobile application built with React Native, featuring a complete cart management system, smooth navigation, and premium UI/UX design.

## 🚀 Features

### Core Functionality
- **Authentication System**: Sign in/Sign up with form validation
- **Restaurant Discovery**: Browse and select from multiple restaurants
- **Dynamic Menu**: Rich menu items with categories, descriptions, and pricing
- **Advanced Cart Management**:
  - Add/remove items with quantity controls
  - Real-time total calculation
  - Persistent cart state across screens
  - Restaurant-specific cart (clears when switching restaurants)
- **Smooth Navigation**: Stack navigation with proper back handling
- **Order Summary**: Complete order review and confirmation

### UI/UX Excellence
- **Premium Design**: Clean, modern interface with consistent branding
- **Responsive Layout**: Optimized for various screen sizes
- **Smooth Animations**: Elegant transitions and micro-interactions
- **Accessibility**: Proper contrast ratios and touch targets
- **Loading States**: Professional loading indicators and empty states

### Technical Features
- **Context API**: Global state management for cart and authentication
- **TypeScript**: Full type safety throughout the application
- **React Navigation v6**: Advanced navigation with nested stacks
- **Real-time Updates**: Live cart total and item count updates
- **Error Handling**: Comprehensive error states and user feedback

## 🏗️ Architecture

### Project Structure
```
src/
├── components/
│   ├── FoodBuddyLogo.tsx      # Custom logo component
│   └── ...
├── contexts/
│   ├── AuthContext.tsx        # Authentication state management
│   └── CartContext.tsx        # Cart state management
├── screens/
│   ├── SplashScreen.tsx       # App launch screen
│   ├── SigninScreen.tsx       # User authentication
│   ├── SignupScreen.tsx       # User registration
│   ├── RestaurantList.tsx     # Restaurant selection
│   ├── Menu.tsx              # Restaurant menu with cart integration
│   ├── Cart.tsx              # Shopping cart with full functionality
│   └── OrderSummary.tsx      # Order confirmation
├── navigation/
│   └── AppNavigator.tsx      # Main navigation configuration
└── App.tsx                   # Root component with providers
```

### State Management

#### CartContext
```typescript
interface CartContextType {
  cartItems: CartItem[];
  cartTotal: number;
  cartItemCount: number;
  currentRestaurant: { id: string; name: string } | null;
  addToCart: (item, restaurantId, restaurantName) => void;
  removeFromCart: (itemId) => void;
  updateQuantity: (itemId, quantity) => void;
  clearCart: () => void;
  isItemInCart: (itemId) => boolean;
  getItemQuantity: (itemId) => number;
}
```

#### AuthContext
```typescript
interface AuthContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  splashShown: boolean;
  setSplashShown: (shown) => void;
}
```

## 🎨 Design System

### Colors
- **Primary Orange**: `#FF7A00` - Buttons, headers, accents
- **Secondary Green**: `#2ECC71` - Success states, confirmations
- **Background**: `#FFFFFF` - Main background
- **Surface**: `#F8F9FA` - Cards, secondary backgrounds
- **Text Primary**: `#333333` - Main text
- **Text Secondary**: `#666666` - Secondary text

### Typography
- **Font Family**: Poppins (Regular, Medium, SemiBold, Bold)
- **Scale**: 12px to 28px with consistent ratios
- **Line Heights**: Optimized for readability

### Components
- **Buttons**: Rounded corners, consistent padding, shadow effects
- **Cards**: Subtle shadows, rounded corners, proper spacing
- **Inputs**: Clean borders, focus states, validation feedback
- **Navigation**: Consistent header styling with cart indicator

## 🔧 Technical Implementation

### Navigation Flow
```
Splash Screen → Auth Stack → Main Stack
                              ├── Restaurant List
                              ├── Menu (with cart integration)
                              ├── Cart (global access via header)
                              └── Order Summary
```

### Cart Logic
- **Single Restaurant**: Cart clears when switching restaurants
- **Quantity Management**: Increment/decrement with validation
- **Persistence**: State maintained across navigation
- **Real-time Updates**: Total and count update instantly

### Key Components

#### Cart Screen Features
- **Quantity Controls**: + and - buttons with validation
- **Remove Items**: Individual item removal with confirmation
- **Clear Cart**: Bulk removal with confirmation dialog
- **Empty State**: Friendly empty cart with call-to-action
- **Real-time Total**: Dynamic price calculation

#### Menu Screen Features
- **Category Organization**: Items grouped by type
- **Cart Indicators**: Visual feedback for items in cart
- **Quick Access**: Floating cart button with item count
- **Rich Content**: Descriptions, pricing, and visual elements

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- React Native CLI
- Android Studio (for Android)
- Xcode (for iOS)

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd foodbuddy

# Install dependencies
npm install

# For iOS
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

### Build Commands
```bash
# Android APK
npm run build:android

# iOS Archive
npm run build:ios
```

## 📱 Usage Guide

### For Users
1. **Launch**: App shows splash screen with logo animation
2. **Authenticate**: Sign in or create account
3. **Browse**: Select restaurant from curated list
4. **Order**: Add items to cart with quantity controls
5. **Checkout**: Review order and confirm purchase

### For Developers
- **Navigation**: Use `navigation.navigate()` for stack navigation
- **Cart**: Import `useCart()` hook for cart operations
- **Styling**: Follow established design tokens
- **State**: Use Context API for global state management

## 🧪 Testing

### Manual Testing Checklist
- [ ] Authentication flow works correctly
- [ ] Restaurant selection and navigation
- [ ] Menu loading and item addition
- [ ] Cart quantity controls and calculations
- [ ] Order summary and confirmation
- [ ] Back navigation and state persistence
- [ ] Empty states and error handling

### Edge Cases Covered
- Empty cart navigation
- Switching between restaurants
- Invalid quantities
- Network errors (future implementation)
- Authentication state changes

## 🔮 Future Enhancements

### Phase 2 Features
- **User Profiles**: Account management and preferences
- **Order History**: Past orders and reordering
- **Favorites**: Save favorite restaurants and items
- **Search & Filters**: Advanced restaurant discovery
- **Real-time Tracking**: Order status updates
- **Payment Integration**: Secure payment processing

### Technical Improvements
- **Redux Toolkit**: For complex state management
- **React Query**: API state management and caching
- **Offline Support**: Local storage and sync
- **Push Notifications**: Order updates and promotions
- **Analytics**: User behavior tracking

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

For support, email support@foodbuddy.com or join our Discord community.

---

**Built with ❤️ using React Native**

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
