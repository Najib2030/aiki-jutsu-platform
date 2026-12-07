// src/components/LeaderboardStudentModal.jsx
import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { X, Medal, Award, Sparkles, Calendar, Clock, User } from 'lucide-react';
import { BELT_COLORS, getBeltLabel, formatTimeInDojo } from '../utils/experience';
import { BADGES, RARITY, getTier } from '../utils/badges';
import BadgeDetailModal from './BadgeDetailModal'; // <-- NEW IMPORT
import styles from './LeaderboardStudentModal.module.css';

function beltTextColor(belt) {
  return belt === 'yellow' || belt === 'dan1' ? '#1a1a1a' : '#fff';
}

function initials(name) {
  return (name || '?').trim().charAt(0).toUpperCase() || '?';
}

export default function LeaderboardStudentModal({ isOpen, student, rank, onClose }) {
  const { t } = useTranslation();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState(null); // <-- NEW STATE
  const bodyRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setIsScrolled(false);
      setSelectedBadge(null); // Reset badge when modal closes
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => { 
      if (e.key === 'Escape') {
        if (selectedBadge) setSelectedBadge(null);
        else onClose();
      } 
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, selectedBadge]);

  if (!isOpen || !student) return null;

  const belt = student.belt || 'yellow';
  const beltColor = BELT_COLORS[belt] || '#ccc';
  const tier = getTier(student.xp);
  
  const earnedBadges = (student.claimedBadges || [])
    .map(id => BADGES.find(b => b.id === id))
    .filter(Boolean);

  const joined = student.joinedDate
    ? new Date(student.joinedDate + 'T00:00:00')
    : student.createdAt?.toDate?.();
  const timeInDojo = formatTimeInDojo(student.joinedDate) ||
    (student.createdAt ? t('studentProfile.justStarted') : '—');

  const handleScroll = (e) => {
    setIsScrolled(e.target.scrollTop > 40);
  };

  return createPortal(
    <>
      <div className={styles.overlay} onClick={onClose}>
        <div
          className={styles.modalCard}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          {/* Header */}
          <div
            className={`${styles.modalHeader} ${isScrolled ? styles.collapsed : ''}`}
            style={{ background: `linear-gradient(135deg, ${beltColor}22, ${beltColor}08)` }}
          >
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
              <X size={20} strokeWidth={2} />
            </button>

            <div className={styles.heroSection}>
              {rank && !isScrolled && (
                <div className={styles.rankBadge}>
                  {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                </div>
              )}
              
              <div
                className={styles.avatar}
                style={{
                  backgroundColor: beltColor,
                  color: beltTextColor(belt),
                  borderColor: beltColor,
                }}
              >
                {student.profileImageUrl ? (
                  <img src={student.profileImageUrl} alt={student.name} />
                ) : (
                  <span>{initials(student.name)}</span>
                )}
              </div>

              <div className={styles.nameChipsGroup}>
                <h2 className={styles.name}>{student.name}</h2>
                
                <div className={styles.headerChips}>
                  <span
                    className={styles.beltChip}
                    style={{ backgroundColor: beltColor, color: beltTextColor(belt) }}
                  >
                    <Award size={12} strokeWidth={2.5} />
                    {getBeltLabel(belt)}
                  </span>
                  {!isScrolled && (
                    <span
                      className={styles.tierChip}
                      style={{ color: tier.color, borderColor: tier.color }}
                    >
                      <Sparkles size={12} strokeWidth={2.5} />
                      {t(`competition.tiers.${tier.key}`, { defaultValue: tier.key })}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.xpDisplay}>
                <span className={styles.xpValue}>{Number(student.xp).toLocaleString()}</span>
                <span className={styles.xpLabel}>XP</span>
              </div>
            </div>
          </div>

          {/* Body */}
          <div 
            className={styles.modalBody} 
            ref={bodyRef} 
            onScroll={handleScroll}
          >
            
            {/* Personal Info Section */}
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>
                  <User size={12} strokeWidth={2.5} /> {t('studentProfile.age', { defaultValue: 'Age' })}
                </span>
                <span className={styles.infoValue}>{student.age || '—'}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>
                  <Calendar size={12} strokeWidth={2.5} /> {t('studentProfile.joined', { defaultValue: 'Joined' })}
                </span>
                <span className={styles.infoValue}>
                  {joined ? joined.toLocaleDateString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric',
                  }) : '—'}
                </span>
              </div>
              <div className={styles.infoItem} style={{ gridColumn: '1 / -1' }}>
                <span className={styles.infoLabel}>
                  <Clock size={12} strokeWidth={2.5} /> {t('studentProfile.timeInDojo', { defaultValue: 'Time in Dojo' })}
                </span>
                <span className={styles.infoValue}>{timeInDojo}</span>
              </div>
            </div>

            {/* Badges Section */}
            <h3 className={styles.sectionTitle} style={{ marginTop: '24px' }}>
              <Medal size={16} strokeWidth={2} />
              {t('competition.earnedBadges', { defaultValue: 'Earned Badges' })}
              <span className={styles.badgeCount}>({earnedBadges.length})</span>
            </h3>

            {earnedBadges.length === 0 ? (
              <div className={styles.emptyBadges}>
                <span>🥋</span>
                <p>{t('competition.noBadgesYet', { defaultValue: 'No badges earned yet. Keep training!' })}</p>
              </div>
            ) : (
              <div className={styles.badgeGrid}>
                {earnedBadges.map((badge) => {
                  const rarityInfo = RARITY[badge.rarity] || RARITY.common;
                  return (
                    <div 
                      key={badge.id} 
                      className={styles.badgeCard}
                      style={{ borderColor: rarityInfo.color, cursor: 'pointer' }} // <-- ADDED CURSOR POINTER
                      onClick={() => setSelectedBadge(badge)} // <-- NEW CLICK HANDLER
                    >
                      <div className={styles.badgeIconWrapper} style={{ background: `${rarityInfo.color}15` }}>
                        <span className={styles.badgeIcon}>{badge.icon}</span>
                      </div>
                      <div className={styles.badgeInfo}>
                        <span className={styles.badgeName}>
                          {t(`badges.${badge.id}.name`, { defaultValue: badge.id.replace(/_/g, ' ') })}
                        </span>
                        <span 
                          className={styles.badgeRarity}
                          style={{ color: rarityInfo.color }}
                        >
                          {t(`badges.rarity.${badge.rarity}`, { defaultValue: badge.rarity })} • {rarityInfo.xp} XP
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* NEW: Render the Badge Detail Modal on top */}
      <BadgeDetailModal 
        isOpen={!!selectedBadge} 
        badge={selectedBadge} 
        onClose={() => setSelectedBadge(null)} 
      />
    </>,
    document.body
  );
}