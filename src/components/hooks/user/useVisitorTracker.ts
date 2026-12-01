import { useEffect, useRef } from 'react';
import { http } from '../../utils/axios-config';

const VISITOR_ID_KEY = 'shop_visitor_id';
const SESSION_ID_KEY = 'shop_session_id';
const TRACKED_FLAG_KEY = 'shop_visit_tracked';

const generateId = (prefix: string): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const getOrCreateStorageId = (storage: Storage, key: string, prefix: string): string => {
  const existing = storage.getItem(key);
  if (existing) return existing;
  const created = generateId(prefix);
  storage.setItem(key, created);
  return created;
};

/**
 * Ghi nhận lượt truy cập website một lần mỗi phiên (session)
 * Gọi public endpoint POST /api/v1/statistics/track
 */
export function useVisitorTracker(): void {
  const hasAttemptedRef = useRef(false);

  useEffect(() => {
    if (hasAttemptedRef.current) return;
    hasAttemptedRef.current = true;

    try {
      if (sessionStorage.getItem(TRACKED_FLAG_KEY)) {
        return;
      }

      const visitorId = getOrCreateStorageId(localStorage, VISITOR_ID_KEY, 'vis');
      const sessionId = getOrCreateStorageId(sessionStorage, SESSION_ID_KEY, 'ses');

      http
        .post('/statistics/track', {
          visitorId,
          sessionId,
          path: window.location.pathname,
          referrer: document.referrer || '',
        })
        .then(() => {
          sessionStorage.setItem(TRACKED_FLAG_KEY, '1');
        })
        .catch(() => {
          // Không làm gián đoạn trải nghiệm người dùng nếu tracking thất bại
        });
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }, []);
}
