import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import type { Feature, Geometry, LineString, MultiLineString } from 'geojson';
import {
  getNameCode,
  mergeLineSegments,
  writeJsonL,
} from '@osm-conflation-engine/cli';
import type { TasRoad } from './download.js';
import { rawFile, tasFile } from './const.js';

export interface RoadProperties {
  road_id: string;
  name: string;
}

type Road = Feature<LineString | MultiLineString, RoadProperties>;

console.info('Reading roads...');

const roads: Road[] = [];
for await (const line of createInterface({
  input: createReadStream(rawFile),
})) {
  if (!line) continue; // empty line

  const road: Feature<Geometry, TasRoad> = JSON.parse(line);

  if (
    road.geometry.type !== 'LineString' &&
    road.geometry.type !== 'MultiLineString'
  ) {
    continue;
  }

  if (road.properties.TRANS_TYPE !== 'Road') continue;

  const name = road.properties.PRI_NAME;
  if (!name) continue;

  const id = `${road.properties.TRANSEG_ID}`;
  roads.push({
    type: 'Feature',
    id,
    geometry: road.geometry,
    properties: { road_id: id, name },
  });
}

// the source data splits each road at every junction
const merged = mergeLineSegments(roads, (road) =>
  getNameCode(road.properties.name),
);

console.info(
  `Saving ${merged.length} roads (from ${roads.length} segments)...`,
);
await writeJsonL(tasFile, merged);
