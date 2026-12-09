import { type Config, getNameCode, run } from '@osm-conflation-engine/cli';
import type { LineString, MultiLineString } from 'geojson';
import { outFolder, tasFile } from './const.js';
import type { RoadProperties } from './preprocess.js';

export const NAME_KEYS = [
  'name',
  'alt_name',
  'old_name',
  'official_name',
  'not:name',
];

const config: Config = {
  $schema:
    'https://unpkg.com/@osm-conflation-engine/cli/dist/config.schema.json',
  metadata: {
    project_id: 'AU-TAS-streets',
    name: 'Tasmania Missing Streets',
    description: 'Road Names from the Tasmanian Government',
    region: 'AU-TAS',
    wiki_page:
      'https://listdata.thelist.tas.gov.au/opendata/#ds_LIST_Transport_Segments',
    license_waiver_url: 'https://osm.wiki/Contributors#Tasmania',
    image_url:
      'https://upload.wikimedia.org/wikipedia/commons/7/7a/Disused_Bucketway_Murchison_Highway_Rosebery.JPG',
  },
  source_data: {
    type: 'file',
    file: tasFile,
  },
  osm_data: {
    source: {
      type: 'pbf',
      pbf_url:
        'https://download.openstreetmap.fr/extracts/oceania/australia/tasmania.osm.pbf',
      pbf_filter: [
        'highway+name',
        'highway+alt_name',
        'highway+old_name',
        'highway+not:name',
      ],
    },
    tags_to_keep: ['check_date', ...NAME_KEYS],
  },
  merge: {
    osm_key: null, // because we're not matching based on a ref:* tag
    dataset_column: 'road_id',
  },
  output: {
    folder: outFolder,
  },
};

await run<LineString | MultiLineString, RoadProperties>(
  config,
  {
    getLocalKeyForOsm(osmFeature) {
      if (osmFeature.id.startsWith('n')) return []; // skip nodes

      return NAME_KEYS.flatMap(
        (key) => osmFeature.tags[key]?.split(';') || [],
      ).map(getNameCode);
    },
    getLocalKeyForSource(road) {
      return getNameCode(road.properties.name);
    },
    mergeOneToOne: () => undefined,
    create({ source, osmCandidates }) {
      return {
        selection: osmCandidates[0]?.id,
        diff: {
          tags: { name: source.properties.name },
          geometry: source.geometry,
        },
      };
    },
  },
  {
    use_cache: true,
  },
);
