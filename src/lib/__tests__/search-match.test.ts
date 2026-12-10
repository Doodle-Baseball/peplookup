import { describe, expect, it } from 'vitest';
import { matchesSearch, searchKey } from '@/lib/search-match';

describe('searchKey', () => {
  it('drops case, spaces, punctuation and accents', () => {
    expect(searchKey('Amino Club')).toBe('aminoclub');
    expect(searchKey('BPC-157 + TB-500')).toBe('bpc157tb500');
    expect(searchKey('Café Peptídes')).toBe('cafepeptides');
  });
});

describe('matchesSearch', () => {
  it('finds a supplier typed without its spaces', () => {
    expect(matchesSearch('Amino Club', 'aminoclub')).toBe(true);
    expect(matchesSearch('Amino Club', 'AminoClub')).toBe(true);
    expect(matchesSearch('Amino Club', 'amino-club')).toBe(true);
    expect(matchesSearch('Alpha Pro Peptides', 'alphapro')).toBe(true);
  });

  it('finds a name typed with spaces the name does not have', () => {
    expect(matchesSearch('PSPeptides', 'ps peptides')).toBe(true);
    expect(matchesSearch('AminoVault', 'amino vault')).toBe(true);
  });

  it('finds compounds whatever their punctuation', () => {
    expect(matchesSearch('BPC-157', 'bpc157')).toBe(true);
    expect(matchesSearch('BPC-157', 'bpc 157')).toBe(true);
    expect(matchesSearch('GHK-Cu', 'ghkcu')).toBe(true);
    expect(matchesSearch('NAD+', 'nad')).toBe(true);
    expect(matchesSearch('Ipamorelin/CJC-1295 (No DAC)', 'cjc1295')).toBe(true);
  });

  it('still matches everything a plain contains matched', () => {
    expect(matchesSearch('Amino Club', 'club')).toBe(true);
    expect(matchesSearch('Amino Club', ' AMINO ')).toBe(true);
  });

  it('does not match unrelated text', () => {
    expect(matchesSearch('Amino Club', 'aminovault')).toBe(false);
    expect(matchesSearch('BPC-157', 'tb500')).toBe(false);
  });

  it('matches everything on an empty query', () => {
    expect(matchesSearch('Amino Club', '')).toBe(true);
    expect(matchesSearch('Amino Club', '   ')).toBe(true);
  });

  it('matches a symbols-only query as typed', () => {
    expect(matchesSearch('NAD+', '+')).toBe(true);
    expect(matchesSearch('Amino Club', '+')).toBe(false);
  });
});
