import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootTabParamList = {
  Home: undefined;
  History: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  Reply: {
    personaId: string;
    personaName: string;
    promptText: string;
    promptId: string;
  };
};

export type TabScreenProps<T extends keyof RootTabParamList> = 
  CompositeScreenProps<
    BottomTabScreenProps<RootTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

export type StackScreenProps<T extends keyof RootStackParamList> = 
  NativeStackScreenProps<RootStackParamList, T>;
