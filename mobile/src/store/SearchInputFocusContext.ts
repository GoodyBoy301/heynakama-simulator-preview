import { createContext } from 'react';

export const SearchInputFocusContext = createContext({
  searchInputFocused: false,
  setSearchInputFocused: (_focused: boolean) => {},
});
