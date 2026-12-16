import { test, expect } from '@playwright/test';

// Public practice API: https://restful-booker.herokuapp.com
test.use({ baseURL: 'https://restful-booker.herokuapp.com' });

const booking = {
  firstname: 'Sunil',
  lastname: 'Mahato',
  totalprice: 1200,
  depositpaid: true,
  bookingdates: { checkin: '2026-12-20', checkout: '2026-12-25' },
  additionalneeds: 'Breakfast',
};

test.describe.serial('Booking API lifecycle', () => {
  let token = '';
  let bookingId = 0;

  test('POST /auth returns a token @smoke @api', async ({ request }) => {
    const res = await request.post('/auth', {
      data: { username: 'admin', password: 'password123' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token).toBeTruthy();
    token = body.token;
  });

  test('POST /booking creates a booking @smoke @api', async ({ request }) => {
    const res = await request.post('/booking', { data: booking });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.bookingid).toBeGreaterThan(0);
    expect(body.booking.firstname).toBe(booking.firstname);
    bookingId = body.bookingid;
  });

  test('GET /booking/:id returns the created booking @api', async ({ request }) => {
    const res = await request.get(`/booking/${bookingId}`);
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({
      firstname: booking.firstname,
      lastname: booking.lastname,
      totalprice: booking.totalprice,
    });
  });

  test('PUT /booking/:id updates the booking @api', async ({ request }) => {
    const res = await request.put(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}`, Accept: 'application/json' },
      data: { ...booking, totalprice: 1500 },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).totalprice).toBe(1500);
  });

  test('DELETE /booking/:id removes the booking @api', async ({ request }) => {
    const del = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(del.status()).toBe(201);
    const after = await request.get(`/booking/${bookingId}`);
    expect(after.status()).toBe(404);
  });
});
