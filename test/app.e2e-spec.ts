import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { rmSync } from 'fs';
import { join } from 'path';
import request from 'supertest';
import { App } from 'supertest/types';

const e2eDbPath = join(process.cwd(), 'data', `test-e2e-${Date.now()}.sqlite`);
process.env.NODE_ENV = 'test';
process.env.DATABASE_PATH = e2eDbPath;
process.env.SEED_DEMO = 'false';
process.env.ADMIN_EMAIL = 'admin-e2e@bizora.ai';
process.env.ADMIN_PASSWORD = 'StrongAdminPassword123!';
process.env.JWT_ACCESS_SECRET = 'e2e-access-secret-at-least-32-characters-long';
process.env.JWT_REFRESH_SECRET = 'e2e-refresh-secret-at-least-32-characters-long';
process.env.ALLOW_MANUAL_WALLET_CHARGE = 'false';

import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('Bizora AI Backend (e2e)', () => {
  let app: INestApplication<App>;
  const dbPath = e2eDbPath;

  let tokenA = '';
  let refreshA = '';
  let tokenB = '';
  let adminToken = '';

  let customerAId = '';
  let productAId = '';
  let orderAId = '';
  let quotationAId = '';
  let invoiceAId = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    rmSync(dbPath, { force: true });
  });

  it('health returns 200 and protected routes require auth (401)', async () => {
    await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    await request(app.getHttpServer()).get('/api/v1/customers').expect(401);
  });

  it('registers users A & B, logs in admin, rejects duplicate email and invalid login', async () => {
    const regA = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'کاربر اول',
        email: 'usera@bizora.ai',
        password: 'Password123!',
        businessName: 'فروشگاه الف',
      })
      .expect(201);
    tokenA = regA.body.accessToken;
    refreshA = regA.body.refreshToken;

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'کاربر تکراری',
        email: 'usera@bizora.ai',
        password: 'Password123!',
      })
      .expect(409);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'usera@bizora.ai', password: 'wrong-password' })
      .expect(401);

    const regB = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'کاربر دوم',
        email: 'userb@bizora.ai',
        password: 'Password123!',
        businessName: 'فروشگاه ب',
      })
      .expect(201);
    tokenB = regB.body.accessToken;

    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'admin-e2e@bizora.ai', password: 'StrongAdminPassword123!' })
      .expect(201);
    adminToken = adminLogin.body.accessToken;
  });

  it('rejects extra fields and invalid enums via ValidationPipe', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        name: 'تست',
        phone: '09120000000',
        email: 't@t.ir',
        extraField: 'should-fail',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        name: 'تست',
        phone: '09120000000',
        email: 't@t.ir',
        type: 'invalid_enum',
      })
      .expect(400);
  });

  it('creates customer & product for A, enforces tenant isolation for B (404 & empty lists)', async () => {
    const cust = await request(app.getHttpServer())
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        name: 'مشتری آرتا',
        phone: '09121112233',
        email: 'arta@test.ir',
        type: 'vip',
      })
      .expect(201);
    customerAId = cust.body.id;

    const prod = await request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        name: 'لپ‌تاپ پرو',
        sku: 'LAP-100',
        category: 'لپ‌تاپ',
        purchasePrice: 30000000,
        sellingPrice: 40000000,
        stockCentral: 10,
        stockStore: 0,
        stockOther: 0,
        minStock: 2,
      })
      .expect(201);
    productAId = prod.body.id;

    const listB = await request(app.getHttpServer())
      .get('/api/v1/customers')
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(200);
    expect(listB.body).toEqual([]);

    await request(app.getHttpServer())
      .get(`/api/v1/customers/${customerAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/api/v1/products/${productAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);
  });

  it('enforces server-authoritative order pricing, stock checks, edit, and cancel restoration', async () => {
    // Insufficient stock -> 400
    await request(app.getHttpServer())
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        customerId: customerAId,
        customerName: 'مشتری آرتا',
        items: [
          {
            productId: productAId,
            productName: 'لپ‌تاپ پرو',
            quantity: 99,
            unitPrice: 1,
          },
        ],
      })
      .expect(400);

    // Tampered unitPrice=1 is ignored; server uses 40,000,000 * 2 = 80,000,000 + 10% tax = 88,000,000
    const orderRes = await request(app.getHttpServer())
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        customerId: customerAId,
        customerName: 'مشتری آرتا',
        items: [
          {
            productId: productAId,
            productName: 'جعلی',
            quantity: 2,
            unitPrice: 1,
          },
        ],
        taxPercent: 10,
      })
      .expect(201);
    orderAId = orderRes.body.id;
    expect(orderRes.body.totalAmount).toBe(88000000);

    // Cross-tenant order access -> 404
    await request(app.getHttpServer())
      .get(`/api/v1/orders/${orderAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);

    // Edit order quantity to 3 -> stock becomes 10 - 3 = 7, total = 120M + 10% = 132M
    const editRes = await request(app.getHttpServer())
      .patch(`/api/v1/orders/${orderAId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        items: [
          {
            productId: productAId,
            productName: 'لپ‌تاپ پرو',
            quantity: 3,
            unitPrice: 1,
          },
        ],
      })
      .expect(200);
    expect(editRes.body.totalAmount).toBe(132000000);

    // Cancel restores stock back to 10
    await request(app.getHttpServer())
      .patch(`/api/v1/orders/${orderAId}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'cancelled' })
      .expect(200);

    const prodAfterCancel = await request(app.getHttpServer())
      .get(`/api/v1/products/${productAId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(prodAfterCancel.body.stockCentral).toBe(10);
  });

  it('handles quotation AI draft, single conversion, and invoice duplicate/payment rules', async () => {
    const draft = await request(app.getHttpServer())
      .post('/api/v1/quotations/ai-draft')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ prompt: 'پیش‌فاکتور 2 عدد لپ‌تاپ پرو برای مشتری آرتا با 10 درصد تخفیف' })
      .expect(201);
    expect(draft.body.customerId).toBe(customerAId);
    expect(draft.body.productId).toBe(productAId);
    expect(draft.body.quantity).toBe(2);
    expect(draft.body.discountPercent).toBe(10);

    const qt = await request(app.getHttpServer())
      .post('/api/v1/quotations')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        customerId: customerAId,
        customerName: 'مشتری آرتا',
        items: [
          {
            productId: productAId,
            productName: 'لپ‌تاپ پرو',
            quantity: 1,
            unitPrice: 40000000,
          },
        ],
        taxPercent: 10,
      })
      .expect(201);
    quotationAId = qt.body.id;

    const convertedOrder = await request(app.getHttpServer())
      .post(`/api/v1/quotations/${quotationAId}/convert`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(201);

    // Second conversion -> 400
    await request(app.getHttpServer())
      .post(`/api/v1/quotations/${quotationAId}/convert`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(400);

    const inv = await request(app.getHttpServer())
      .post(`/api/v1/invoices/from-order/${convertedOrder.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(201);
    invoiceAId = inv.body.id;

    // Duplicate invoice -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/invoices/from-order/${convertedOrder.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(409);

    // Overpayment -> 400
    await request(app.getHttpServer())
      .post(`/api/v1/invoices/${invoiceAId}/payments`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amount: 999999999, method: 'کارت' })
      .expect(400);

    // Partial payment
    const paidPartial = await request(app.getHttpServer())
      .post(`/api/v1/invoices/${invoiceAId}/payments`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amount: 10000000, method: 'کارت' })
      .expect(201);
    expect(paidPartial.body.paymentStatus).toBe('partially_paid');
  });

  it('enforces wallet self-charge 403, starter accounting block, and refresh-token reuse revocation', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/subscriptions/wallet/charge')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amountToman: 500000 })
      .expect(403);

    // Starter plan blocks accounting
    await request(app.getHttpServer())
      .get('/api/v1/accounting/overview')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(403);

    // Admin can access accounting
    await request(app.getHttpServer())
      .get('/api/v1/accounting/overview')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Refresh token rotation & reuse detection
    const refreshed = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshA })
      .expect(201);
    const newRefresh = refreshed.body.refreshToken;

    // Reusing old revoked refreshA -> 401 and revokes newRefresh too
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshA })
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: newRefresh })
      .expect(401);
  });
});
