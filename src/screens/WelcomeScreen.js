
/**
 * Application: ECC Student Success Hub
 * Author: Joshua McAnuff
 * Institution: Excelsior Community College
 * File: WelcomeScreen.js
 *
 * Purpose:
 * Introduces the application, collects the student's
 * preferred name and provides animated onboarding.
 *
 * Contribution:
 * Individual interface and animation development.
 */

import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Animated,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';

import {
  loadData,
  saveData,
  STORAGE_KEYS,
} from '../services/storageService';

import PrimaryButton from '../components/PrimaryButton';

const WelcomeScreen = ({ navigation }) => {
  const { colors } = useTheme();

  const [studentName, setStudentName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Animation values for the entrance effect.
  const fadeAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const slideAnimation = useRef(
    new Animated.Value(35)
  ).current;

  // Load the student's previously saved name.
  useEffect(() => {
    const initializeName = async () => {
      try {
        const savedName = await loadData(
          STORAGE_KEYS.STUDENT_NAME,
          ''
        );

        setStudentName(
          typeof savedName === 'string'
            ? savedName
            : ''
        );
      } catch (error) {
        Alert.alert(
          'Profile Error',
          'Unable to load your saved name.'
        );
      } finally {
        setLoading(false);
      }
    };

    initializeName();
  }, []);

  // Run the entrance animation when the screen opens.
  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(fadeAnimation, {
        toValue: 1,
        duration: 850,
        useNativeDriver: true,
      }),

      Animated.timing(slideAnimation, {
        toValue: 0,
        duration: 650,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [fadeAnimation, slideAnimation]);

  // Save the student's name and open the Dashboard.
  const handleGetStarted = async () => {
    if (saving || loading) return;

    const name = studentName.trim() || 'Student';

    setSaving(true);

    try {
      await saveData(
        STORAGE_KEYS.STUDENT_NAME,
        name
      );

      navigation.replace('MainTabs');
    } catch (error) {
      Alert.alert(
        'Unable to Continue',
        'Your name could not be saved. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const features = [
    {
      icon: 'megaphone-outline',
      label: 'College announcements',
    },
    {
      icon: 'clipboard-outline',
      label: 'Academic task planner',
    },
    {
      icon: 'settings-outline',
      label: 'Personalized experience',
    },
  ];

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnimation,
                transform: [
                  { translateY: slideAnimation },
                ],
              },
            ]}
          >
            {/* Application branding */}
            <View
              style={[
                styles.logo,
                { backgroundColor: '#14532D' },
              ]}
            >
              <Ionicons
                name="school"
                size={52}
                color="#D4AF37"
              />

              <Text style={styles.logoText}>
                ECC
              </Text>
            </View>

            <Text
              style={[
                styles.institution,
                { color: colors.primary },
              ]}
            >
              EXCELSIOR COMMUNITY COLLEGE
            </Text>

            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                { color: colors.primary },
              ]}
            >
              ECC Student Success Hub
            </Text>

            <Text
              style={[
                styles.tagline,
                { color: colors.warning },
              ]}
            >
              Organize. Achieve. Succeed.
            </Text>

            <Text
              style={[
                styles.description,
                { color: colors.textSecondary },
              ]}
            >
              Stay informed, manage your academic
              responsibilities and take control of
              your student journey.
            </Text>

            {/* Main application features */}
            <View style={styles.featureList}>
              {features.map((feature) => (
                <View
                  key={feature.label}
                  style={styles.featureRow}
                >
                  <View
                    style={[
                      styles.featureIcon,
                      {
                        backgroundColor:
                          colors.primaryLight,
                      },
                    ]}
                  >
                    <Ionicons
                      name={feature.icon}
                      size={22}
                      color={colors.primary}
                    />
                  </View>

                  <Text
                    style={[
                      styles.featureText,
                      { color: colors.text },
                    ]}
                  >
                    {feature.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* Personalized student greeting input */}
            <View style={styles.form}>
              <Text
                style={[
                  styles.label,
                  { color: colors.text },
                ]}
              >
                What should we call you?
              </Text>

              <TextInput
                value={studentName}
                onChangeText={setStudentName}
                placeholder="Enter your first name"
                placeholderTextColor={
                  colors.textSecondary
                }
                accessibilityLabel="Student name"
                autoCapitalize="words"
                autoCorrect={false}
                maxLength={40}
                editable={!loading && !saving}
                returnKeyType="done"
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />

              <PrimaryButton
                title="Get Started"
                icon="arrow-forward"
                onPress={handleGetStarted}
                loading={saving}
                loadingText="Getting started..."
                disabled={loading}
              />
            </View>

            <Text
              style={[
                styles.version,
                { color: colors.textSecondary },
              ]}
            >
              Version 1.0.0
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    alignItems: 'center',
  },

  logo: {
    width: 110,
    height: 110,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    elevation: 5,
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 3,
  },

  institution: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textAlign: 'center',
    marginBottom: 12,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 39,
    textAlign: 'center',
  },

  tagline: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 10,
  },

  description: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 16,
  },

  featureList: {
    width: '100%',
    gap: 12,
    marginVertical: 26,
  },

  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  featureText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },

  form: {
    width: '100%',
    gap: 12,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
  },

  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },

  version: {
    fontSize: 12,
    marginTop: 24,
  },
});

export default WelcomeScreen;
