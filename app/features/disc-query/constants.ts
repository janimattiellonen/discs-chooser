import type { DiscType } from '../../db/types';

import type { PlasticTier, Stability, UseCase } from './types';

// Manufacturer → which plastic-line names belong to which tier.
// Curated by hand. Extend as new manufacturers are added to the catalogue.
// Lines not listed here are treated as untiered (won't match any tier filter).
export const PLASTIC_TIERS: Record<string, Partial<Record<PlasticTier, string[]>>> = {
  Innova: {
    premium: ['Star', 'Champion', 'GStar', 'Halo Star', 'Blizzard Champion', 'Luster Champion'],
    baseline: ['DX', 'Pro', 'R-Pro', 'KC Pro', 'XT'],
    special: ['Champion Color Glow', 'Metal Flake Champion', 'Nexus'],
  },
  Discmania: {
    premium: ['S-line', 'C-line', 'Metal Flake C-line'],
    baseline: ['D-line', 'P-line'],
    special: ['Glow C-line', 'Lumen', 'Active Premium'],
  },
  'Latitude 64°': {
    premium: ['Opto', 'Gold', 'Opto-X'],
    baseline: ['Zero Hard', 'Zero Medium', 'Retro'],
    special: ['Opto Glimmer', 'Opto Moonshine'],
  },
  'Dynamic Discs': {
    premium: ['Lucid', 'Fuzion', 'Lucid-X'],
    baseline: ['Prime', 'Classic'],
    special: ['Lucid Glimmer', 'MoonShine'],
  },
  MVP: {
    premium: ['Neutron', 'Proton', 'Plasma', 'Eclipse'],
    baseline: ['Electron', 'Cosmic Electron'],
    special: ['Eclipse 2.0 Glow'],
  },
  Axiom: {
    premium: ['Neutron', 'Proton', 'Plasma', 'Eclipse'],
    baseline: ['Electron', 'Cosmic Electron'],
    special: ['Eclipse 2.0 Glow'],
  },
  Kastaplast: {
    premium: ['K1', 'K3'],
    baseline: ['K2'],
    special: ['K1 Glow'],
  },
  Prodigy: {
    premium: ['400', '500', '750'],
    baseline: ['200', '300'],
    special: ['400 Glow', '500 Glimmer'],
  },
  'Westside Discs': {
    premium: ['VIP', 'Tournament'],
    baseline: ['Origio', 'BT Hard', 'BT Medium'],
    special: ['VIP Glimmer', 'Moonshine'],
  },
  'Clash Discs': {
    premium: ['Steady'],
    baseline: ['Sunny'],
    special: ['Steady Glow'],
  },
};

// Stability term → flight-number range. Numbers are inclusive bounds.
export const STABILITY_RANGES: Record<
  Stability,
  {
    turnMin: number | null;
    turnMax: number | null;
    fadeMin: number | null;
    fadeMax: number | null;
  }
> = {
  overstable: { turnMin: 0, turnMax: null, fadeMin: 2, fadeMax: null },
  stable: { turnMin: -1, turnMax: 0, fadeMin: 1, fadeMax: 2.5 },
  understable: { turnMin: null, turnMax: -1, fadeMin: null, fadeMax: 2 },
};

// Use case → extra filters applied on top of the user's stated criteria.
export const USE_CASE_FILTERS: Partial<
  Record<
    UseCase,
    {
      turnMin?: number;
      turnMax?: number;
      fadeMin?: number;
      fadeMax?: number;
      type?: DiscType[];
    }
  >
> = {
  beginner: { turnMax: 0, fadeMax: 2.5 },
  headwind: { turnMin: 0, fadeMin: 2 },
  tailwind: { turnMax: -1 },
  putting: { type: ['putter'] },
  approach: { type: ['putter', 'midrange'] },
};
