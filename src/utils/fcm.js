// src/utils/fcm.js
import { getToken } from "firebase/messaging";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { messaging, db } from "../firebase/config";

const VAPID_KEY = "BHLSNIRwUTx1E0d4vLR89UMTbAzdMX1YmHvQDJQoU_CuCjsJoz2irZINizym4aVjWXXKeiqllTX6rE4S8z0ZY4Y";

export const requestNotificationPermission = async (userId, force = false) => {
  if (!messaging) return null;

  // If the user explicitly turned it off, don't auto-generate tokens (unless 'force' is true, meaning they clicked the toggle ON)
  if (!force && localStorage.getItem('notifications_disabled') === 'true') {
    console.log("Notifications are disabled by user preference.");
    return null;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const currentToken = await getToken(messaging, { vapidKey: VAPID_KEY });
      
      if (currentToken) {
        const userRef = doc(db, "users", userId);
        await updateDoc(userRef, {
          fcmTokens: arrayUnion(currentToken)
        });
        // Remove the disabled flag since they are enabling it
        localStorage.removeItem('notifications_disabled');
        return currentToken;
      }
    }
  } catch (error) {
    console.error("An error occurred while retrieving token: ", error);
  }
};

export const disableNotifications = async (userId) => {
  if (!messaging) return;
  try {
    // Save the preference so AuthContext knows not to auto-enable it on refresh
    localStorage.setItem('notifications_disabled', 'true');
    
    const currentToken = await getToken(messaging, { vapidKey: VAPID_KEY });
    if (currentToken) {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        fcmTokens: arrayRemove(currentToken)
      });
      console.log("Notifications disabled for this device.");
    }
  } catch (error) {
    console.error("Error disabling notifications:", error);
  }
};