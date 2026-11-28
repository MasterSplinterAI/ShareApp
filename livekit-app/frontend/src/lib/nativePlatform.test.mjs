import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  canIosExternalWebPurchase,
  getIosStorefrontCountry,
  isIosNativeApp,
} from './nativePlatform.js';

function withMockWindow(mockWin, fn) {
  const prevWindow = globalThis.window;
  const prevNavigator = globalThis.navigator;
  globalThis.window = mockWin;
  if (mockWin?.navigator) {
    Object.defineProperty(globalThis, 'navigator', {
      value: mockWin.navigator,
      configurable: true,
    });
  }
  try {
    return fn();
  } finally {
    globalThis.window = prevWindow;
    if (prevNavigator !== undefined) {
      Object.defineProperty(globalThis, 'navigator', {
        value: prevNavigator,
        configurable: true,
      });
    }
  }
}

test('web browser always allows Stripe external checkout', () => {
  withMockWindow(
    {
      location: { protocol: 'https:', origin: 'https://lalia.cloud', hostname: 'lalia.cloud' },
      navigator: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)' },
    },
    () => {
      assert.equal(isIosNativeApp(), false);
      assert.equal(canIosExternalWebPurchase(), true);
    }
  );
});

test('iOS native app defaults to Multiplatform 3.1.3(b) (false) when storefront is unknown or non-USA', () => {
  withMockWindow(
    {
      Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' },
      location: { protocol: 'https:', origin: 'https://lalia.cloud', hostname: 'lalia.cloud' },
      navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' },
    },
    () => {
      assert.equal(isIosNativeApp(), true);
      assert.equal(getIosStorefrontCountry(), '');
      assert.equal(canIosExternalWebPurchase(), false);

      globalThis.window.__laliaIosTokens = { storefrontCountry: 'GBR' };
      assert.equal(getIosStorefrontCountry(), 'GBR');
      assert.equal(canIosExternalWebPurchase(), false);
    }
  );
});

test('iOS native app enables Safari external web checkout on USA storefront (Guideline 3.1.1a / 3.1.3)', () => {
  withMockWindow(
    {
      Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' },
      __laliaIosTokens: { storefrontCountry: 'usa' },
      location: { protocol: 'https:', origin: 'https://lalia.cloud', hostname: 'lalia.cloud' },
      navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' },
    },
    () => {
      assert.equal(isIosNativeApp(), true);
      assert.equal(getIosStorefrontCountry(), 'USA');
      assert.equal(canIosExternalWebPurchase(), true);
    }
  );
});
