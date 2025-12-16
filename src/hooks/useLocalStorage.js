import { useState, useEffect } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/storage';

/**
 * Custom hook for managing localStorage with React state
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key doesn't exist
 * @returns {[value, setValue, removeValue]} - State value, setter function, and remove function
 */
export const useLocalStorage = (key, defaultValue) => {
  // Initialize state with value from localStorage or default
  const [value, setValue] = useState(() => {
    return loadFromStorage(key, defaultValue);
  });

  // Update localStorage when value changes
  useEffect(() => {
    saveToStorage(key, value);
  }, [key, value]);

  // Remove value from localStorage
  const removeValue = () => {
    setValue(defaultValue);
    window.localStorage.removeItem(`v1-${key}`);
  };

  return [value, setValue, removeValue];
};

export default useLocalStorage;
