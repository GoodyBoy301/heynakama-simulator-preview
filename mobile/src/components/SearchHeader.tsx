import { useRouter } from 'expo-router';
import React, { memo, useContext, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CloseIcon, SearchIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { SearchInputFocusContext } from '@/store/SearchInputFocusContext';
import { colors, fontWeights, spacing } from '@/theme/tokens';

const ACTION_WIDTH = 112;
const SEARCH_ACTION_WIDTH = 76;
const ROW_GAP = 8;
const CORNER_RADIUS = 12;
const ACTION_TRAVEL = ACTION_WIDTH - SEARCH_ACTION_WIDTH;
// Overlap the end caps by a point so fractional transforms cannot leave seams.
const ACTION_CENTER_WIDTH = ACTION_WIDTH - 2 * CORNER_RADIUS + 2;

export interface SearchHeaderAction {
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
}

interface SearchHeaderProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: () => void;
  onClear?: () => void;
  loading?: boolean;
  placeholder?: string;
  rightAction?: SearchHeaderAction;
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
}

export const SearchHeader = memo(function SearchHeader({
  value: controlledValue,
  onChangeText,
  onSubmit,
  onClear,
  loading = false,
  placeholder = 'Search',
  rightAction,
  inputRef: externalRef,
}: SearchHeaderProps) {
  const router = useRouter();
  const { setSearchInputFocused } = useContext(SearchInputFocusContext);
  const internalRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const inputRef = externalRef ?? internalRef;
  const [localQuery, setLocalQuery] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const progress = useSharedValue(0);
  const rowWidth = useSharedValue(0);
  const idleActionWidth = rightAction ? ACTION_WIDTH : 0;
  const minReserve = rightAction ? SEARCH_ACTION_WIDTH + ROW_GAP : 0;

  const fieldFill = useAnimatedStyle(() => {
    const idleReserve = idleActionWidth ? idleActionWidth + ROW_GAP : 0;
    const focusedReserve = SEARCH_ACTION_WIDTH + ROW_GAP;
    const reserve = idleReserve + (focusedReserve - idleReserve) * progress.value;
    const maxFieldWidth = Math.max(1, rowWidth.value - minReserve);

    return {
      opacity: rowWidth.value > 0 ? 1 : 0,
      transform: [{ scaleX: Math.max(0, (rowWidth.value - reserve) / maxFieldWidth) }],
    };
  });
  const actionLeft = useAnimatedStyle(() => ({
    transform: [{ translateX: ACTION_TRAVEL * progress.value }],
  }));
  const actionCenter = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 - (ACTION_TRAVEL / ACTION_CENTER_WIDTH) * progress.value }],
  }));
  const standaloneAction = useAnimatedStyle(() => ({ opacity: progress.value }));
  const idleLabel = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ translateX: ACTION_TRAVEL * progress.value / 2 }],
  }));
  const searchLabel = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateX: rightAction ? -ACTION_TRAVEL * (1 - progress.value) / 2 : 0 }],
  }));
  const trailingControl = useAnimatedStyle(() => {
    const idleReserve = idleActionWidth ? idleActionWidth + ROW_GAP : 0;
    const searchReserve = SEARCH_ACTION_WIDTH + ROW_GAP;
    const travel = idleReserve - searchReserve;
    return { transform: [{ translateX: travel * (progress.value - Number(searchActive)) }] };
  });

  const setSearchMode = (active: boolean) => {
    if (active === searchActive) return;

    setSearchActive(active);
    progress.value = withTiming(active ? 1 : 0, {
      duration: 200,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      reduceMotion: ReduceMotion.System,
    });
  };

  const controlled =
    typeof controlledValue === 'string' && typeof onChangeText === 'function';
  const value = controlled ? controlledValue : localQuery;

  const handleChange = (text: string) => {
    if (controlled) {
      onChangeText(text);
    } else {
      setLocalQuery(text);
    }
  };

  const handleClear = () => {
    inputRef.current?.blur();
    setSearchMode(false);
    if (controlled) {
      onChangeText('');
      onClear?.();
    } else {
      setLocalQuery('');
    }
  };

  const handleSubmit = () => {
    const q = value.trim();
    if (!q || loading) return;

    Keyboard.dismiss();
    if (onSubmit) {
      onSubmit();
      return;
    }
    router.push({ pathname: '/(tabs)/lists', params: { q } });
  };

  return (
    <View style={styles.bar}>
      <View
        style={styles.row}
        onLayout={(event) => { rowWidth.value = event.nativeEvent.layout.width; }}
      >
        <Animated.View
          pointerEvents="none"
          style={[styles.searchFill, { right: minReserve }, fieldFill]}
        />
        <View style={styles.searchBar}>
          <SpringPressable
            onPress={() => inputRef.current?.focus()}
            accessibilityRole="button"
            accessibilityLabel="Focus search"
            hitSlop={8}
          >
            <SearchIcon size={16} color={colors.inkMuted} strokeWidth={32} />
          </SpringPressable>
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={handleChange}
            onFocus={() => {
              setSearchInputFocused(true);
              setSearchMode(true);
            }}
            onBlur={() => {
              setSearchInputFocused(false);
              // A tap on Search can blur the input before the button's press fires.
              if (!value.trim()) setSearchMode(false);
            }}
            returnKeyType="done"
            accessibilityLabel={placeholder}
            placeholder={searchActive ? undefined : placeholder}
            placeholderTextColor={colors.inkMuted}
            cursorColor={colors.ink}
            selectionColor={Platform.OS === 'ios' ? colors.ink : undefined}
            autoCorrect={false}
            autoCapitalize="none"
            style={styles.searchInput}
          />
          {(loading || value.length > 0) && (
            <Animated.View style={trailingControl}>
              {loading ? (
                <ActivityIndicator size="small" color={colors.inkMuted} />
              ) : (
                <SpringPressable
                  onPress={handleClear}
                  hitSlop={8}
                  scaleTo={0.88}
                  accessibilityLabel="Clear search"
                >
                  <CloseIcon size={15} color={colors.inkMuted} strokeWidth={36} />
                </SpringPressable>
              )}
            </Animated.View>
          )}
        </View>

        <SpringPressable
          onPress={() => {
            if (searchActive) {
              handleSubmit();
            } else if (rightAction) {
              Keyboard.dismiss();
              rightAction.onPress();
            }
          }}
          disabled={searchActive ? !value.trim() || loading : !rightAction}
          accessible={searchActive || Boolean(rightAction)}
          accessibilityLabel={searchActive ? 'Search' : rightAction?.accessibilityLabel ?? rightAction?.label}
          accessibilityRole="button"
          style={[
            styles.actionBtn,
            { width: searchActive ? SEARCH_ACTION_WIDTH : idleActionWidth },
            !searchActive && !rightAction && styles.hiddenAction,
          ]}
        >
          {rightAction ? (
            <View pointerEvents="none" style={styles.actionChrome}>
              <Animated.View style={[styles.actionLeft, searchActive && styles.searchActionFill, actionLeft]} />
              <Animated.View style={[styles.actionCenter, searchActive && styles.searchActionFill, actionCenter]} />
              <View style={[styles.actionRight, searchActive && styles.searchActionFill]} />
            </View>
          ) : (
            <Animated.View pointerEvents="none" style={[styles.standaloneAction, standaloneAction]} />
          )}
          {rightAction && (
            <Animated.View
              pointerEvents="none"
              style={[styles.actionLabel, styles.idleActionLabel, idleLabel]}
            >
              {rightAction.icon}
              <Text style={styles.actionText} numberOfLines={1}>{rightAction.label}</Text>
            </Animated.View>
          )}
          <Animated.View
            pointerEvents="none"
            style={[styles.actionLabel, styles.searchActionLabel, searchLabel]}
          >
            <Text style={[styles.actionText, styles.searchActionText]}>Search</Text>
          </Animated.View>
        </SpringPressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.page,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    paddingBottom: 10,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ROW_GAP,
  },
  searchFill: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#18181A',
    borderRadius: 12,
    transformOrigin: 'left center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  actionBtn: {
    height: 40,
  },
  actionChrome: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: ACTION_WIDTH,
  },
  actionLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: CORNER_RADIUS,
    borderTopLeftRadius: CORNER_RADIUS,
    borderBottomLeftRadius: CORNER_RADIUS,
    backgroundColor: colors.ink,
  },
  actionCenter: {
    position: 'absolute',
    right: CORNER_RADIUS - 1,
    top: 0,
    bottom: 0,
    width: ACTION_CENTER_WIDTH,
    backgroundColor: colors.ink,
    transformOrigin: 'right center',
  },
  actionRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: CORNER_RADIUS,
    borderTopRightRadius: CORNER_RADIUS,
    borderBottomRightRadius: CORNER_RADIUS,
    backgroundColor: colors.ink,
  },
  searchActionFill: {
    backgroundColor: colors.inset,
  },
  standaloneAction: {
    ...StyleSheet.absoluteFill,
    left: undefined,
    width: SEARCH_ACTION_WIDTH,
    borderRadius: CORNER_RADIUS,
    backgroundColor: colors.inset,
  },
  hiddenAction: {
    position: 'absolute',
    right: 0,
  },
  actionLabel: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  idleActionLabel: {
    width: ACTION_WIDTH,
  },
  searchActionLabel: {
    width: SEARCH_ACTION_WIDTH,
  },
  actionText: {
    color: colors.inkOnLight,
    fontSize: 13.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.1,
  },
  searchActionText: {
    color: colors.ink,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    paddingHorizontal: 0,
    margin: 0,
    color: colors.ink,
    fontSize: 15,
    fontWeight: fontWeights.regular,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
});
