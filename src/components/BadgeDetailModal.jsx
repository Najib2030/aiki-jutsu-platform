// src/components/BadgeDetailModal.jsx
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation, Trans } from 'react-i18next';
import { X, LockKeyhole, Sparkles } from 'lucide-react';
import { RARITY } from '../utils/badges';
import styles from './BadgeDetailModal.module.css';

export default function BadgeDetailModal({ isOpen, badge, onClose }) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !badge) return null;

  const rarityInfo = RARITY[badge.rarity] || RARITY.common;

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modalCard}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
          <X size={20} strokeWidth={2} />
        </button>

        <div className={styles.content}>
          {/* Badge Icon */}
          <div 
            className={styles.iconWrapper} 
            style={{ background: `${rarityInfo.color}15`, borderColor: `${rarityInfo.color}40` }}
          >
            <span className={styles.badgeIcon}>{badge.icon}</span>
          </div>

          {/* Badge Name */}
          <h2 className={styles.badgeName}>
            {t(`badges.${badge.id}.name`, { defaultValue: badge.id.replace(/_/g, ' ') })}
          </h2>

          {/* Chips (Category, Rarity, XP) */}
          <div className={styles.chipsRow}>
            <span className={styles.categoryChip}>
              {t(`badges.categories.${badge.category}`, { defaultValue: badge.category })}
            </span>
            <span 
              className={styles.rarityChip} 
              style={{ color: rarityInfo.color, borderColor: rarityInfo.color }}
            >
              <Sparkles size={12} strokeWidth={2.5} />
              {t(`badges.rarity.${badge.rarity}`, { defaultValue: badge.rarity })} • {rarityInfo.xp} XP
            </span>
          </div>

          {/* Description */}
          <p className={styles.description}>
            {t(`badges.${badge.id}.description`, { defaultValue: 'No description available.' })}
          </p>

          {/* How to unlock (Hint) */}
          <div className={styles.hintBox}>
            {/* <div className={styles.hintIcon}>
              <LockKeyhole size={18} strokeWidth={2} />
            </div> */}
            <div className={styles.hintText}>
              <Trans 
                i18nKey="badges.unlockHint" 
                values={{ hint: t(`badges.${badge.id}.hint`, { defaultValue: 'Keep training to unlock this badge.' }) }}
                components={{ strong: <strong /> }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}