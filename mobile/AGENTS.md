This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Performance & GPU-First Rules (Non-Negotiable)

- **Reanimated 4 UI-thread animations only.** Never import `Animated` from `react-native`, never use `useNativeDriver: false`, and never use `LayoutAnimation`. Drive all motion via `useSharedValue`, `useAnimatedStyle`, `withTiming`, `withSpring`, `withRepeat`, and `runOnJS` inside completion callbacks.
- **Animate GPU-composited properties only.** Prefer `transform` (`translateX`, `translateY`, `scale`, `scaleX`, `scaleY`, `rotate`) and `opacity`. Only animate `borderRadius` on fixed-size GPU-transformed layers. Never animate layout props (`width`, `height`, `top`, `left`, `margin`, `padding`) per frame — use `scaleX` + `transformOrigin: 'left center'` for progress bars.
- **Passive UI-thread click feedback.** Use `<SpringPressable>` (passive `Gesture.Manual()` worklet + `Reanimated.createAnimatedComponent(Pressable)`) for all buttons, pills, tabs, and interactive cards — spring feedback triggers **only on confirmed click** (`onTouchesUp` with `<= 8px` drift, never on touch-down, hold, hover, or scroll). Always wrap the direct child of any React Native `<Modal>` in `<GestureHandlerRootView style={{ flex: 1 }}>` so RNGH gestures run inside Android modal dialogs.
- **GPU-cached media only.** Always import `Image` from `expo-image` with `cachePolicy="memory-disk"` (never `Image` from `react-native`). Always use `surfaceType="textureView"` on `expo-video` `<VideoView>` and unmount it during open/close morphs.
- **Zero expensive visual/UX anti-patterns.** Zero `BlurView` / live blur passes, zero tap/press opacity dimming, zero focus outlines, zero tap highlights, and zero haptics.
- **Protect the JS thread.** Isolate `setInterval` timers into `React.memo` leaf components so whole screens never re-render on ticks. Wrap hot presentational primitives in `React.memo`. Prefer `useSafeAreaInsets()` on a plain `<View>` over `<SafeAreaView>` inside animated containers. Debounce `AsyncStorage` writes by at least `500ms`.
