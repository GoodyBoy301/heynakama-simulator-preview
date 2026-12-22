import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OtaUpdateOverlay } from '@/components/OtaUpdateOverlay';
import { AppProvider } from '@/store/AppContext';
import { UpdateProvider } from '@/store/UpdateContext';
import { colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  useFonts({
    Gravis: require('../../assets/fonts/gravis-free.regular.ttf'),
  });

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const id = 'nakama-no-tap-highlight';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      *, *::before, *::after {
        -webkit-tap-highlight-color: transparent !important;
        tap-highlight-color: transparent !important;
      }
      [role="button"], [role="tab"], [role="link"], button, a {
        -webkit-tap-highlight-color: transparent !important;
        -webkit-touch-callout: none;
      }
      html, body {
        overflow-x: hidden;
        overscroll-behavior-x: none;
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      * {
        scrollbar-width: none;
        -ms-overflow-style: none;
        overscroll-behavior-x: none;
      }
      *::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
      }
      *,
      *:focus,
      *:focus-visible,
      *:focus-within,
      input:focus,
      textarea:focus,
      select:focus,
      button:focus,
      a:focus,
      [role="button"]:focus,
      [role="tab"]:focus,
      [role="link"]:focus {
        outline: none !important;
        outline-width: 0 !important;
      }
    `;
    document.head.appendChild(style);
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <UpdateProvider>
          <AppProvider>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.page },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
              <Stack.Screen
                name="auth"
                options={{
                  presentation: 'fullScreenModal',
                  animation: 'fade',
                  contentStyle: { backgroundColor: colors.cinema },
                }}
              />
              <Stack.Screen
                name="rooms/new"
                options={{
                  presentation: 'modal',
                  animation: 'slide_from_bottom',
                  contentStyle: { backgroundColor: colors.elevated },
                }}
              />
              <Stack.Screen
                name="clips/new"
                options={{
                  presentation: 'modal',
                  animation: 'slide_from_bottom',
                  contentStyle: { backgroundColor: colors.page },
                }}
              />
              <Stack.Screen
                name="clubs/crew"
                options={{
                  presentation: 'modal',
                  animation: 'slide_from_bottom',
                  contentStyle: { backgroundColor: colors.page },
                }}
              />
              <Stack.Screen name="clubs/[slug]/index" />
              <Stack.Screen name="clubs/[slug]/cycles/[cycleId]" />
              <Stack.Screen name="clubs/[slug]/episodes/[ep]" />
              <Stack.Screen
                name="clubs/[slug]/party/[partyId]"
                options={{
                  contentStyle: { backgroundColor: colors.cinema },
                }}
              />
              <Stack.Screen name="lounge" />
              <Stack.Screen name="u/[username]" />
              <Stack.Screen name="+not-found" />
            </Stack>
            <OtaUpdateOverlay onlyOutsideTabs />
          </AppProvider>
        </UpdateProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cinema,
  },
});
