import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Persona, PersonaId } from '../types';
import { theme } from '../styles/theme';

interface PersonaAvatarProps {
  persona: Persona;
  isSelected: boolean;
  onSelect: (personaId: PersonaId) => void;
  size?: 'small' | 'medium' | 'large';
}

export const PersonaAvatar: React.FC<PersonaAvatarProps> = ({
  persona,
  isSelected,
  onSelect,
  size = 'medium'
}) => {
  const sizeStyles = {
    small: { width: 60, height: 60, fontSize: 24 },
    medium: { width: 80, height: 80, fontSize: 32 },
    large: { width: 120, height: 120, fontSize: 48 }
  };

  const personaColors = {
    child: theme.colors.child,
    'pre-teen': theme.colors.preTeen,
    'young_adult': theme.colors.youngAdult
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          width: sizeStyles[size].width,
          height: sizeStyles[size].height,
          backgroundColor: personaColors[persona.id],
          borderColor: isSelected ? theme.colors.primary : theme.colors.border,
          borderWidth: isSelected ? 3 : 1,
        }
      ]}
      onPress={() => onSelect(persona.id)}
      activeOpacity={0.7}
    >
      <Text style={[styles.avatar, { fontSize: sizeStyles[size].fontSize }]}>
        {persona.avatar}
      </Text>
      <Text style={styles.name} numberOfLines={1}>
        {persona.name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.borderRadius.large,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.sm,
    margin: theme.spacing.xs,
    ...theme.shadows.small,
  },
  avatar: {
    marginBottom: theme.spacing.xs,
  },
  name: {
    fontSize: theme.fontSizes.small,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
  },
});
