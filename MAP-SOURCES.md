# FitSepet map data · 18 November 2026

Bremen searches use a bundled OpenStreetMap snapshot, rather than waiting for a third-party search service at each request. The snapshot covers Bremen and the surrounding area (52.99–53.26° N, 8.45–9.01° E); it is not an official or exhaustive business directory. It contains 431 supermarket / convenience records, excluding convenience records explicitly tagged as fuel stations, retrieved on 2026-11-18 (OSM base timestamp 2026-11-18T01:19:45Z). Records outside the chosen radius are excluded. Unnamed records are not shown. Duplicate name/location records within 35 metres are merged.

Source: https://overpass-api.de/api/interpreter — query:

```
[out:json][timeout:45];
nwr["shop"~"^(supermarket|convenience)$"](52.99,8.45,53.26,9.01);
out center tags;
```

© OpenStreetMap contributors, Open Database License (ODbL):
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/

Original identifiers, coordinates and selected name tags are preserved in `data/bremen-markets.mjs`. Each result links to its original OSM record. 121 missing street records were enriched using Nominatim lookup of the exact same OSM object ID (four batches, 2026-11-18); the provider-returned road, house number, city and postcode were retained when available, with per-record provenance. Every snapshot record now has a street; house numbers may still be missing. Streets or house numbers are not invented. The data may omit new shops or include closed/changed ones. 431 records describe the snapshot area, not a claim that every shop in the municipality has been verified. Generic ALDI records in the Bremen snapshot region are assigned to Aldi Nord for chain-price filtering.

33 Bremen postcode centres were retrieved through Nominatim's structured Germany/postalcode search on 2026-11-18. Each record includes its exact source URL. The initial list of residential Bremen postcodes came from GeoNames DE postal data (https://download.geonames.org/export/zip/DE.zip); GeoNames coordinates were not used, because some postcodes shared an unsuitable city-level point. Only validated Nominatim matches are bundled. Example: https://nominatim.openstreetmap.org/search?format=jsonv2&country=Germany&postalcode=28215&addressdetails=1&limit=1

A postcode identifies an area, not an exact home address. Distances are straight-line distances from the postcode reference point. GPS uses the supplied position rounded to 4 decimal places. Radius choices: 1, 3, 5 and 10 km. All recorded branches inside the radius are returned, not just one branch per chain. Other German postcodes use the live OSM services; limited fallback coverage is labelled.

Map rendering: Leaflet 1.9.4 (BSD-2-Clause), bundled under `js/vendor/leaflet/` with its LICENSE. Background tiles are fetched directly from https://tile.openstreetmap.org and require internet. The postcode results and address list remain available when tiles fail; opening route links requires internet. Routes open Google Maps and do not imply a measured walking distance.
