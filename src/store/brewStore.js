// src/store/brewStore.js
import { ref, provide, inject } from 'vue';

const BREW_STORAGE_KEY = 'brainbrew';

export const createBrewStore = () => {
  const brews = ref(JSON.parse(localStorage.getItem(BREW_STORAGE_KEY)) || []);
  
  const saveBrews = () => {
    localStorage.setItem(BREW_STORAGE_KEY, JSON.stringify(brews.value));
  };

  const addBrew = (brew) => {
    // Check if brew already exists to prevent duplicates
    const exists = brews.value.some(b => 
      b.content === brew.content && b.type === brew.type
    );
    
    if (!exists) {
      const newBrew = {
        ...brew,
        id: Date.now(),
        isCustom: false,
        addedAt: new Date().toISOString()
      };
      brews.value.unshift(newBrew);
      saveBrews();
      return newBrew;
    }
    return null;
  };

  const addMultipleBrews = (items) => {
    const addedBrews = [];
    items.forEach(brew => {
      const added = addBrew(brew);
      if (added) addedBrews.push(added);
    });
    return addedBrews;
  };

  const removeBrew = (id) => {
    const index = brews.value.findIndex(b => b.id === id);
    if (index !== -1) {
      brews.value.splice(index, 1);
      saveBrews();
      return true;
    }
    return false;
  };

  const clearAll = () => {
    brews.value = [];
    saveBrews();
  };

  return {
    brews,
    addBrew,
    addMultipleBrews,
    removeBrew,
    clearAll
  };
};

export const useBrewStore = () => {
  const store = inject('brewStore');
  if (!store) {
    throw new Error('Brew store not provided');
  }
  return store;
};

export const provideBrewStore = (app) => {
  const store = createBrewStore();
  app.provide('brewStore', store);
  return store;
};