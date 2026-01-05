import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Animated,
  ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

const { width } = Dimensions.get('window');

type RootStackParamList = {
  RestaurantList: undefined;
  Menu: { restaurantId: string; restaurantName: string };
};

interface RestaurantListProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'RestaurantList'>;
}

interface Restaurant {
  id: string;
  _id?: string;
  name: string;
  image: string;
  rating: number;
  deliveryTime: string;
  cuisines: string[];
  priceRange: string;
  discount?: string;
  isOpen: boolean;
}

const cuisineFilters = ['All', 'Pizza', 'Burgers', 'Sushi', 'Mexican', 'Chinese', 'Healthy', 'Italian'];

const RestaurantList: React.FC<RestaurantListProps> = ({ navigation }) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [error, setError] = useState<string | null>(null);

  // Animation refs
  const headerAnim = useRef(new Animated.Value(0)).current;
  const searchAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchRestaurants();

    // Animate header and search
    Animated.sequence([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(searchAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    filterRestaurants();
  }, [searchQuery, selectedCuisine, restaurants]);

  const filterRestaurants = () => {
    let filtered = [...restaurants];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(query) ||
          r.cuisines.some((c) => c.toLowerCase().includes(query))
      );
    }

    // Filter by cuisine
    if (selectedCuisine !== 'All') {
      filtered = filtered.filter((r) =>
        r.cuisines.some((c) => c.toLowerCase().includes(selectedCuisine.toLowerCase()))
      );
    }

    setFilteredRestaurants(filtered);
  };

  const fetchRestaurants = async () => {
    try {
      setError(null);
      console.log('🔍 Fetching restaurants...');
      const response = await api.getRestaurants();

      // Helper to normalize cuisines from various field formats
      const normalizeCuisines = (r: any): string[] => {
        // Check cuisines field first (preferred)
        if (r.cuisines && Array.isArray(r.cuisines) && r.cuisines.length > 0) {
          return r.cuisines;
        }
        // Check cuisine field (some restaurants use this)
        if (r.cuisine) {
          if (Array.isArray(r.cuisine)) {
            return r.cuisine;
          }
          if (typeof r.cuisine === 'string') {
            return [r.cuisine];
          }
        }
        return ['General'];
      };

      // Handle different API response structures - no more sample data
      let restaurantsData: Restaurant[] = [];
      if (response && response.data) {
        if (Array.isArray(response.data)) {
          restaurantsData = response.data.map((r: any) => ({
            ...r,
            id: r._id || r.id,
            cuisines: normalizeCuisines(r),
          }));
        } else if (response.data.restaurants && Array.isArray(response.data.restaurants)) {
          restaurantsData = response.data.restaurants.map((r: any) => ({
            ...r,
            id: r._id || r.id,
            cuisines: normalizeCuisines(r),
          }));
        }
      }

      console.log('🍽️ Final restaurants:', restaurantsData.map(r => `${r.name}: [${r.cuisines.join(', ')}]`));
      // Always use real data, show empty if none
      setRestaurants(restaurantsData);

    } catch (error: any) {
      console.error('❌ Fetch restaurants error:', error);
      // Show empty list on error, no sample data
      setRestaurants([]);
      setError('Unable to load restaurants. Please check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRestaurants();
  };

  const renderCuisineFilter = (cuisine: string, index: number) => {
    const isSelected = selectedCuisine === cuisine;
    return (
      <TouchableOpacity
        key={cuisine}
        style={[styles.cuisineChip, isSelected && styles.cuisineChipActive]}
        onPress={() => setSelectedCuisine(cuisine)}
        activeOpacity={0.7}
      >
        <Text style={[styles.cuisineChipText, isSelected && styles.cuisineChipTextActive]}>
          {cuisine}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderRestaurant = ({ item, index }: { item: Restaurant; index: number }) => (
    <Animated.View
      style={{
        opacity: 1,
        transform: [{ translateY: 0 }],
      }}
    >
      <TouchableOpacity
        style={styles.restaurantCard}
        onPress={() => navigation.navigate('Menu', {
          restaurantId: item.id || item._id || '',
          restaurantName: item.name
        })}
        activeOpacity={0.9}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.image }}
            style={styles.restaurantImage}
            defaultSource={{ uri: 'https://via.placeholder.com/400x200' }}
          />

          {/* Gradient Overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.3)']}
            style={styles.imageOverlay}
          />

          {/* Discount Badge */}
          {item.discount && (
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.discountBadge}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.discountText}>{item.discount}</Text>
            </LinearGradient>
          )}

          {/* Status Badge */}
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, item.isOpen ? styles.openDot : styles.closedDot]} />
            <Text style={styles.statusText}>{item.isOpen ? 'Open' : 'Closed'}</Text>
          </View>

          {/* Rating Badge */}
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingStar}>⭐</Text>
            <Text style={styles.ratingText}>{(item.rating || 4.5).toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Text style={styles.restaurantName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.priceRange}>{item.priceRange}</Text>
          </View>

          <Text style={styles.cuisinesText} numberOfLines={1}>
            {Array.isArray(item.cuisines) ? item.cuisines.join(' • ') : (typeof item.cuisines === 'string' ? item.cuisines : 'General')}
          </Text>

          <View style={styles.footerRow}>
            <View style={styles.deliveryInfo}>
              <Text style={styles.deliveryIcon}>🕒</Text>
              <Text style={styles.deliveryTime}>{item.deliveryTime}</Text>
            </View>
            <View style={styles.deliveryInfo}>
              <Text style={styles.deliveryIcon}>🚚</Text>
              <Text style={styles.deliveryFee}>Free Delivery</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A00" />
        <Text style={styles.loadingText}>Finding best restaurants...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <Animated.View
        style={[
          styles.headerSection,
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-30, 0],
                }),
              },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['#FF7A00', '#FF9500']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.headerTitle}>🍔 Good Food, Fast</Text>
          <Text style={styles.headerSubtitle}>Delivered to your doorstep</Text>
        </LinearGradient>
      </Animated.View>

      {/* Search Section */}
      <Animated.View
        style={[
          styles.searchSection,
          {
            opacity: searchAnim,
          },
        ]}
      >
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search restaurants or cuisines..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Cuisine Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cuisineScroll}
        >
          {cuisineFilters.map(renderCuisineFilter)}
        </ScrollView>
      </Animated.View>

      {/* Results Count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {/* Restaurant List */}
      <FlatList
        data={filteredRestaurants}
        renderItem={renderRestaurant}
        keyExtractor={(item) => item.id || item._id || Math.random().toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF7A00']}
            tintColor="#FF7A00"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyText}>No restaurants found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Try a different search' : 'Pull down to refresh'}
            </Text>
            {searchQuery || selectedCuisine !== 'All' ? (
              <TouchableOpacity
                style={styles.clearFiltersButton}
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCuisine('All');
                }}
              >
                <Text style={styles.clearFiltersText}>Clear Filters</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  headerSection: {},
  header: {
    paddingTop: 20,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 6,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  clearSearch: {
    fontSize: 18,
    color: '#999',
    padding: 8,
  },
  cuisineScroll: {
    paddingVertical: 16,
  },
  cuisineChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cuisineChipActive: {
    backgroundColor: '#FF7A00',
    borderColor: '#FF7A00',
  },
  cuisineChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  cuisineChipTextActive: {
    color: '#FFFFFF',
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  restaurantCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    height: 180,
  },
  restaurantImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  statusContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  openDot: {
    backgroundColor: '#2ECC71',
  },
  closedDot: {
    backgroundColor: '#E74C3C',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  ratingStar: {
    fontSize: 12,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF8F00',
  },
  cardContent: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  priceRange: {
    fontSize: 14,
    color: '#FF7A00',
    fontWeight: '600',
  },
  cuisinesText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 20,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  deliveryTime: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  deliveryFee: {
    fontSize: 14,
    color: '#2ECC71',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
  },
  clearFiltersButton: {
    marginTop: 20,
    backgroundColor: '#FF7A00',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  clearFiltersText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RestaurantList;
