import { test, expect } from '@playwright/test';

const demos = [
  {
    name: 'Restaurants Demo',
    url: 'https://clientorahq-demos.vercel.app/restaurants/'
  },
  {
    name: 'Fast Food Demo',
    url: 'https://clientorahq-demos.vercel.app/fast-food/'
  },
  {
    name: 'Cafes and Bakeries Demo',
    url: 'https://clientorahq-demos.vercel.app/cafes-bakeries/'
  },
  {
    name: 'Pizza Shop Demo',
    url: 'https://nfc-night-food-club.vercel.app/'
  },
  {
    name: 'BBQ Demo',
    url: 'https://al-arif-foods-demo.vercel.app/'
  }
];

for (const demo of demos) {
  test(`${demo.name} loads successfully`, async ({ page }, testInfo) => {
    testInfo.annotations.push({
      type: 'url',
      description: demo.url
    });

    const response = await page.goto(demo.url, {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    expect(response, 'Website should return a response').not.toBeNull();
    expect(response.status()).toBeLessThan(400);

    await expect(page.locator('body')).toBeVisible();

    const title = await page.title();
    expect(title.trim().length).toBeGreaterThan(0);

    console.log(`PASS: ${demo.name} | ${response.status()} | ${title}`);
  });
}
