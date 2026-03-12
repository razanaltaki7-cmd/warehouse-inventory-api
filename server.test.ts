import request from 'supertest';
import app from './server';
import { getDatabase } from './database';

// Wait for database to initialize
beforeAll(async () => {
  await new Promise(resolve => setTimeout(resolve, 3000)); // 3 seconds
});

// Clear database before each test
beforeEach(async () => {
  const db = getDatabase();
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM items', (err) => {
      if (err) {
        reject(err);
      } else {
        resolve(undefined);
      }
    });
  });
});

describe('Inventory API', () => {
  describe('GET /items', () => {
    it('should return all items', async () => {
      const response = await request(app).get('/items');
      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
    });
  });

  describe('POST /items', () => {
    it('should create a new item', async () => {
      const newItem = { name: 'Test Item', sku: 'SKU001', quantity: 10 };
      const response = await request(app).post('/items').send(newItem);
      expect(response.status).toBe(201);
      expect(response.body.name).toBe(newItem.name);
    });
  });
});