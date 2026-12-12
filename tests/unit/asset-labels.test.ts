import { describe, expect, it } from 'vitest';

import {
  getAssetLabel,
  getTranslatedAssetName,
  getTranslatedAssetType,
} from '@/constants/asset-labels';
import { getAssetNames } from '@/constants/asset-options';
import { getDictionary } from '@/i18n';

describe('asset labels', () => {
  it('localizes known asset labels without changing their stored values', () => {
    expect(getAssetLabel('PRECIOUS METAL', 'vi')).toBe('Kim loại quý');
    expect(getAssetLabel('Gold', 'vi')).toBe('Vàng');
    expect(getAssetLabel('BTC', 'vi')).toBe('BTC');
  });

  it('returns no predefined names for a custom asset type', () => {
    expect(getAssetNames('My custom type')).toEqual([]);
    expect(getAssetNames('toString')).toEqual([]);
  });

  it('offers stock tickers under the correct stock asset types', () => {
    expect(getAssetNames('COMMON STOCK')).toContain('AAPL');
    expect(getAssetNames('PREFERRED STOCK')).toContain('JPM-PC');
    expect(getAssetNames('PREFERRED STOCK')).toContain('BAC-PL');
    expect(getAssetLabel('COMMON STOCK', 'vi')).toBe('Cổ phiếu phổ thông');
    expect(getAssetLabel('PREFERRED STOCK', 'vi')).toBe('Cổ phiếu ưu đãi');
  });

  it('localizes custom asset dialog labels and actions', () => {
    const vietnamese = getDictionary('vi');

    expect(vietnamese.plans.customAssetType).toBe('Loại tài sản tùy chỉnh');
    expect(vietnamese.plans.customAssetName).toBe('Tên tài sản tùy chỉnh');
    expect(vietnamese.common.save).toBe('Lưu');
    expect(vietnamese.common.cancel).toBe('Hủy');
  });

  it('translates predefined asset types but leaves custom ones untouched', () => {
    expect(getTranslatedAssetType('CRYPTOCURRENCY', 'vi')).toBe('Tiền mã hóa');
    expect(getTranslatedAssetType('cryptocurrency', 'vi')).toBe('Tiền mã hóa');
    expect(getTranslatedAssetType('My custom type', 'vi')).toBe('My custom type');
  });

  it('translates predefined asset names but leaves custom ones untouched', () => {
    expect(getTranslatedAssetName('PRECIOUS METAL', 'Gold', 'vi')).toBe('Vàng');
    expect(getTranslatedAssetName('PRECIOUS METAL', 'Bitcoin', 'vi')).toBe('Bitcoin');
    expect(getTranslatedAssetName('My custom type', 'Gold', 'vi')).toBe('Gold');
  });
});
