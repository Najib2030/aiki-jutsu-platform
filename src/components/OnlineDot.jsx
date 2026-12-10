// src/components/OnlineDot.jsx
import { useTranslation } from 'react-i18next';

export default function OnlineDot({ lastActiveAt, size = 10 }) {
  const { t } = useTranslation();
  
  if (!lastActiveAt) return null;

  const date = lastActiveAt.toDate ? lastActiveAt.toDate() : new Date(lastActiveAt);
  const diffMins = (Date.now() - date.getTime()) / 1000 / 60;

  // If they were active in the last 5 minutes, they are online
  const isOnline = diffMins < 5;

  return (
    <span
      title={isOnline ? t('common.online', 'Online') : t('common.offline', 'Offline')}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: isOnline ? '#2ecc71' : '#d0d0d0',
        border: '2px solid white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        flexShrink: 0
      }}
    />
  );
}