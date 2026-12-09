[![Test](https://github.com/osm-oceania/missing-streets-tas/actions/workflows/ci.yml/badge.svg)](https://github.com/osm-oceania/missing-streets-tas/actions/workflows/ci.yml)
[![Sync](https://github.com/osm-oceania/missing-streets-tas/actions/workflows/sync.yml/badge.svg)](https://github.com/osm-oceania/missing-streets-tas/actions/workflows/sync.yml)
[![keepalive](https://github.com/osm-oceania/missing-streets-tas/actions/workflows/keepalive.yml/badge.svg)](https://github.com/osm-oceania/missing-streets-tas/actions/workflows/keepalive.yml)

This repo contains the region-specific configuration code for the _Missing Streets (Tasmania)_ project, which runs on a regular schedule using GitHub Actions, to compare OSM data with roads from the Tasmanian Government's TheLIST service.

All the complex logic has been moved to the [osm-conflation-engine](https://github.com/osm-nz/osm-conflation-engine) repository.

To view the results of this sync, go to [**the website**](https://osm-nz.github.io/osm-conflation-engine/#/project/::noref::AU-TAS-streets/).
