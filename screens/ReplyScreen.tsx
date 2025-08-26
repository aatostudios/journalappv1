import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackScreenProps } from '../navigation/types';
import { StorageService } from '../utils/storage';
import { Entry } from '../types';
import { theme } from '../styles/theme';
import { personas } from '../data/personas';

type Props = StackScreenProps<'Reply'>;

export const ReplyScreen: React.FC<Props> = ({ route, navigation }) => {
  const { personaId, personaName, promptText, promptId } = route.params;
  const [responseText, setResponseText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const textInputRef = useRef<TextInput>(null);

  const persona = personas.find(p => p.id === personaId);

  const handleSave = async () => {
    if (!responseText.trim()) {
      Alert.alert('Empty Response', 'Please write something before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const entry: Entry = {
        id: `entry_${Date.now()}`,
        personaId: personaId as any,
        promptId,
        promptText,
        date: new Date().toISOString(),
        responseText: responseText.trim(),
      };

      await StorageService.saveEntry(entry);
      
      Alert.alert(
        'Saved!',
        'Your journal entry has been saved.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error saving entry:', error);
      Alert.alert('Error', 'Failed to save your entry. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (responseText.trim()) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          { text: 'Keep Writing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleDiscard}
          disabled={isSaving}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.personaName}>{personaName}</Text>
          <Text style={styles.headerSubtitle}>is asking you...</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            { opacity: responseText.trim() && !isSaving ? 1 : 0.5 }
          ]}
          onPress={handleSave}
          disabled={!responseText.trim() || isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={theme.colors.surface} />
          ) : (
            <Ionicons name="checkmark" size={24} color={theme.colors.surface} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Persona Avatar */}
        {persona && (
          <View style={styles.personaSection}>
            <Text style={styles.personaAvatar}>{persona.avatar}</Text>
          </View>
        )}

        {/* Prompt */}
        <View style={styles.promptCard}>
          <Text style={styles.promptText}>{promptText}</Text>
        </View>

        {/* Response Input */}
        <View style={styles.responseSection}>
          <Text style={styles.responseLabel}>Your Response</Text>
          <TextInput
            ref={textInputRef}
            style={styles.responseInput}
            value={responseText}
            onChangeText={setResponseText}
            placeholder="Share your thoughts, feelings, or memories..."
            placeholderTextColor={theme.colors.textSecondary}
            multiline
            textAlignVertical="top"
            autoFocus
            maxLength={2000}
          />
          <Text style={styles.characterCount}>
            {responseText.length}/2000 characters
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    ...theme.shadows.small,
  },
  backButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.small,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  personaName: {
    fontSize: theme.fontSizes.medium,
    fontWeight: '600',
    color: theme.colors.text,
  },
  headerSubtitle: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
  },
  personaSection: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  personaAvatar: {
    fontSize: 60,
  },
  promptCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.medium,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.small,
  },
  promptText: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    lineHeight: 24,
    textAlign: 'center',
  },
  responseSection: {
    flex: 1,
  },
  responseLabel: {
    fontSize: theme.fontSizes.medium,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  responseInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.medium,
    padding: theme.spacing.md,
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    minHeight: 200,
    ...theme.shadows.small,
  },
  characterCount: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    textAlign: 'right',
    marginTop: theme.spacing.sm,
  },
});
