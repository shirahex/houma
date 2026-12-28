import { TestBed } from '@angular/core/testing';
import { CurrentPlace } from './current-place';

describe('CurrentPlace', () => {
  beforeEach(() => localStorage.clear());

  it('shows the centre of Casablanca until a place is chosen', () => {
    const currentPlace = TestBed.inject(CurrentPlace);

    expect(currentPlace.place().name).toBe('Centre-ville');
    expect(currentPlace.isChosen()).toBe(false);
  });

  it('remembers the chosen place at the next visit', () => {
    TestBed.inject(CurrentPlace).choose({ name: 'Racine', lat: 33.58961, lng: -7.6407 });
    TestBed.resetTestingModule();

    expect(TestBed.inject(CurrentPlace).place()).toEqual({
      name: 'Racine',
      lat: 33.58961,
      lng: -7.6407,
    });
  });

  it('ignores a damaged value', () => {
    localStorage.setItem('current-place', '{ broken');

    expect(TestBed.inject(CurrentPlace).isChosen()).toBe(false);
  });
});
