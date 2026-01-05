import React from 'react';
import { Image, StyleSheet } from 'react-native';

interface FoodBuddyLogoProps {
  width?: number;
  height?: number;
}

const FoodBuddyLogo: React.FC<FoodBuddyLogoProps> = ({ width = 100, height = 100 }) => {
  return (
    <Image
      source={require('./—Pngtree—food logo_8239825.png')}
      style={[styles.logo, { width, height }]}
      resizeMode="contain"
    />
  );
};

const styles = StyleSheet.create({
  logo: {
    // Additional styling can be added here if needed
  },
});

export default FoodBuddyLogo;