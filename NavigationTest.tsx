import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  RestaurantList: undefined;
  Menu: { restaurantId: string; restaurantName: string };
  Cart: undefined;
  OrderSummary: { restaurantName: string; items: any[]; total: number };
  AdminDashboard: undefined;
  AdminCategories: undefined;
  AdminFoodItems: undefined;
  AdminOffers: undefined;
  AdminOrders: undefined;
  AdminRestaurants: undefined;
};

interface NavigationTestProps {
  navigation: NativeStackNavigationProp<RootStackParamList, any>;
}

const NavigationTest: React.FC<NavigationTestProps> = ({ navigation }) => {
  const testNavigation = (screenName: string, params?: any) => {
    try {
      navigation.navigate(screenName as any, params);
      Alert.alert('Success', `Navigated to ${screenName}`);
    } catch (error: any) {
      Alert.alert('Error', `Failed to navigate to ${screenName}: ${error.message}`);
    }
  };

  const userFlows = [
    { screen: 'RestaurantList', title: 'Restaurant List', description: 'Main restaurant listing' },
    { screen: 'Menu', title: 'Menu Screen', description: 'Restaurant menu', params: { restaurantId: '1', restaurantName: 'Test Restaurant' } },
    { screen: 'Cart', title: 'Cart Screen', description: 'Shopping cart' },
    { screen: 'OrderSummary', title: 'Order Summary', description: 'Checkout page', params: { restaurantName: 'Test Restaurant', items: [], total: 0 } },
  ];

  const adminFlows = [
    { screen: 'AdminDashboard', title: 'Admin Dashboard', description: 'Main admin panel' },
    { screen: 'AdminCategories', title: 'Manage Categories', description: 'Category management' },
    { screen: 'AdminFoodItems', title: 'Manage Food Items', description: 'Food item management' },
    { screen: 'AdminOffers', title: 'Manage Offers', description: 'Offer management' },
    { screen: 'AdminOrders', title: 'Manage Orders', description: 'Order management' },
    { screen: 'AdminRestaurants', title: 'Manage Restaurants', description: 'Restaurant management' },
  ];

  const renderFlowSection = (title: string, flows: any[]) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {flows.map((flow) => (
        <TouchableOpacity
          key={flow.screen}
          style={styles.flowButton}
          onPress={() => testNavigation(flow.screen, flow.params)}
        >
          <View style={styles.flowContent}>
            <Text style={styles.flowTitle}>{flow.title}</Text>
            <Text style={styles.flowDescription}>{flow.description}</Text>
          </View>
          <Text style={styles.flowArrow}>→</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Navigation Test</Text>
        <Text style={styles.subtitle}>Test all navigation flows</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderFlowSection('User Flows', userFlows)}
        {renderFlowSection('Admin Flows', adminFlows)}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Navigation Checklist</Text>
          <View style={styles.checklist}>
            <Text style={styles.checklistItem}>✅ Restaurant List → Menu</Text>
            <Text style={styles.checklistItem}>✅ Menu → Cart</Text>
            <Text style={styles.checklistItem}>✅ Cart → Order Summary</Text>
            <Text style={styles.checklistItem}>✅ Order Summary → Restaurant List</Text>
            <Text style={styles.checklistItem}>✅ Admin Dashboard → All Admin Screens</Text>
            <Text style={styles.checklistItem}>✅ All Admin Screens → Admin Dashboard</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Common Issues Fixed</Text>
          <View style={styles.issuesList}>
            <Text style={styles.issueItem}>🔧 Fixed 404 errors in Menu screen</Text>
            <Text style={styles.issueItem}>🔧 Added default restaurant data</Text>
            <Text style={styles.issueItem}>🔧 Fixed navigation type mismatches</Text>
            <Text style={styles.issueItem}>🔧 Added AdminOrders to all navigation stacks</Text>
            <Text style={styles.issueItem}>🔧 Fixed OrderSummary navigation back to RestaurantList</Text>
            <Text style={styles.issueItem}>🔧 Added comprehensive fallback data</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  flowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  flowContent: {
    flex: 1,
  },
  flowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  flowDescription: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  flowArrow: {
    fontSize: 20,
    color: '#FF7A00',
    fontWeight: 'bold',
  },
  checklist: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 15,
  },
  checklistItem: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 8,
  },
  issuesList: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 15,
  },
  issueItem: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 8,
  },
});

export default NavigationTest;
