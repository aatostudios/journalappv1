import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Entry } from '../types';
import { StorageService } from '../utils/storage';
import { personas } from '../data/personas';
import { theme } from '../styles/theme';

export const HistoryScreen = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadEntries();
    }, [])
  );

  const loadEntries = async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const savedEntries = await StorageService.getEntries();
      // Sort by date (newest first)
      const sortedEntries = savedEntries.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setEntries(sortedEntries);
    } catch (error) {
      console.error('Error loading entries:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  const getPersonaInfo = (personaId: string) => {
    return personas.find(p => p.id === personaId);
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength).trim() + '...';
  };

  const handleEntryPress = (entry: Entry) => {
    setSelectedEntry(entry);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedEntry(null);
  };

  const renderEntry = ({ item }: { item: Entry }) => {
    const persona = getPersonaInfo(item.personaId);
    if (!persona) return null;

    return (
      <TouchableOpacity
        style={styles.entryCard}
        onPress={() => handleEntryPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.entryHeader}>
          <View style={styles.entryInfo}>
            <View style={styles.personaInfo}>
              <Text style={styles.personaAvatar}>{persona.avatar}</Text>
              <Text style={styles.personaName}>{persona.name}</Text>
            </View>
            <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
          </View>
        </View>

        <Text style={styles.promptPreview}>
          {truncateText(item.promptText, 100)}
        </Text>

        <Text style={styles.responsePreview}>
          {truncateText(item.responseText, 150)}
        </Text>

        <View style={styles.expandIndicator}>
          <Ionicons name="chevron-forward" size={16} color={theme.colors.textSecondary} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📝</Text>
      <Text style={styles.emptyTitle}>No Journal Entries Yet</Text>
      <Text style={styles.emptySubtitle}>
        Start writing your thoughts by choosing a persona on the Home tab!
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading your journal...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={entries}
        renderItem={renderEntry}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.listContainer,
          entries.length === 0 && styles.emptyListContainer
        ]}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadEntries(true)}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Entry Detail Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseModal}
      >
        {selectedEntry && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCloseModal}
              >
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Journal Entry</Text>
              <View style={styles.placeholder} />
            </View>

            <View style={styles.modalContent}>
              <View style={styles.modalPersonaInfo}>
                <Text style={styles.modalPersonaAvatar}>
                  {getPersonaInfo(selectedEntry.personaId)?.avatar}
                </Text>
                <View>
                  <Text style={styles.modalPersonaName}>
                    {getPersonaInfo(selectedEntry.personaId)?.name}
                  </Text>
                  <Text style={styles.modalDate}>
                    {formatDate(selectedEntry.date)}
                  </Text>
                </View>
              </View>

              <View style={styles.modalPromptSection}>
                <Text style={styles.modalSectionTitle}>Question:</Text>
                <Text style={styles.modalPromptText}>
                  {selectedEntry.promptText}
                </Text>
              </View>

              <View style={styles.modalResponseSection}>
                <Text style={styles.modalSectionTitle}>Your Response:</Text>
                <Text style={styles.modalResponseText}>
                  {selectedEntry.responseText}
                </Text>
              </View>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  listContainer: {
    padding: theme.spacing.md,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  entryCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.medium,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.small,
  },
  entryHeader: {
    marginBottom: theme.spacing.sm,
  },
  entryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  personaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  personaAvatar: {
    fontSize: 24,
    marginRight: theme.spacing.sm,
  },
  personaName: {
    fontSize: theme.fontSizes.medium,
    fontWeight: '600',
    color: theme.colors.text,
  },
  entryDate: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
  },
  promptPreview: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: theme.spacing.sm,
    lineHeight: 18,
  },
  responsePreview: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    lineHeight: 20,
    marginBottom: theme.spacing.sm,
  },
  expandIndicator: {
    alignItems: 'flex-end',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.fontSizes.large,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  closeButton: {
    padding: theme.spacing.sm,
  },
  modalTitle: {
    fontSize: theme.fontSizes.large,
    fontWeight: '600',
    color: theme.colors.text,
  },
  placeholder: {
    width: 40, // Same as close button for centering
  },
  modalContent: {
    flex: 1,
    padding: theme.spacing.md,
  },
  modalPersonaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.medium,
  },
  modalPersonaAvatar: {
    fontSize: 40,
    marginRight: theme.spacing.md,
  },
  modalPersonaName: {
    fontSize: theme.fontSizes.large,
    fontWeight: '600',
    color: theme.colors.text,
  },
  modalDate: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
  },
  modalPromptSection: {
    marginBottom: theme.spacing.xl,
  },
  modalSectionTitle: {
    fontSize: theme.fontSizes.medium,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  modalPromptText: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 22,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.small,
  },
  modalResponseSection: {
    flex: 1,
  },
  modalResponseText: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    lineHeight: 24,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.small,
    textAlignVertical: 'top',
  },
});
