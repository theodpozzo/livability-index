# How Livable Is London?

London's wealthiest 10% hold 273 times more than the poorest 10%. This project makes that inequality visible. It combines crime, transport, air pollution, and education data into a single normalised score per postcode district, then renders it on an interactive choropleth map anyone can explore.

The Livability Index (LI) was built as my BSc Computer Science dissertation at the University of Exeter (2022/23). The website was live for a few months after my thesis was submitted, but is no longer hosted. You can run it yourself by following the [installation steps](#installation).

> **Note:** The dissertation links to `livability-index.com`. I no longer own that domain. Someone else registered it in October 2026, so anything that appears there has nothing to do with me or this project.

## Why Build This?

The UK government's [Indices of Deprivation](https://www.gov.uk/government/statistics/english-indices-of-deprivation-2019) weights income and employment at 45% of its total score. That skews results heavily toward wealth metrics. Parts of East London that the IoD flags as "most deprived 10% nationally" rank #10 out of 106 on the Livability Index, because they have strong transport links and low crime relative to their surroundings.

Different questions produce different answers. The LI asks: *how good is the infrastructure, safety, environment, and education here?* Not: *how rich are the people?*

## Features

- **Composite statistical index** inspired by the UN Human Development Index (HDI). Four factors normalised via min-max scaling, weighted by real-world impact, and aggregated into a single 0-1 score per postcode.
- **Interactive choropleth map** built with OpenLayers. Colour-coded postcodes from red (low) through green to purple (high). Click any postcode for a full score breakdown and ranking.
- **Layer switching** to view each factor individually (crime, transport, air pollution, education) on the same map.
- **Full-stack deployment** with a Node.js REST API serving a SQLite database, originally hosted on a DigitalOcean VPS.
- **Dark/light mode** that respects browser defaults, with smooth toggle animation.

## Pipeline Architecture

```
Police UK (crime)  ─┐
TfL FOI (tubes)    ─┤
TfL data (buses)   ─┤──▶ Data Collection ──▶ Geocoding (postcodes.io API)
LAEI 2019 (PM2.5)  ─┤                         │
Ofsted (schools)   ─┘                         ▼
                                     Data Cleaning & Filtering
                                     (5.8M air pollution rows → 740K)
                                              │
                                              ▼
                                     Min-Max Normalisation
                                     (Current - Min) / (Max - Min)
                                              │
                                              ▼
                                     Weighted Aggregation
                                     0.35×transport + 0.25×(1-crime)
                                     + 0.25×education + 0.15×(1-airpol)
                                              │
                                              ▼
                                     livability.db (SQLite)
                                       │              │
                                       ▼              ▼
                                  Node.js API    OpenLayers UI
                                  (REST/HTTP)    (choropleth map)
                                              │
                                              ▼
                                    Website (local)
```

## Factor Weightings

| Factor | Weight | Rationale |
|--------|--------|-----------|
| **Transport** | 35% | Good transport enables access to everything else. Studies show it correlates with health, employment, education, and lower crime. |
| **Crime** | 25% | Safety is fundamental to livability. Data sourced from official Police UK records. Inverted in the formula (lower crime = higher score). |
| **Education** | 25% | Long-term investment in an area. Measured by average Ofsted rating across all schools in each postcode. |
| **Air Pollution** | 15% | All of London exceeds WHO recommended PM2.5 limits, so the variation between postcodes is smaller. Weighted lower to avoid overstating marginal differences. |

A [University of St Andrews study](https://www.gov.uk/government/statistics/english-indices-of-deprivation-2019) on the IoD showed that adjusting weights produces only marginal changes in overall scores, which gave confidence in these approximate weightings.

## Key Results

| Rank | Postcode | Transport | Crime | Education | Air Poll. | Livability |
|------|----------|-----------|-------|-----------|-----------|------------|
| 1 | NW10 | 1.000 | 0.382 | 0.087 | 0.415 | **0.614** |
| 2 | E4 | 0.551 | 0.107 | 0.133 | 0.040 | **0.594** |
| 3 | E17 | 0.673 | 0.086 | 0.053 | 0.245 | **0.591** |
| ... | | | | | | |
| 104 | W6 | 0.205 | 0.517 | 0.125 | 0.625 | **0.280** |
| 105 | NW5 | 0.185 | 0.743 | 0.154 | 0.529 | **0.238** |
| 106 | NW4 | 0.252 | 1.000 | 0.182 | 0.357 | **0.230** |

NW10 tops the index despite poor education (0.087) because its perfect transport score (1.0) carries it at the 35% weight. NW4 sits last because it has the highest crime rate in the dataset.

For crime and air pollution, lower values are better (inverted in the formula). For transport and education, higher is better. Scores range from 0.230 to 0.614 because no postcode in London is flawless or completely deficient.

## Tech Stack

| Layer | Tools |
|-------|-------|
| **Frontend** | JavaScript (82.5%), HTML, CSS, OpenLayers, Vite |
| **Backend** | Node.js, SQLite, REST API |
| **Data processing** | postcodes.io API (geocoding), custom JS scripts |
| **Infrastructure** | Originally a DigitalOcean VPS running Ubuntu 20.04 (no longer hosted) |

## Installation

1. **Clone the repository:**

```bash
git clone https://github.com/theodpozzo/livability-index.git
cd livability-index
```

2. **Install dependencies:**

```bash
npm install
```

3. **Start the app:**

```bash
npm start
```

This runs the API server (port 3000) and the map (port 5173) together. Open `http://localhost:5173`, and press Ctrl+C to stop both.

To run them separately, use `node scripts/show_data.js` and `npx vite` in two terminals.

## Repository Structure

```
livability-index/
├── data/              # Raw and cleaned CSVs for each factor
├── databases/         # livability.db (final SQLite database)
├── db-code/           # Scripts for building and populating the database
├── scripts/           # API server (show_data.js), start script, data cleaning and geocoding
├── index.html         # Main entry point
├── style.css          # Light mode styles
├── dark-mode.css      # Dark mode overrides
├── vite.config.mjs    # Vite build configuration
└── package.json
```

## Future Work

- **Crime prediction with GNNs** -- the crime factor in this index led directly to my Master's thesis, [The Predictability of Crime in London](https://github.com/theodpozzo/london-crime-gnn). That project builds on the same postcode-level crime data used here but applies Graph Neural Networks (GCN, GAT, GraphSAGE, GIN) to predict crime dynamics across a custom London Postcode Network built in PyTorch Geometric.
- **Geographic expansion** beyond London postcodes to the rest of the UK or other major cities.
- **Custom data upload** so users can overlay their own datasets on the map (the `+` button framework is already in place).
- **Timeline playback** to show how livability changes over time as annual data updates become available.
- **Mobile responsiveness** for the CSS layout (currently optimised for laptop screens).
- **Additional factors** like healthcare access, green space, or housing affordability.

## Dissertation

The full BSc dissertation is available in this repository. It covers the literature review, methodology, index development, data visualisation design, evaluation against the Indices of Deprivation, and limitations of composite indices as a measurement tool.

## License

This project was developed as part of a BSc Computer Science degree at the University of Exeter. The code is open source and available under the MIT License.

## Acknowledgements

Built with open data from [Police UK](https://data.police.uk/), [Transport for London](https://tfl.gov.uk/), the [London Atmospheric Emissions Inventory](https://data.london.gov.uk/dataset/london-atmospheric-emissions-inventory--laei--2019), [Ofsted](https://www.gov.uk/government/organisations/ofsted), and [ONS](https://www.nomisweb.co.uk/). Map powered by [OpenLayers](https://openlayers.org/) and [OpenStreetMap](https://www.openstreetmap.org/).
