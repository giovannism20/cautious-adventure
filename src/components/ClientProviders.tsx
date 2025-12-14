"use client";

import ChatAgrinho from "./ChatAgrinho";

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ChatAgrinho />
    </>
  );
}
