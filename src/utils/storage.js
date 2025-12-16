/**
 * Storage utility for managing localStorage with versioning
 * Version prefix: v1- ensures backward compatibility
 */

const STORAGE_VERSION = 'v1';

/**
 * Generate storage key with version prefix
 * @param {string} key - The storage key
 * @returns {string} - Prefixed storage key
 */
const getStorageKey = (key) => `${STORAGE_VERSION}-${key}`;

/**
 * Load data from localStorage
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key doesn't exist
 * @returns {*} - Parsed data or default value
 */
export const loadFromStorage = (key, defaultValue) => {
  try {
    const item = window.localStorage.getItem(getStorageKey(key));
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error loading ${key} from storage:`, error);
    return defaultValue;
  }
};

/**
 * Save data to localStorage
 * @param {string} key - Storage key
 * @param {*} value - Data to save
 * @returns {boolean} - Success status
 */
export const saveToStorage = (key, value) => {
  try {
    window.localStorage.setItem(getStorageKey(key), JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error);

    // Check if quota exceeded
    if (error.name === 'QuotaExceededError') {
      console.error('LocalStorage quota exceeded. Consider clearing old data or using a different storage solution.');
    }

    return false;
  }
};

/**
 * Remove data from localStorage
 * @param {string} key - Storage key
 * @returns {boolean} - Success status
 */
export const removeFromStorage = (key) => {
  try {
    window.localStorage.removeItem(getStorageKey(key));
    return true;
  } catch (error) {
    console.error(`Error removing ${key} from storage:`, error);
    return false;
  }
};

/**
 * Clear all app data from localStorage
 * Removes only keys with our version prefix
 * @returns {boolean} - Success status
 */
export const clearStorage = () => {
  try {
    const keys = Object.keys(window.localStorage);
    const appKeys = keys.filter(key => key.startsWith(STORAGE_VERSION));

    appKeys.forEach(key => {
      window.localStorage.removeItem(key);
    });

    return true;
  } catch (error) {
    console.error('Error clearing storage:', error);
    return false;
  }
};

/**
 * Get storage usage information
 * @returns {object} - Storage stats
 */
export const getStorageStats = () => {
  try {
    let totalSize = 0;
    const keys = Object.keys(window.localStorage);
    const appKeys = keys.filter(key => key.startsWith(STORAGE_VERSION));

    const breakdown = {};

    appKeys.forEach(key => {
      const value = window.localStorage.getItem(key);
      const size = new Blob([value]).size;
      totalSize += size;

      // Remove version prefix for display
      const displayKey = key.replace(`${STORAGE_VERSION}-`, '');
      breakdown[displayKey] = {
        size: size,
        sizeKB: (size / 1024).toFixed(2)
      };
    });

    return {
      totalSize,
      totalSizeKB: (totalSize / 1024).toFixed(2),
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
      itemCount: appKeys.length,
      breakdown
    };
  } catch (error) {
    console.error('Error getting storage stats:', error);
    return null;
  }
};

/**
 * Check if storage is available
 * @returns {boolean} - Whether localStorage is available
 */
export const isStorageAvailable = () => {
  try {
    const test = '__storage_test__';
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Estimate remaining storage space (approximate)
 * Most browsers limit localStorage to 5-10MB
 * @returns {object} - Estimated storage info
 */
export const estimateRemainingStorage = () => {
  try {
    const stats = getStorageStats();
    const estimatedLimit = 5 * 1024 * 1024; // Assume 5MB limit
    const used = stats.totalSize;
    const remaining = estimatedLimit - used;
    const percentUsed = ((used / estimatedLimit) * 100).toFixed(1);

    return {
      used,
      usedMB: stats.totalSizeMB,
      remaining,
      remainingMB: (remaining / (1024 * 1024)).toFixed(2),
      percentUsed,
      estimatedLimit,
      estimatedLimitMB: (estimatedLimit / (1024 * 1024)).toFixed(0)
    };
  } catch (error) {
    console.error('Error estimating storage:', error);
    return null;
  }
};
