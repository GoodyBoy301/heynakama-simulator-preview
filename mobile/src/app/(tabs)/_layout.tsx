import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { StoryOverlayProvider } from '@/components/ClubStoryModal';
import { FloatingDock } from '@/components/FloatingDock';
import { LumaPushProvider } from '@/components/LumaPushProvider';
import { SearchInputFocusContext } from '@/store/SearchInputFocusContext';
import { colors } from '@/theme/tokens';

export default function TabsLayout() {
  const [searchInputFocused, setSearchInputFocused] = useState(false);

  return (
    <StoryOverlayProvider>
      <LumaPushProvider>
        <SearchInputFocusContext.Provider value={{ searchInputFocused, setSearchInputFocused }}>
          <Tabs
            screenOptions={{
              headerShown: false,
              sceneStyle: { backgroundColor: colors.page },
            }}
            tabBar={(props) => <FloatingDock {...props} />}
          >
            <Tabs.Screen name="index" options={{ title: 'Clubs' }} />
            <Tabs.Screen name="screenings" options={{ title: 'Screenings' }} />
            <Tabs.Screen name="feed" options={{ title: 'Rewatch' }} />
            <Tabs.Screen name="lists" options={{ title: 'Lists' }} />
          </Tabs>
        </SearchInputFocusContext.Provider>
      </LumaPushProvider>
    </StoryOverlayProvider>
  );
}
