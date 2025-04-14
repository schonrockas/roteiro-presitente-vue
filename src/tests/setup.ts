import {setActivePinia, createPinia} from 'pinia';
import {beforeEach} from 'vitest';

// Create a fresh Pinia instance for every test run
beforeEach(() => {
  setActivePinia(createPinia());
});
