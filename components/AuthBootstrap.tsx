'use client';

import { useEffect, useRef } from 'react';
import { refreshAccessToken } from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';

export function AuthBootstrap() {
  const ranRef = useRef(false);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    if (ranRef.current || isInitialized) return;
    ranRef.current = true;
    void refreshAccessToken();
  }, [isInitialized]);

  return null;
}
