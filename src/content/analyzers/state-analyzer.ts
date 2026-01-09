import { StateAnalysis, StateStore } from '../../types';
import Logger from '../../utils/logger';

/**
 * Analyzes state management patterns
 */
class StateAnalyzer {
    /**
     * Perform state analysis
     */
    static analyze(): StateAnalysis {
        Logger.time('State Analysis');

        const stateManagement = this.detectStateManagement();
        const stores = this.extractStores();
        const globalState = stores.length > 0;

        Logger.timeEnd('State Analysis');

        return {
            stateManagement,
            stores,
            globalState
        };
    }

    /**
     * Detect state management library
     */
    private static detectStateManagement(): string | undefined {
        const win = window as any;

        // Redux
        if (win.__REDUX_DEVTOOLS_EXTENSION__ || this.hasReduxStore()) {
            return 'Redux';
        }

        // MobX
        if (win.mobx || win.__mobxInstanceCount) {
            return 'MobX';
        }

        // Vuex
        if (win.$store || this.hasVuexStore()) {
            return 'Vuex';
        }

        // Zustand
        if (this.hasZustandStore()) {
            return 'Zustand';
        }

        // Recoil
        if (win.__RECOIL_DEVTOOLS_GLOBAL_HOOK__) {
            return 'Recoil';
        }

        // Jotai
        if (this.hasJotaiStore()) {
            return 'Jotai';
        }

        // ASP.NET ViewState
        if (document.getElementById('__VIEWSTATE')) {
            return 'ASP.NET ViewState';
        }

        return undefined;
    }

    /**
     * Check for Redux store
     */
    private static hasReduxStore(): boolean {
        const win = window as any;
        return !!(win.store || win.__store || win.__REDUX_STORE__);
    }

    /**
     * Check for Vuex store
     */
    private static hasVuexStore(): boolean {
        const win = window as any;

        if (win.$store) {
            return true;
        }

        // Check Vue instance
        const app = document.querySelector('#app') as any;
        if (app && app.__vue__ && app.__vue__.$store) {
            return true;
        }

        return false;
    }

    /**
     * Check for Zustand store
     */
    private static hasZustandStore(): boolean {
        const win = window as any;

        // Zustand doesn't have a global marker, so we check for common patterns
        return !!(win.useStore || win.__zustand);
    }

    /**
     * Check for Jotai store
     */
    private static hasJotaiStore(): boolean {
        const win = window as any;
        return !!(win.__jotai || win.atom);
    }

    /**
     * Extract store information
     */
    private static extractStores(): StateStore[] {
        const stores: StateStore[] = [];

        // Extract Redux stores
        stores.push(...this.extractReduxStores());

        // Extract Vuex stores
        stores.push(...this.extractVuexStores());

        // Extract MobX stores
        stores.push(...this.extractMobXStores());

        return stores;
    }

    /**
     * Extract Redux stores
     */
    private static extractReduxStores(): StateStore[] {
        const stores: StateStore[] = [];
        const win = window as any;

        const reduxStore = win.store || win.__store || win.__REDUX_STORE__;

        if (reduxStore && typeof reduxStore.getState === 'function') {
            try {
                const state = reduxStore.getState();
                const properties = Object.keys(state);

                stores.push({
                    name: 'Redux Store',
                    type: 'Redux',
                    properties
                });
            } catch (error) {
                Logger.warn('Could not access Redux store state:', error);
            }
        }

        return stores;
    }

    /**
     * Extract Vuex stores
     */
    private static extractVuexStores(): StateStore[] {
        const stores: StateStore[] = [];
        const win = window as any;

        const vuexStore = win.$store;

        if (vuexStore && vuexStore.state) {
            try {
                const properties = Object.keys(vuexStore.state);

                stores.push({
                    name: 'Vuex Store',
                    type: 'Vuex',
                    properties
                });
            } catch (error) {
                Logger.warn('Could not access Vuex store state:', error);
            }
        }

        return stores;
    }

    /**
     * Extract MobX stores
     */
    private static extractMobXStores(): StateStore[] {
        const stores: StateStore[] = [];
        const win = window as any;

        // MobX stores are typically custom, so we can only detect their presence
        if (win.mobx || win.__mobxInstanceCount) {
            stores.push({
                name: 'MobX Store',
                type: 'MobX',
                properties: ['(MobX observables detected)']
            });
        }

        return stores;
    }
}

export default StateAnalyzer;
