import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  FlatList,
  Switch,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  ManageOffers: undefined;
  AddOffer: undefined;
  EditOffer: { offerId: string };
  AdminDashboard: undefined;
};

interface Offer {
  _id: string;
  title: string;
  description: string;
  type: 'PERCENTAGE' | 'FIXED' | 'BUY_ONE_GET_ONE';
  value: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  applicableRestaurants: string[];
  applicableMenuItems: string[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageLimit?: number;
  usageCount: number;
  createdAt: string;
}

interface ManageOffersProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ManageOffers'>;
}

const ManageOffers: React.FC<ManageOffersProps> = ({ navigation }) => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    try {
      // This would be implemented in the backend
      // const response = await api.getOffers();
      // if (response.success) {
      //   setOffers(response.data);
      // }
      
      // Mock data for now
      setOffers([
        {
          _id: '1',
          title: 'Weekend Special',
          description: 'Get 20% off on all orders above $50',
          type: 'PERCENTAGE',
          value: 20,
          minOrderAmount: 50,
          applicableRestaurants: ['all'],
          applicableMenuItems: [],
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          isActive: true,
          usageLimit: 1000,
          usageCount: 156,
          createdAt: '2024-01-01T00:00:00Z',
        },
        {
          _id: '2',
          title: 'Free Delivery',
          description: 'Free delivery on orders above $30',
          type: 'FIXED',
          value: 5,
          minOrderAmount: 30,
          applicableRestaurants: ['all'],
          applicableMenuItems: [],
          startDate: '2024-01-01',
          endDate: '2024-06-30',
          isActive: false,
          usageLimit: 500,
          usageCount: 89,
          createdAt: '2024-01-01T00:00:00Z',
        },
      ]);
    } catch (error) {
      console.error('Failed to load offers:', error);
      Alert.alert('Error', 'Failed to load offers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleToggleOffer = async (offerId: string, currentStatus: boolean) => {
    try {
      // This would be implemented in the backend
      // await api.toggleOfferStatus(offerId);
      
      Alert.alert(
        'Toggle Offer',
        `Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this offer?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: currentStatus ? 'Deactivate' : 'Activate',
            style: currentStatus ? 'destructive' : 'default',
            onPress: () => {
              setOffers(prev => 
                prev.map(offer => 
                  offer._id === offerId 
                    ? { ...offer, isActive: !currentStatus }
                    : offer
                )
              );
              Alert.alert('Success', `Offer ${currentStatus ? 'deactivated' : 'activated'} successfully`);
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update offer status');
    }
  };

  const handleDeleteOffer = (offerId: string) => {
    Alert.alert(
      'Delete Offer',
      'Are you sure you want to delete this offer? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // await api.deleteOffer(offerId);
              setOffers(prev => prev.filter(offer => offer._id !== offerId));
              Alert.alert('Success', 'Offer deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete offer');
            }
          },
        },
      ]
    );
  };

  const getOfferTypeDisplay = (type: string) => {
    switch (type) {
      case 'PERCENTAGE': return '% Off';
      case 'FIXED': return '$ Off';
      case 'BUY_ONE_GET_ONE': return 'BOGO';
      default: return type;
    }
  };

  const getOfferValueDisplay = (offer: Offer) => {
    switch (offer.type) {
      case 'PERCENTAGE': return `${offer.value}%`;
      case 'FIXED': return `$${offer.value}`;
      case 'BUY_ONE_GET_ONE': return 'Buy 1 Get 1';
      default: return `${offer.value}`;
    }
  };

  const renderOffer = ({ item }: { item: Offer }) => (
    <View style={styles.offerCard}>
      <View style={styles.offerHeader}>
        <View style={styles.offerTitleContainer}>
          <Text style={styles.offerTitle}>{item.title}</Text>
          <View style={[styles.offerTypeBadge, { backgroundColor: '#FF7A00' }]}>
            <Text style={styles.offerTypeText}>{getOfferTypeDisplay(item.type)}</Text>
          </View>
        </View>
        <Switch
          value={item.isActive}
          onValueChange={() => handleToggleOffer(item._id, item.isActive)}
          trackColor={{ false: '#E0E0E0', true: '#FF7A00' }}
          thumbColor={item.isActive ? '#FFFFFF' : '#FFFFFF'}
        />
      </View>

      <Text style={styles.offerDescription}>{item.description}</Text>

      <View style={styles.offerDetails}>
        <View style={styles.offerDetailRow}>
          <Text style={styles.offerDetailLabel}>Discount:</Text>
          <Text style={styles.offerDetailValue}>{getOfferValueDisplay(item)}</Text>
        </View>
        {item.minOrderAmount && (
          <View style={styles.offerDetailRow}>
            <Text style={styles.offerDetailLabel}>Min Order:</Text>
            <Text style={styles.offerDetailValue}>${item.minOrderAmount}</Text>
          </View>
        )}
        <View style={styles.offerDetailRow}>
          <Text style={styles.offerDetailLabel}>Usage:</Text>
          <Text style={styles.offerDetailValue}>
            {item.usageCount}/{item.usageLimit || '∞'}
          </Text>
        </View>
        <View style={styles.offerDetailRow}>
          <Text style={styles.offerDetailLabel}>Valid Until:</Text>
          <Text style={styles.offerDetailValue}>
            {new Date(item.endDate).toLocaleDateString()}
          </Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => navigation.navigate('EditOffer', { offerId: item._id })}
        >
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteOffer(item._id)}
        >
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A00" />
        <Text style={styles.loadingText}>Loading offers...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Manage Offers</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddOffer')}>
          <Text style={styles.addButton}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{offers.filter(o => o.isActive).length}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{offers.filter(o => !o.isActive).length}</Text>
          <Text style={styles.statLabel}>Inactive</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {offers.reduce((sum, offer) => sum + offer.usageCount, 0)}
          </Text>
          <Text style={styles.statLabel}>Total Uses</Text>
        </View>
      </View>

      <FlatList
        data={offers}
        renderItem={renderOffer}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          loadOffers();
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No offers found</Text>
            <TouchableOpacity
              style={styles.addFirstButton}
              onPress={() => navigation.navigate('AddOffer')}
            >
              <Text style={styles.addFirstButtonText}>Create Your First Offer</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 10,
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    fontSize: 16,
    color: '#FF7A00',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  addButton: {
    fontSize: 16,
    color: '#2ECC71',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF7A00',
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  listContainer: {
    padding: 20,
  },
  offerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  offerTitleContainer: {
    flex: 1,
    marginRight: 15,
  },
  offerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  offerTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  offerTypeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  offerDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 15,
    lineHeight: 20,
  },
  offerDetails: {
    marginBottom: 15,
  },
  offerDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  offerDetailLabel: {
    fontSize: 14,
    color: '#666666',
  },
  offerDetailValue: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  editButton: {
    backgroundColor: '#3498DB',
  },
  deleteButton: {
    backgroundColor: '#E74C3C',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666666',
    marginBottom: 20,
  },
  addFirstButton: {
    backgroundColor: '#FF7A00',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addFirstButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ManageOffers;
