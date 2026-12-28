import { Place } from './models';

export interface District extends Place {
  arabicName: string;
  city: 'Casablanca' | 'Rabat';
}

/** Positions and Arabic names come from OpenStreetMap. */
export const DISTRICTS: readonly District[] = [
  {
    city: 'Casablanca',
    name: 'Centre-ville',
    arabicName: 'وسط المدينة',
    lat: 33.59062,
    lng: -7.61391,
  },
  {
    city: 'Casablanca',
    name: 'Ancienne Médina',
    arabicName: 'المدينة القديمة',
    lat: 33.60072,
    lng: -7.62033,
  },
  { city: 'Casablanca', name: 'Gauthier', arabicName: 'غوتيي', lat: 33.58983, lng: -7.63063 },
  { city: 'Casablanca', name: 'Racine', arabicName: 'راسين', lat: 33.58961, lng: -7.6407 },
  { city: 'Casablanca', name: 'Bourgogne', arabicName: 'بورغون', lat: 33.59857, lng: -7.64186 },
  { city: 'Casablanca', name: 'Maârif', arabicName: 'المعاريف', lat: 33.58363, lng: -7.6367 },
  { city: 'Casablanca', name: 'Palmiers', arabicName: 'النخيل', lat: 33.58065, lng: -7.62893 },
  { city: 'Casablanca', name: 'Derb Ghallef', arabicName: 'درب غلف', lat: 33.57361, lng: -7.6296 },
  { city: 'Casablanca', name: 'Habous', arabicName: 'الحبوس', lat: 33.57746, lng: -7.60639 },
  { city: 'Casablanca', name: 'Oasis', arabicName: 'الوازيس', lat: 33.55894, lng: -7.63862 },
  { city: 'Casablanca', name: 'Aïn Diab', arabicName: 'عين الذئاب', lat: 33.58116, lng: -7.68439 },
  {
    city: 'Casablanca',
    name: 'Hay Hassani',
    arabicName: 'الحي الحسني',
    lat: 33.57029,
    lng: -7.67849,
  },
  {
    city: 'Casablanca',
    name: 'Roches Noires',
    arabicName: 'الصخور السوداء',
    lat: 33.59319,
    lng: -7.59578,
  },
  { city: 'Casablanca', name: 'Aïn Sebaâ', arabicName: 'عين السبع', lat: 33.60599, lng: -7.53879 },
  {
    city: 'Casablanca',
    name: 'Sidi Maârouf',
    arabicName: 'سيدي معروف',
    lat: 33.52861,
    lng: -7.64646,
  },
  { city: 'Rabat', name: 'Agdal', arabicName: 'أكدال', lat: 33.99831, lng: -6.85429 },
  { city: 'Rabat', name: 'Hassan', arabicName: 'حسان', lat: 34.01823, lng: -6.83076 },
];

export const CASABLANCA_CENTER = DISTRICTS[0];
