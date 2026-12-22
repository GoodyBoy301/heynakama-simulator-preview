import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NakamaLockup } from '@/components/BrandMark';
import { Button } from '@/components/Button';
import { CloseIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

const HERO_IMAGE = require('../../assets/images/hero_anime.jpg');

export default function AuthScreen() {
  const router = useRouter();
  const { signIn } = useApp();

  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('akira@nakama.club');
  const [otp, setOtp] = useState('');
  const [pending, setPending] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (step !== 'otp' || countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [step, countdown]);

  const handleSendCode = () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setStep('otp');
      setCountdown(30);
    }, 350);
  };

  const handleVerify = () => {
    const digits = otp.replace(/\D/g, '');
    if (digits.length < 6) {
      setError('Enter the 6-digit code (any 6 digits work in demo mode).');
      return;
    }
    setError(null);
    setPending(true);
    setTimeout(() => {
      signIn(email);
      setPending(false);
      router.replace('/(tabs)');
    }, 400);
  };

  return (
    <View style={styles.root}>
      <Image
        source={HERO_IMAGE}
        style={styles.bgImage}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <LinearGradient
        colors={['rgba(0,0,0,0.45)', 'rgba(10,10,12,0.88)', colors.cinema]}
        locations={[0, 0.45, 0.85]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safe}>
        <View style={styles.topRow}>
          <NakamaLockup sealSize={28} wordmarkSize={22} />
          <SpringPressable
            onPress={() => router.replace('/(tabs)')}
            scaleTo={0.88}
            accessibilityLabel="Close sign in"
            style={styles.closeBtn}
          >
            <CloseIcon size={18} color={colors.ink} strokeWidth={36} />
          </SpringPressable>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.center}
        >
          <View style={styles.card}>
            <View style={styles.copy}>
              <Text style={styles.title}>
                {step === 'email' ? 'Pull up to the club.' : 'Check your inbox.'}
              </Text>
              <Text style={styles.sub}>
                {step === 'email'
                  ? 'A virtual anime club for cool kids. Passwordless sign-in via email code.'
                  : `We sent a 6-digit code to ${email}. Enter any 6 digits in Expo Go demo mode.`}
              </Text>
            </View>

            {step === 'email' ? (
              <View style={styles.form}>
                <TextInput
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    setError(null);
                  }}
                  placeholder="you@nakama.club"
                  placeholderTextColor={colors.inkMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Button
                  label="Send 6-digit code"
                  variant="cobalt"
                  fullWidth
                  pending={pending}
                  onPress={handleSendCode}
                />
              </View>
            ) : (
              <View style={styles.form}>
                <TextInput
                  value={otp}
                  onChangeText={(t) => {
                    setOtp(t.replace(/\D/g, '').slice(0, 6));
                    setError(null);
                  }}
                  placeholder="000000"
                  placeholderTextColor={colors.inkMuted}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.input, styles.otpInput]}
                />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Button
                  label="Verify & enter"
                  variant="cobalt"
                  fullWidth
                  pending={pending}
                  onPress={handleVerify}
                />
                <View style={styles.otpFooter}>
                  <SpringPressable onPress={() => setStep('email')}>
                    <Text style={styles.linkText}>Change email</Text>
                  </SpringPressable>
                  <SpringPressable
                    disabled={countdown > 0}
                    onPress={() => {
                      setCountdown(30);
                    }}
                  >
                    <Text style={[styles.linkText, countdown > 0 && { color: colors.inkMuted }]}>
                      {countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
                    </Text>
                  </SpringPressable>
                </View>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cinema,
  },
  bgImage: {
    ...StyleSheet.absoluteFill,
    opacity: 0.65,
  },
  safe: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(28,28,30,0.75)',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 32,
  },
  card: {
    backgroundColor: 'rgba(28,28,30,0.92)',
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairlineStrong,
    padding: 22,
    gap: 18,
  },
  copy: {
    gap: 6,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.7,
  },
  sub: {
    color: colors.inkSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  form: {
    gap: 12,
  },
  input: {
    height: 50,
    borderRadius: radii.md,
    backgroundColor: colors.inset,
    paddingHorizontal: 16,
    color: colors.ink,
    fontSize: 16,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairlineStrong,
  },
  otpInput: {
    fontFamily: fonts.mono,
    textAlign: 'center',
    fontSize: 22,
    letterSpacing: 10,
    fontWeight: fontWeights.semibold,
  },
  error: {
    color: colors.coral,
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  otpFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  linkText: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
});
