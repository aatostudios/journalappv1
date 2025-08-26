import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { PersonaAvatar } from '../components/PersonaAvatar';
import { personas } from '../data/personas';
import { PersonaId, Prompt } from '../types';
import { PromptService } from '../utils/promptService';
import { theme } from '../styles/theme';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>('child');
  const [currentPrompt, setCurrentPrompt] = useState<Prompt | null>(null);
  const [remainingRefreshes, setRemainingRefreshes] = useState(3);
  const [isLoading, setIsLoading] = useState(false);

  // Load initial prompt when persona changes or screen focuses
  useFocusEffect(
    useCallback(() => {
      loadInitialPrompt();
      updateRemainingRefreshes();
    }, [selectedPersona])
  );

  const loadInitialPrompt = async () => {
    setIsLoading(true);
    try {
      const prompt = await PromptService.getInitialPrompt(selectedPersona);
      setCurrentPrompt(prompt);
    } catch (error) {
      console.error('Error loading initial prompt:', error);
      Alert.alert('Error', 'Failed to load prompt. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateRemainingRefreshes = async () => {
    try {
      const remaining = await PromptService.getRemainingRefreshes(selectedPersona);
      setRemainingRefreshes(remaining);
    } catch (error) {
      console.error('Error updating refresh count:', error);
    }
  };

  const handlePersonaSelect = (personaId: PersonaId) => {
    setSelectedPersona(personaId);
  };

  const handleRefreshPrompt = async () => {
    if (remainingRefreshes <= 0) {
      Alert.alert(
        'Daily Limit Reached',
        'You can only refresh prompts 3 times per day for each persona. Try again tomorrow!'
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await PromptService.refreshPrompt(selectedPersona);
      
      if (result.prompt) {
        setCurrentPrompt(result.prompt);
        setRemainingRefreshes(3 - result.count);
      } else {
        Alert.alert(
          'Daily Limit Reached',
          'You can only refresh prompts 3 times per day for each persona. Try again tomorrow!'
        );
      }
    } catch (error) {
      console.error('Error refreshing prompt:', error);
      Alert.alert('Error', 'Failed to refresh prompt. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReply = () => {
    if (!currentPrompt) return;
    
    const persona = personas.find(p => p.id === selectedPersona);
    if (!persona) return;
    
    navigation.navigate('Reply', {
      personaId: selectedPersona,
      personaName: persona.name,
      promptText: currentPrompt.text,
      promptId: currentPrompt.id,
    });
  };

  const selectedPersonaData = personas.find(p => p.id === selectedPersona);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Inner Self</Text>
        <Text style={styles.subtitle}>
          Who would you like to connect with today?
        </Text>
      </View>

      {/* Persona Selection */}
      <View style={styles.personaContainer}>
        {personas.map((persona) => (
          <PersonaAvatar
            key={persona.id}
            persona={persona}
            isSelected={selectedPersona === persona.id}
            onSelect={handlePersonaSelect}
            size="large"
          />
        ))}
      </View>

      {/* Selected Persona Info */}
      {selectedPersonaData && (
        <View style={styles.selectedPersonaInfo}>
          <Text style={styles.personaName}>{selectedPersonaData.name}</Text>
          <Text style={styles.personaDescription}>
            {selectedPersonaData.description}
          </Text>
        </View>
      )}

      {/* Prompt Section */}
      <View style={styles.promptSection}>
        <View style={styles.promptHeader}>
          <Text style={styles.promptTitle}>Today's Question</Text>
          <View style={styles.refreshContainer}>
            <TouchableOpacity
              style={[
                styles.refreshButton,
                { opacity: remainingRefreshes > 0 && !isLoading ? 1 : 0.5 }
              ]}
              onPress={handleRefreshPrompt}
              disabled={remainingRefreshes <= 0 || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={theme.colors.surface} />
              ) : (
                <Ionicons name="refresh" size={20} color={theme.colors.surface} />
              )}
            </TouchableOpacity>
            <Text style={styles.refreshCount}>
              {remainingRefreshes} left today
            </Text>
          </View>
        </View>

        {currentPrompt ? (
          <View style={styles.promptCard}>
            <Text style={styles.promptText}>{currentPrompt.text}</Text>
          </View>
        ) : (
          <View style={styles.promptCard}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        )}

        {/* Reply Button */}
        <TouchableOpacity
          style={[
            styles.replyButton,
            { opacity: currentPrompt && !isLoading ? 1 : 0.5 }
          ]}
          onPress={handleReply}
          disabled={!currentPrompt || isLoading}
        >
          <Ionicons name="create-outline" size={24} color={theme.colors.surface} />
          <Text style={styles.replyButtonText}>Write Your Reply</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    padding: theme.spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.fontSizes.xxlarge,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  personaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.sm,
  },
  selectedPersonaInfo: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.medium,
    ...theme.shadows.small,
  },
  personaName: {
    fontSize: theme.fontSizes.large,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  personaDescription: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  promptSection: {
    flex: 1,
  },
  promptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  promptTitle: {
    fontSize: theme.fontSizes.large,
    fontWeight: '600',
    color: theme.colors.text,
  },
  refreshContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshButton: {
    backgroundColor: theme.colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  refreshCount: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
  },
  promptCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.medium,
    marginBottom: theme.spacing.lg,
    minHeight: 120,
    justifyContent: 'center',
    ...theme.shadows.medium,
  },
  promptText: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    lineHeight: 24,
    textAlign: 'center',
  },
  replyButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.medium,
    ...theme.shadows.medium,
  },
  replyButtonText: {
    fontSize: theme.fontSizes.medium,
    fontWeight: '600',
    color: theme.colors.surface,
    marginLeft: theme.spacing.sm,
  },
});
