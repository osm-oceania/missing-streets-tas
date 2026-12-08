import { createWriteStream, promises as fs } from 'node:fs';
import { once } from 'node:events';
import { dirname } from 'node:path';
import { finished } from 'node:stream/promises';
import shp from 'shpjs';
import { rawFile } from './const.js';

/** from https://github.com/andrewharvey/tas-listdata2osm/blob/abbd67/download.sh#L23 */
const LOCALITIES = [
  'BREAK_O_DAY',
  'BRIGHTON',
  'BURNIE',
  'CENTRAL_COAST',
  'CENTRAL_HIGHLANDS',
  'CIRCULAR_HEAD',
  'CLARENCE',
  'DERWENT_VALLEY',
  'DEVONPORT',
  'DORSET',
  'FLINDERS',
  'GEORGE_TOWN',
  'GLAMORGAN_SPRING_BAY',
  'GLENORCHY',
  'HOBART',
  'HUON_VALLEY',
  'KENTISH',
  'KING_ISLAND',
  'KINGBOROUGH',
  'LATROBE',
  'LAUNCESTON',
  'MEANDER_VALLEY',
  'NORTHERN_MIDLANDS',
  'SORELL',
  'SOUTHERN_MIDLANDS',
  'TASMAN',
  'WARATAH_WYNYARD',
  'WEST_COAST',
  'WEST_TAMAR',
];

export interface TasRoad {
  TRANSEG_ID: number;
  TRANS_TYPE: 'Road' | 'Track';
  TSEG_FEAT: string;
  STATUS: 'Open';
  TRAFF_DIR: string;
  TRAN_CLASS: string;
  USER_TYPE: string;
  TOUR_CLASS: string;
  SURFACE_TY: string;
  PRI_NAME: string;
  PRI_NOMREG: string;
  SEC_NAME: string;
  SEC_NOMREG: string;
  BRIDGE_TUN: string;
  BRIDGE_T_1: string;
  AUTHORITY: string;
  FOREIGN_ID: string;
  COMP_LEN: number;
  UFI: string;
  FMP: string;
  CREATED_ON: string;
  LIST_GUID: string;
  TC_NOMREG: string;
  QTR_NOMREG: string;
  QTR_NAME: string;
  SHAPE_LEN: number;
}

await fs.mkdir(dirname(rawFile), { recursive: true });
const fileStream = createWriteStream(rawFile);
let total = 0;

for (const locality of LOCALITIES) {
  console.info(locality);
  let subtotal = 0;

  // 1. download .zip into an ArrayBuffer
  const response = await fetch(
    `https://listdata.thelist.tas.gov.au/opendata/data/LIST_TRANSPORT_SEGMENTS_${locality}.zip`,
    {
      headers: {
        'User-Agent': 'https://github.com/osm-nz/osm-conflation-engine',
      },
    },
  );
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${locality}`);
  }
  const buffer = await response.arrayBuffer();

  // 2. extract all shapefiles from the .zip, and convert to .geo.json
  const geojson = await shp(buffer);

  // 3. stream each road into the .geo.jsonl file
  const array = Array.isArray(geojson) ? geojson : [geojson];
  for (const featureCollection of array) {
    if (featureCollection.fileName?.startsWith('list_transport_segments')) {
      for (const feature of featureCollection.features) {
        if (!fileStream.write(`${JSON.stringify(feature)}\n`)) {
          await once(fileStream, 'drain');
        }
        subtotal++;
      }
    }
  }
  console.info('\t', subtotal);
  total += subtotal;
}

fileStream.end();
await finished(fileStream);
console.info(`Downloaded ${total.toLocaleString()} roads.`);
