import { describe, expect, it } from 'vitest';
import {
  ContactSaveError,
  HEX_COLOR,
  OTHER_TYPE,
  businessTypeBody,
  changedFields,
  contactSaveOrder,
  placementChanges,
  runContactSave,
} from './manage-rules';

describe('changed fields', () => {
  it('keeps only what changed, trimmed, and sends a cleared field as ""', () => {
    expect(
      changedFields(
        { address: 'Jl. Lama', email: null, notes: 'catatan' },
        { address: ' Jl. Lama ', email: 'a@b.id', notes: '' },
      ),
    ).toEqual({ email: 'a@b.id', notes: '' });
    expect(changedFields({ address: null }, { address: '  ' })).toEqual({});
  });
});

describe('contact save order', () => {
  const base = { detailsChanged: true, flagsChanged: true, billingBefore: false, billingAfter: false };

  it('saves details first, then roles, so a new email exists before is_billing', () => {
    expect(contactSaveOrder({ ...base, billingAfter: true })).toEqual(['details', 'flags']);
    expect(contactSaveOrder(base)).toEqual(['details', 'flags']);
  });

  it('saves roles first when billing is switched off, so the email can then be cleared', () => {
    expect(contactSaveOrder({ ...base, billingBefore: true, billingAfter: false })).toEqual(['flags', 'details']);
  });

  it('calls only the endpoints that changed', () => {
    expect(contactSaveOrder({ ...base, flagsChanged: false })).toEqual(['details']);
    expect(contactSaveOrder({ ...base, detailsChanged: false, billingBefore: true })).toEqual(['flags']);
    expect(contactSaveOrder({ ...base, detailsChanged: false, flagsChanged: false })).toEqual([]);
  });

  it('runs the steps in order and names the failing step and what was saved', async () => {
    const ran: string[] = [];
    await expect(
      runContactSave(['details', 'flags'], async (step) => {
        ran.push(step);
        if (step === 'flags') throw new Error('refused');
      }),
    ).rejects.toMatchObject({ step: 'flags', saved: ['details'] });
    expect(ran).toEqual(['details', 'flags']);

    const error = await runContactSave(['flags', 'details'], async () => {
      throw new Error('first');
    }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ContactSaveError);
    expect((error as ContactSaveError).saved).toEqual([]);
  });
});

describe('brand rules', () => {
  it('sends exactly one business type, never both', () => {
    expect(businessTypeBody('bt-1', 'ignored')).toEqual({ business_type_id: 'bt-1' });
    expect(businessTypeBody(OTHER_TYPE, ' Barbershop ')).toEqual({ custom_business_type: 'Barbershop' });
  });

  it('moves with only the keys that changed', () => {
    const brand = { business_id: 'biz-1', business_type: { id: 'bt-1', code: 'X', name: 'X' }, custom_business_type: null };
    expect(placementChanges(brand, { businessId: 'biz-1', type: 'bt-1', custom: '' })).toEqual({});
    expect(placementChanges(brand, { businessId: 'biz-2', type: 'bt-1', custom: '' })).toEqual({ business_id: 'biz-2' });
    expect(placementChanges(brand, { businessId: 'biz-1', type: 'bt-2', custom: '' })).toEqual({ business_type_id: 'bt-2' });
    expect(placementChanges(brand, { businessId: 'biz-2', type: OTHER_TYPE, custom: 'Barbershop' })).toEqual({
      business_id: 'biz-2',
      custom_business_type: 'Barbershop',
    });
    const custom = { business_id: 'biz-1', business_type: null, custom_business_type: 'Barbershop' };
    expect(placementChanges(custom, { businessId: 'biz-1', type: OTHER_TYPE, custom: 'Barbershop' })).toEqual({});
  });

  it('accepts colours as #RRGGBB only', () => {
    for (const ok of ['#1F2937', '#0e5fa8']) expect(HEX_COLOR.test(ok)).toBe(true);
    for (const bad of ['1F2937', '#1F293', '#1F29377', '#GGGGGG', 'red']) expect(HEX_COLOR.test(bad)).toBe(false);
  });
});
