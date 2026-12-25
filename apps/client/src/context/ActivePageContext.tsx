import { createContext, useContext } from 'react';

const ActivePageContext = createContext(0);

export const ActivePageProvider = ActivePageContext.Provider;

export function useActivePage() {
  return useContext(ActivePageContext);
}
