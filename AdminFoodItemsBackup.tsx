import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  AdminDashboard: undefined;
  AdminCategories: undefined;
  AdminFoodItems: undefined;
  AdminOffers: undefined;
  AdminRestaurants: undefined;
};

interface AdminFoodItemsProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminFoodItems'>;
}

const AdminFoodItems: React.FC<AdminFoodItemsProps> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manage Food Items</Text>
      <Text>Food items management coming soon...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F8F9FA',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333333',
  },
});

export default AdminFoodItems;
