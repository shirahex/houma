import { InjectionToken } from '@angular/core';
import { OpenMap } from './map-types';
import { openLeafletMap } from './leaflet-map';

/**
 * The map library of the app. The pages only know the types in map-types.ts.
 * To use Google Maps, write another OpenMap function and return it here.
 */
export const OPEN_MAP = new InjectionToken<OpenMap>('OpenMap', {
  factory: () => openLeafletMap,
});
