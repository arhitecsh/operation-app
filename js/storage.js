export class StorageService {
    constructor(key = "operations") {
        this.key = key;
    }

    set(itemsList) {
        localStorage.setItem(this.key, JSON.stringify(itemsList));
    }

    get() {
        try {
            const items = JSON.parse(localStorage.getItem(this.key));
            return Array.isArray(items) ? items : [];
        } catch {
            return [];
        }
    }
}
