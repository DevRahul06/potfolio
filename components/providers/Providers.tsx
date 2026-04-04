"use client";

import { Provider }     from "react-redux";
import { PersistGate }  from "redux-persist/integration/react";
import { store, persistor } from "@/store";
import { Toaster }      from "@/components/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      {/*
        PersistGate waits for auth state to rehydrate from localStorage
        before rendering. Prevents the login flash where the app briefly
        shows the unauthenticated state before Redux loads saved auth.
        loading={null} = render nothing while rehydrating (< 10ms).
      */}
      <PersistGate loading={null} persistor={persistor}>
        {children}
        <Toaster richColors position="top-right" theme="dark" />
      </PersistGate>
    </Provider>
  );
}