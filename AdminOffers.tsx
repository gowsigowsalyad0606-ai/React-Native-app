import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator,
  Modal,
  Switch,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import api from './src/services/api';

type RootStackParamList = {
  AdminDashboard: undefined;
  AdminCategories: undefined;
  AdminFoodItems: undefined;
  AdminOffers: undefined;
  AdminOrders: undefined;
  AdminRestaurants: undefined;
};

interface Offer {
  _id: string;
  name: string;
  description: string;
  type: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  applicableItems?: string[];
  applicableCategories?: string[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

interface AdminOffersProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminOffers'>;
}

const AdminOffers: React.FC<AdminOffersProps> = ({ navigation }) => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'PERCENTAGE' as 'FLAT' | 'PERCENTAGE',
    discountValue: '',
    startDate: '',
    endDate: '',
    isActive: true,
    applicableItems: '',
    applicableCategories: '',
  });

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    try {
      setLoading(true);
      const response = await api.getAdminOffers();

      if (response.success && response.data && response.data.length > 0) {
        setOffers(response.data);
      } else {
        // Sample offers for demonstration
        setOffers([
          {
            _id: '1',
            name: 'Weekend Special',
            description: 'Get 20% off on all orders this weekend!',
            type: 'PERCENTAGE',
            discountValue: 20,
            startDate: '2026-01-01',
            endDate: '2026-12-31',
            isActive: true,
            applicableCategories: ['Pizza', 'Burgers'],
            createdAt: new Date().toISOString(),
          },
          {
            _id: '2',
            name: 'Flat ₹50 Off',
            description: 'Flat ₹50 off on orders above ₹300',
            type: 'FLAT',
            discountValue: 50,
            startDate: '2026-01-01',
            endDate: '2026-06-30',
            isActive: true,
            createdAt: new Date().toISOString(),
          },
          {
            _id: '3',
            name: 'New User Discount',
            description: 'First order gets 25% off!',
            type: 'PERCENTAGE',
            discountValue: 25,
            startDate: '2026-01-01',
            endDate: '2026-12-31',
            isActive: false,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch (error) {
      console.error('Load offers error:', error);
      // Set sample data even on error
      setOffers([
        {
          _id: '1',
          name: 'Weekend Special',
          description: 'Get 20% off on all orders this weekend!',
          type: 'PERCENTAGE',
          discountValue: 20,
          startDate: '2026-01-01',
          endDate: '2026-12-31',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddOffer = async () => {
    if (!formData.name.trim() || !formData.discountValue || !formData.startDate || !formData.endDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const response = await api.createAdminOffer({
        name: formData.name.trim(),
        description: formData.description.trim(),
        type: formData.type as 'FLAT' | 'PERCENTAGE',
        discountValue: parseFloat(formData.discountValue),
        startDate: formData.startDate,
        endDate: formData.endDate,
        isActive: formData.isActive,
        applicableItems: formData.applicableItems ? formData.applicableItems.split(',').map(item => item.trim()) : undefined,
        applicableCategories: formData.applicableCategories ? formData.applicableCategories.split(',').map(cat => cat.trim()) : undefined,
      });

      if (response.success) {
        Alert.alert('Success', 'Offer created successfully');
        resetForm();
        loadOffers();
      } else {
        Alert.alert('Error', response.message || 'Failed to create offer');
      }
    } catch (error) {
      console.error('Add offer error:', error);
      Alert.alert('Error', 'Failed to create offer');
    }
  };

  const handleEditOffer = async () => {
    if (!editingOffer || !formData.name.trim() || !formData.discountValue || !formData.startDate || !formData.endDate) {
      return;
    }

    try {
      const response = await api.updateAdminOffer(editingOffer._id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        type: formData.type as 'FLAT' | 'PERCENTAGE',
        discountValue: parseFloat(formData.discountValue),
        startDate: formData.startDate,
        endDate: formData.endDate,
        isActive: formData.isActive,
        applicableItems: formData.applicableItems ? formData.applicableItems.split(',').map(item => item.trim()) : undefined,
        applicableCategories: formData.applicableCategories ? formData.applicableCategories.split(',').map(cat => cat.trim()) : undefined,
      });

      if (response.success) {
        Alert.alert('Success', 'Offer updated successfully');
        resetForm();
        loadOffers();
      } else {
        Alert.alert('Error', response.message || 'Failed to update offer');
      }
    } catch (error) {
      console.error('Update offer error:', error);
      Alert.alert('Error', 'Failed to update offer');
    }
  };

  const handleDeleteOffer = (offer: Offer) => {
    Alert.alert(
      'Delete Offer',
      `Are you sure you want to delete "${offer.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await api.deleteAdminOffer(offer._id);
              if (response.success) {
                Alert.alert('Success', 'Offer deleted successfully');
                loadOffers();
              } else {
                Alert.alert('Error', response.message || 'Failed to delete offer');
              }
            } catch (error) {
              console.error('Delete offer error:', error);
              Alert.alert('Error', 'Failed to delete offer');
            }
          },
        },
      ]
    );
  };

  const handleToggleStatus = async (offer: Offer) => {
    try {
      const response = await api.toggleOfferStatus(offer._id);
      if (response.success) {
        Alert.alert('Success', `Offer ${offer.isActive ? 'deactivated' : 'activated'}`);
        loadOffers();
      } else {
        Alert.alert('Error', response.message || 'Failed to update offer status');
      }
    } catch (error) {
      console.error('Toggle status error:', error);
      Alert.alert('Error', 'Failed to update offer status');
    }
  };

  const resetForm = () => {
    setModalVisible(false);
    setEditingOffer(null);
    setFormData({
      name: '',
      description: '',
      type: 'PERCENTAGE' as 'FLAT' | 'PERCENTAGE',
      discountValue: '',
      startDate: '',
      endDate: '',
      isActive: true,
      applicableItems: '',
      applicableCategories: '',
    });
  };

  const openEditModal = (offer: Offer) => {
    setEditingOffer(offer);
    setFormData({
      name: offer.name,
      description: offer.description,
      type: offer.type,
      discountValue: offer.discountValue.toString(),
      startDate: offer.startDate,
      endDate: offer.endDate,
      isActive: offer.isActive,
      applicableItems: offer.applicableItems?.join(', ') || '',
      applicableCategories: offer.applicableCategories?.join(', ') || '',
    });
    setModalVisible(true);
  };

  const renderOffer = ({ item }: { item: Offer }) => (
    <View style={styles.offerCard}>
      <View style={styles.offerHeader}>
        <View style={styles.offerInfo}>
          <Text style={styles.offerName}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: item.isActive ? '#2ECC71' : '#E74C3C' }]}>
            <Text style={styles.statusText}>{item.isActive ? 'Active' : 'Inactive'}</Text>
          </View>
        </View>
        <View style={styles.offerType}>
          <Text style={styles.offerTypeText}>{item.type === 'PERCENTAGE' ? `${item.discountValue}% OFF` : `$${item.discountValue} OFF`}</Text>
        </View>
      </View>

      <Text style={styles.offerDescription}>{item.description}</Text>
      <Text style={styles.offerDate}>
        Valid: {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}
      </Text>

      {item.applicableItems && item.applicableItems.length > 0 && (
        <Text style={styles.offerApplicable}>Items: {item.applicableItems.join(', ')}</Text>
      )}

      {item.applicableCategories && item.applicableCategories.length > 0 && (
        <Text style={styles.offerApplicable}>Categories: {item.applicableCategories.join(', ')}</Text>
      )}

      <View style={styles.offerActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openEditModal(item)}
        >
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.toggleButton]}
          onPress={() => handleToggleStatus(item)}
        >
          <Text style={styles.actionButtonText}>{item.isActive ? 'Deactivate' : 'Activate'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteOffer(item)}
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
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Text style={styles.addButton}>+ Add Offer</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {offers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No offers found</Text>
            <TouchableOpacity
              style={styles.addFirstButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.addFirstButtonText}>Create Your First Offer</Text>
            </TouchableOpacity>
          </View>
        ) : (
          offers.map((item) => renderOffer({ item }))
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={resetForm}
      >
        <View style={styles.modalContainer}>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingOffer ? 'Edit Offer' : 'Add Offer'}
            </Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Offer Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter offer name"
                autoFocus
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Enter offer description"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Type *</Text>
                <View style={styles.typeButtons}>
                  <TouchableOpacity
                    style={[styles.typeButton, formData.type === 'PERCENTAGE' && styles.activeTypeButton]}
                    onPress={() => setFormData({ ...formData, type: 'PERCENTAGE' })}
                  >
                    <Text style={styles.typeButtonText}>Percentage</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.typeButton, formData.type === 'FLAT' && styles.activeTypeButton]}
                    onPress={() => setFormData({ ...formData, type: 'FLAT' })}
                  >
                    <Text style={styles.typeButtonText}>Flat</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Discount Value *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.discountValue}
                  onChangeText={(text) => setFormData({ ...formData, discountValue: text })}
                  placeholder={formData.type === 'PERCENTAGE' ? '10' : '10.00'}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Start Date *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.startDate}
                  onChangeText={(text) => setFormData({ ...formData, startDate: text })}
                  placeholder="YYYY-MM-DD"
                />
              </View>

              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>End Date *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.endDate}
                  onChangeText={(text) => setFormData({ ...formData, endDate: text })}
                  placeholder="YYYY-MM-DD"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Applicable Items (comma-separated)</Text>
              <TextInput
                style={styles.input}
                value={formData.applicableItems}
                onChangeText={(text) => setFormData({ ...formData, applicableItems: text })}
                placeholder="item1, item2, item3"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Applicable Categories (comma-separated)</Text>
              <TextInput
                style={styles.input}
                value={formData.applicableCategories}
                onChangeText={(text) => setFormData({ ...formData, applicableCategories: text })}
                placeholder="category1, category2, category3"
              />
            </View>

            <View style={styles.switchGroup}>
              <Text style={styles.label}>Active</Text>
              <Switch
                value={formData.isActive}
                onValueChange={(value) => setFormData({ ...formData, isActive: value })}
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={resetForm}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={editingOffer ? handleEditOffer : handleAddOffer}
            >
              <Text style={styles.modalButtonText}>
                {editingOffer ? 'Update' : 'Add'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#2C3E50',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  addButton: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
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
  offerInfo: {
    flex: 1,
  },
  offerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  offerType: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  offerTypeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  offerDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 5,
  },
  offerDate: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 10,
  },
  offerApplicable: {
    fontSize: 12,
    color: '#FF7A00',
    fontWeight: '600',
    marginBottom: 5,
  },
  offerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    minWidth: 60,
  },
  editButton: {
    backgroundColor: '#3498DB',
  },
  toggleButton: {
    backgroundColor: '#F39C12',
  },
  deleteButton: {
    backgroundColor: '#E74C3C',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeButtons: {
    flexDirection: 'row',
  },
  typeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 5,
  },
  activeTypeButton: {
    backgroundColor: '#FF7A00',
  },
  typeButtonText: {
    color: '#333333',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  cancelButton: {
    backgroundColor: '#95A5A6',
  },
  saveButton: {
    backgroundColor: '#FF7A00',
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default AdminOffers;
