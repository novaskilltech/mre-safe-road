describe('MRE SafeRoad Happy Path', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should navigate and generate a trip plan', async () => {
    // 1. Fill Trip Form
    await element(by.id('input-origin')).typeText('France');
    await element(by.id('input-date')).typeText('2026-07-01');
    await element(by.id('input-passengers')).typeText('4');
    await element(by.id('input-vehicle')).typeText('SUV');

    // 2. Generate Plan
    await element(by.id('btn-generate')).tap();

    // 3. Check if plan summary appears (Detox handles waiting)
    await expect(element(by.text('Plan de préparation'))).toBeVisible();
  });

  it('should reset form fields', async () => {
    await element(by.id('input-origin')).typeText('Maroc');
    await element(by.id('btn-reset')).tap();
    
    await expect(element(by.id('input-origin'))).toHaveText('');
  });
});
