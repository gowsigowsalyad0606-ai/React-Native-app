import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Modal,
    ActivityIndicator,
    Alert,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

interface ReviewModalProps {
    visible: boolean;
    orderId: string;
    restaurantName: string;
    onClose: () => void;
    onSuccess: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({
    visible,
    orderId,
    restaurantName,
    onClose,
    onSuccess,
}) => {
    const [rating, setRating] = useState(5);
    const [foodRating, setFoodRating] = useState(5);
    const [deliveryRating, setDeliveryRating] = useState(5);
    const [title, setTitle] = useState('');
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!comment.trim()) {
            Alert.alert('Required', 'Please write a review comment');
            return;
        }

        try {
            setSubmitting(true);
            const response = await api.submitReview({
                orderId,
                rating,
                comment: comment.trim(),
                title: title.trim() || undefined,
                foodRating,
                deliveryRating,
            });

            if (response.success) {
                Alert.alert('Thank You! 🎉', 'Your review has been submitted successfully');
                onSuccess();
                onClose();
            } else {
                Alert.alert('Error', response.message || 'Failed to submit review');
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    const renderStars = (value: number, onChange: (v: number) => void, label: string) => (
        <View style={styles.ratingRow}>
            <Text style={styles.ratingLabel}>{label}</Text>
            <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => onChange(star)}>
                        <Text style={[styles.star, star <= value && styles.starFilled]}>
                            ★
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <LinearGradient
                        colors={['#FF7A00', '#FF4D00']}
                        style={styles.modalHeader}
                    >
                        <Text style={styles.modalTitle}>Rate Your Order</Text>
                        <Text style={styles.restaurantName}>{restaurantName}</Text>
                    </LinearGradient>

                    <ScrollView style={styles.formContainer}>
                        {renderStars(rating, setRating, 'Overall Rating')}
                        {renderStars(foodRating, setFoodRating, 'Food Quality')}
                        {renderStars(deliveryRating, setDeliveryRating, 'Delivery Speed')}

                        <TextInput
                            style={styles.titleInput}
                            placeholder="Review Title (Optional)"
                            placeholderTextColor="#999"
                            value={title}
                            onChangeText={setTitle}
                            maxLength={100}
                        />

                        <TextInput
                            style={styles.commentInput}
                            placeholder="Write your review here... *"
                            placeholderTextColor="#999"
                            value={comment}
                            onChangeText={setComment}
                            multiline
                            numberOfLines={4}
                            maxLength={500}
                            textAlignVertical="top"
                        />
                        <Text style={styles.charCount}>{comment.length}/500</Text>

                        <View style={styles.buttonRow}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={onClose}
                                disabled={submitting}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.submitBtn}
                                onPress={handleSubmit}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <ActivityIndicator color="#FFF" />
                                ) : (
                                    <Text style={styles.submitBtnText}>Submit Review</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

// Reviews Display Component
export const ReviewsList: React.FC<{
    restaurantId: string;
    rating: number;
    reviewCount: number;
}> = ({ restaurantId, rating, reviewCount }) => {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(false);
    const [ratingBreakdown, setRatingBreakdown] = useState<any>({});

    useEffect(() => {
        if (expanded) {
            loadReviews();
        }
    }, [expanded]);

    const loadReviews = async () => {
        try {
            setLoading(true);
            const response = await api.getRestaurantReviews(restaurantId);
            if (response.success) {
                setReviews(response.data.reviews);
                setRatingBreakdown(response.data.ratingBreakdown);
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    return (
        <View style={styles.reviewsSection}>
            <TouchableOpacity
                style={styles.reviewsHeader}
                onPress={() => setExpanded(!expanded)}
            >
                <View style={styles.ratingOverview}>
                    <Text style={styles.ratingBig}>{rating?.toFixed(1) || '0.0'}</Text>
                    <View style={styles.ratingMeta}>
                        <Text style={styles.starsDisplay}>
                            {'★'.repeat(Math.round(rating || 0))}
                            {'☆'.repeat(5 - Math.round(rating || 0))}
                        </Text>
                        <Text style={styles.reviewCountText}>{reviewCount || 0} reviews</Text>
                    </View>
                </View>
                <Text style={styles.expandIcon}>{expanded ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {expanded && (
                <View style={styles.reviewsContent}>
                    {/* Rating Breakdown */}
                    <View style={styles.breakdownContainer}>
                        {[5, 4, 3, 2, 1].map((star) => (
                            <View key={star} style={styles.breakdownRow}>
                                <Text style={styles.breakdownStar}>{star}★</Text>
                                <View style={styles.breakdownBarBg}>
                                    <View
                                        style={[
                                            styles.breakdownBar,
                                            {
                                                width: `${((ratingBreakdown[star] || 0) / (reviewCount || 1)) * 100}%`,
                                            },
                                        ]}
                                    />
                                </View>
                                <Text style={styles.breakdownCount}>{ratingBreakdown[star] || 0}</Text>
                            </View>
                        ))}
                    </View>

                    {loading ? (
                        <ActivityIndicator style={styles.loader} color="#FF7A00" />
                    ) : reviews.length === 0 ? (
                        <Text style={styles.noReviews}>No reviews yet. Be the first!</Text>
                    ) : (
                        reviews.map((review) => (
                            <View key={review._id} style={styles.reviewCard}>
                                <View style={styles.reviewHeader}>
                                    <View style={styles.reviewerInfo}>
                                        <View style={styles.reviewerAvatar}>
                                            <Text style={styles.avatarText}>
                                                {review.userId?.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </Text>
                                        </View>
                                        <View>
                                            <Text style={styles.reviewerName}>
                                                {review.userId?.name || 'User'}
                                            </Text>
                                            <Text style={styles.reviewDate}>
                                                {formatDate(review.createdAt)}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.reviewRating}>
                                        <Text style={styles.reviewStars}>
                                            {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                        </Text>
                                    </View>
                                </View>
                                {review.title && (
                                    <Text style={styles.reviewTitle}>{review.title}</Text>
                                )}
                                <Text style={styles.reviewComment}>{review.comment}</Text>
                                {review.isVerifiedPurchase && (
                                    <Text style={styles.verifiedBadge}>✓ Verified Purchase</Text>
                                )}
                                {review.response && (
                                    <View style={styles.responseBox}>
                                        <Text style={styles.responseLabel}>🏪 Restaurant Response:</Text>
                                        <Text style={styles.responseText}>{review.response.text}</Text>
                                    </View>
                                )}
                            </View>
                        ))
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        maxHeight: '85%',
    },
    modalHeader: {
        padding: 20,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFF',
    },
    restaurantName: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        marginTop: 5,
    },
    formContainer: {
        padding: 20,
    },
    ratingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    ratingLabel: {
        fontSize: 16,
        color: '#333',
        fontWeight: '500',
    },
    starsContainer: {
        flexDirection: 'row',
    },
    star: {
        fontSize: 30,
        color: '#DDD',
        marginHorizontal: 3,
    },
    starFilled: {
        color: '#FFD700',
    },
    titleInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        marginBottom: 15,
        color: '#333',
    },
    commentInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        minHeight: 100,
        color: '#333',
    },
    charCount: {
        textAlign: 'right',
        color: '#999',
        fontSize: 12,
        marginTop: 5,
        marginBottom: 20,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    cancelBtn: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#DDD',
        alignItems: 'center',
        marginRight: 10,
    },
    cancelBtnText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '600',
    },
    submitBtn: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        backgroundColor: '#FF7A00',
        alignItems: 'center',
    },
    submitBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // Reviews List Styles
    reviewsSection: {
        backgroundColor: '#FFF',
        marginTop: 15,
        borderRadius: 15,
        overflow: 'hidden',
    },
    reviewsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
    },
    ratingOverview: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingBig: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#333',
        marginRight: 10,
    },
    ratingMeta: {},
    starsDisplay: {
        fontSize: 16,
        color: '#FFD700',
    },
    reviewCountText: {
        fontSize: 12,
        color: '#999',
    },
    expandIcon: {
        fontSize: 18,
        color: '#999',
    },
    reviewsContent: {
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        padding: 15,
    },
    breakdownContainer: {
        marginBottom: 15,
    },
    breakdownRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    breakdownStar: {
        width: 30,
        fontSize: 12,
        color: '#666',
    },
    breakdownBarBg: {
        flex: 1,
        height: 8,
        backgroundColor: '#F0F0F0',
        borderRadius: 4,
        marginHorizontal: 8,
    },
    breakdownBar: {
        height: 8,
        backgroundColor: '#FFD700',
        borderRadius: 4,
    },
    breakdownCount: {
        width: 25,
        fontSize: 12,
        color: '#999',
        textAlign: 'right',
    },
    loader: {
        padding: 20,
    },
    noReviews: {
        textAlign: 'center',
        color: '#999',
        padding: 20,
    },
    reviewCard: {
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        paddingVertical: 15,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    reviewerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    reviewerAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FF7A00',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    avatarText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 18,
    },
    reviewerName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    reviewDate: {
        fontSize: 12,
        color: '#999',
    },
    reviewRating: {},
    reviewStars: {
        fontSize: 14,
        color: '#FFD700',
    },
    reviewTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 5,
    },
    reviewComment: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    verifiedBadge: {
        fontSize: 12,
        color: '#2ECC71',
        marginTop: 8,
    },
    responseBox: {
        backgroundColor: '#FFF8E1',
        padding: 12,
        borderRadius: 8,
        marginTop: 10,
    },
    responseLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#FF7A00',
        marginBottom: 5,
    },
    responseText: {
        fontSize: 14,
        color: '#666',
    },
});

export default ReviewModal;
