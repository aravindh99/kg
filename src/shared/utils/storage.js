const STORAGE_PREFIX = "kg_cinemas_";

export const storage = {
    get: (key) => {
        try {
            const item = localStorage.getItem(STORAGE_PREFIX + key);
            return item ? JSON.parse(item) : null;
        } catch {
            return null;
        }
    },

    set: (key, value) => {
        try {
            localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
            return true;
        } catch {
            return false;
        }
    },

    remove: (key) => {
        try {
            localStorage.removeItem(STORAGE_PREFIX + key);
            return true;
        } catch {
            return false;
        }
    },

    clear: () => {
        try {
            Object.keys(localStorage).forEach((key) => {
                if (key.startsWith(STORAGE_PREFIX)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch {
            return false;
        }
    },
};
