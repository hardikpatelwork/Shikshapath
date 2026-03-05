const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const storageDir = process.env.STORAGE_PATH
    ? path.resolve(__dirname, '../../', process.env.STORAGE_PATH)
    : path.resolve(__dirname, '../../storage');

class StorageService {
    constructor() {
        if (!fs.existsSync(storageDir)) {
            fs.mkdirSync(storageDir, { recursive: true });
        }
    }

    async save(key, buffer) {
        const fullPath = path.join(storageDir, key);
        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(fullPath, buffer);
        return `/files/${key}`;
    }

    async get(key) {
        const fullPath = path.join(storageDir, key);
        if (!fs.existsSync(fullPath)) return null;
        return fs.readFileSync(fullPath);
    }

    async getSignedUrl(key) {
        // In local dev, we just expose the static files via Express /files
        // In production, this would generate an R2 signed URL.
        return `/files/${key}`;
    }

    async delete(key) {
        const fullPath = path.join(storageDir, key);
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            return true;
        }
        return false;
    }

    async exists(key) {
        const fullPath = path.join(storageDir, key);
        return fs.existsSync(fullPath);
    }
}

module.exports = new StorageService();
