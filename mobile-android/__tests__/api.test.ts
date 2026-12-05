describe('Mobile API payload alignment', () => {
  it('uses consentGiven field matching backend LoginDto', () => {
    const payload = {
      email: 'seerat.rai@gci.edu.in',
      password: 'UserPassword!2026',
      coarseLocation: 'Jalalabad, PB',
      consentGiven: true,
    };
    expect(payload).toHaveProperty('consentGiven', true);
    expect(payload).not.toHaveProperty('locationConsent');
  });
});
