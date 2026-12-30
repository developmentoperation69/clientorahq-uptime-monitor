
import { test, expect } from '@playwright/test';

const TEST_DATA = {
  name: 'Test Monitor',
  city: 'Lahore',
  phone: '03001234567',
  whatsapp: '923001234567'
};

const demos = [
  { name: 'Restaurants Demo', url: 'https://clientorahq-demos.vercel.app/restaurants/' },
  { name: 'Fast Food Demo', url: 'https://clientorahq-demos.vercel.app/fast-food/' },
  { name: 'Cafes and Bakeries Demo', url: 'https://clientorahq-demos.vercel.app/cafes-bakeries/' },
  { name: 'Pizza Shop Demo', url: 'https://nfc-night-food-club.vercel.app/', personalised: false, whatsapp: ['923147597047', '923485914340'] },
  { name: 'BBQ Demo', url: 'https://al-arif-foods-demo.vercel.app/', personalised: false, whatsapp: ['923015633357'] },
  { name: 'Salon Demo', url: 'https://clientorahq-demos.vercel.app/hair-beauty-salons/' },
  { name: 'Dentist Demo', url: 'https://clientorahq-demos.vercel.app/dentists-clinics/' },
  { name: 'Clinics Demo', url: 'https://clientorahq-demos.vercel.app/medical-clinics/' },
  { name: 'Pharmacy Demo', url: 'https://clientorahq-demos.vercel.app/pharmacy-optician/' },
  { name: 'Gym Demo', url: 'https://star-anonymus.github.io/chq-niche-sites/ahsan-ali/gyms-fitness/' },
  { name: 'Clothing Demo', url: 'https://clientorahq-demos.vercel.app/clothing-tailors/' },
  { name: 'Electronics Demo', url: 'https://clientorahq-demos.vercel.app/electronics-mobile/' },
  { name: 'Grocery Demo', url: 'https://clientorahq-demos.vercel.app/grocery-supermarket/' },
  { name: 'Jewellery and Gifts Demo', url: 'https://clientorahq-demos.vercel.app/retail-shops/' },
  { name: 'Furniture Demo', url: 'https://clientorahq-demos.vercel.app/furniture-home/' },
  { name: 'Real Estate Demo', url: 'https://clientorahq-demos.vercel.app/real-estate/' },
  { name: 'Car Repair Demo', url: 'https://clientorahq-demos.vercel.app/car-repair/' },
  { name: 'Car Dealers Demo', url: 'https://clientorahq-demos.vercel.app/car-dealers-parts/' },
  { name: 'Schools Demo', url: 'https://clientorahq-demos.vercel.app/schools-academies/' },
  { name: 'Hotels and Travel Demo', url: 'https://clientorahq-demos.vercel.app/hotels-venues-travel/' },
  { name: 'Local Services Demo', url: 'https://clientorahq-demos.vercel.app/local-services/' },
  { name: 'Photography Demo', url: 'https://star-anonymus.github.io/chq-niche-sites/ahsan-ali/photographers/' },
  { name: 'Laundry Demo', url: 'https://star-anonymus.github.io/chq-niche-sites/ahsan-ali/laundry-dry-cleaning/' }
];

for (const demo of demos) {
  test(`${demo.name} browser verification`, async ({ page }, testInfo) => {
    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', message => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });

    page.on('pageerror', error => {
      pageErrors.push(error.message);
    });

    const target = new URL(demo.url);

    if (demo.personalised !== false) {
      target.searchParams.set('name', TEST_DATA.name);
      target.searchParams.set('city', TEST_DATA.city);
      target.searchParams.set('phone', TEST_DATA.phone);
    }

    testInfo.annotations.push({
      type: 'url',
      description: target.toString()
    });

    const response = await page.goto(target.toString(), {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    expect(response, 'Website should return a response').not.toBeNull();
    expect(response.status()).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();

    const title = await page.title();
    expect(title.trim().length).toBeGreaterThan(0);

    const bodyText = await page.locator('body').innerText();

    if (demo.personalised !== false) {
      expect(bodyText).toContain(TEST_DATA.name);
      expect(bodyText).toContain(TEST_DATA.city);
      if (!bodyText.includes(TEST_DATA.phone)) {
        const phoneLinks = await page.locator('a[href^="tel:"]').evaluateAll(
          links => links.map(link => link.getAttribute('href'))
        );
        expect(
          phoneLinks,
          'Phone should be visible or available through a click-to-call link'
        ).toContain(`tel:${TEST_DATA.phone}`);
      }
    }

    const whatsappLinks = await page.locator(
      'a[href*="wa.me"], a[href*="whatsapp"]'
    ).evaluateAll(links => links.map(link => link.href));

    expect(whatsappLinks.length, 'At least one WhatsApp link should exist').toBeGreaterThan(0);

    const whatsappNumbers = whatsappLinks.map(link => {
      const match = link.match(/wa\.me\/(\d+)/i);
      return match ? match[1] : null;
    }).filter(Boolean);

    if (demo.personalised !== false) {
      expect(
        whatsappNumbers,
        'WhatsApp link should use the test phone number'
      ).toContain(TEST_DATA.whatsapp);
    } else {
      for (const number of demo.whatsapp) {
        expect(whatsappNumbers).toContain(number);
      }
    }

    console.log(`RESULT: ${demo.name}`);
    console.log(`HTTP: ${response.status()} | TITLE: ${title}`);
    console.log(`WHATSAPP: ${[...new Set(whatsappNumbers)].join(', ')}`);
    console.log(`CONSOLE ERRORS: ${consoleErrors.length}`);
    console.log(`PAGE ERRORS: ${pageErrors.length}`);

    for (const error of [...consoleErrors, ...pageErrors]) {
      console.log(`BROWSER ERROR: ${error}`);
    }

    expect(consoleErrors, 'Browser console errors detected').toEqual([]);
    expect(pageErrors, 'JavaScript page errors detected').toEqual([]);
  });
}
