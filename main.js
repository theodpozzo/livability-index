/* eslint-disable no-console */
/* eslint-disable no-undef */
/* eslint-disable import/no-duplicates */

/* --- IMPORTS --- */

import Fill from 'ol/style/Fill';
import GeoJSON from 'ol/format/GeoJSON';
import Link from 'ol/interaction/Link';
import Map from 'ol/Map';
import OSM from 'ol/source/OSM';
import Stroke from 'ol/style/Stroke';
import Style from 'ol/style/Style';
import Tile from 'ol/layer/Tile';
import TileJSON from 'ol/source/TileJSON';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import View from 'ol/View';

/* --- PRE-PROCESSING --- */

/* coords for traf square roundabout */
const centralLDN = [-14212.90805, 6713679];
/* coords for map limits [minX, minY, maxX, maxY] */
const sourceExtent = [-69017.40727, 6679368, 42071.07374, 6745206.26861];
/* attributes of view */
const view = new View({
  /* current projection method - EPSG:3857 */
  center: centralLDN,
  zoom: 11,
  maxZoom: 15,
  extent: sourceExtent,
  enableRotation: false /* Not allowing rotations */,
});
/* subtitle at top showing which postcode district is being currently hovered on */
const status = document.getElementById('status');
/* dark-mode checkbox */
const input = document.querySelector('input');
const sidebar = document.getElementById('side-bar');
const timeline = document.getElementById('timeline-bar');
/* style of postcodes when hovered over */
const hoverStyle = new Style({
  fill: new Fill({
    color: 'rgba(255, 255, 255, 0.85)' /* This is the hover colour */,
  }),
  stroke: new Stroke({
    color: 'rgb(202, 202, 202, 0.8)' /* This is the default cyan colour */,
    width: 2,
  }),
});
/* LOADING DATA INTO LAYERS */
const vector = new VectorLayer({
  source: new VectorSource({
    format: new GeoJSON(),
    url: './data/GENERAL_LONDON_DATA/london_postcodes.json' /* Loading the JSON into the code */,
  }),
});

const osm = new TileLayer({
  source: new OSM() /* background map of LDN in OSM */,
});
const key = '4X81w6b5RWy0wMyXM65R';
const source = new TileJSON({
  url: `https://api.maptiler.com/maps/basic-v2-dark/tiles.json?key=${key}`, // source URL
  tileSize: 512,
  crossOrigin: 'anonymous',
  attributionControl: false,
});
const darkldn = new Tile({
  source: source,
});

/* MAP DISPLAYED */
const map = new Map({
  layers: [
    osm /* default is light mode, possibly changed later */,
    vector /* postcode districts */,
  ] /* Different layers displayed on map */,
  target: 'map' /* reference to HTML code */,
  view: view /* only allowing the user to see LDN, not world map */,
});

let opacity = 0.5;
let scores = {};
function livabilityColour(postcode) {
  const livabilityScore = scores[postcode];

  if (livabilityScore < 0.3) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 0, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.4) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 128, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.45) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.5) {
    return new Style({
      fill: new Fill({
        color: `rgba(128, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.55) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.6) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 128, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.7) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.8) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 128, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore < 0.9) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 0, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (livabilityScore <= 1) {
    return new Style({
      fill: new Fill({
        color: `rgba(128, 0, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else {
    return new Style({
      fill: new Fill({
        color: 'rgba(127, 127, 127, 0.8)',
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  }
}
function getLivability() {
  /* Fetching livability data from back-end server in show_data.js */
  fetch('http://localhost:3000/livability/')
    .then((response) => response.json())
    .then((livabilityScoresResp) => {
      /* Use livabilityScores to style your map */
      scores = livabilityScoresResp;
      vector.getSource().forEachFeature((feature) => {
        const postcode = feature.getProperties().Name;
        feature.setStyle(livabilityColour(postcode));
      });
      map.render();
    })
    .catch((error) => console.error(error));
}

function airpolColour(postcode) {
  const airpolScore = scores[postcode];
  if (airpolScore < 0.15) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 0, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (airpolScore < 0.25) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 128, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (airpolScore < 0.35) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (airpolScore < 0.45) {
    return new Style({
      fill: new Fill({
        color: `rgba(128, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (airpolScore < 0.65) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (airpolScore < 0.8) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 128, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (airpolScore <= 1) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else {
    return new Style({
      fill: new Fill({
        color: 'rgba(127, 127, 127, 0.8)',
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  }
}
function getAirpol() {
  /* Fetching livability data from back-end server in show_data.js */
  fetch('http://localhost:3000/airpol/')
    .then((response) => response.json())
    .then((airpolScoresResp) => {
      /* Use livabilityScores to style your map */
      scores = airpolScoresResp;
      vector.getSource().forEachFeature((feature) => {
        const postcode = feature.getProperties().Name;
        feature.setStyle(airpolColour(postcode));
      });
      map.render();
    })
    .catch((error) => console.error(error));
}

function transportColour(postcode) {
  const transportScore = scores[postcode];
  if (transportScore < 0.2) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 0, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (transportScore < 0.27) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 128, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (transportScore < 0.316) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (transportScore < 0.4) {
    return new Style({
      fill: new Fill({
        color: `rgba(128, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (transportScore < 0.55) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (transportScore < 0.6) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 128, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (transportScore < 0.75) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (transportScore <= 1) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 128, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else {
    return new Style({
      fill: new Fill({
        color: 'rgba(127, 127, 127, 0.8)',
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  }
}
function getTransport() {
  /* Fetching livability data from back-end server in show_data.js */
  fetch('http://localhost:3000/transport/')
    .then((response) => response.json())
    .then((transportScoresResp) => {
      /* Use livabilityScores to style your map */
      scores = transportScoresResp;
      vector.getSource().forEachFeature((feature) => {
        const postcode = feature.getProperties().Name;
        feature.setStyle(transportColour(postcode));
      });
      map.render();
    })
    .catch((error) => console.error(error));
}

function crimeColour(postcode) {
  const crimeScore = scores[postcode];
  if (crimeScore < 0.4) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 0, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (crimeScore < 0.65) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 128, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (crimeScore < 0.75) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (crimeScore < 0.8) {
    return new Style({
      fill: new Fill({
        color: `rgba(128, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (crimeScore < 0.85) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (crimeScore < 0.9) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 128, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (crimeScore <= 1) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else {
    return new Style({
      fill: new Fill({
        color: 'rgba(127, 127, 127, 0.8)',
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  }
}
function getCrime() {
  /* Fetching livability data from back-end server in show_data.js */
  fetch('http://localhost:3000/crime/')
    .then((response) => response.json())
    .then((crimeScoresResp) => {
      /* Use livabilityScores to style your map */
      scores = crimeScoresResp;
      vector.getSource().forEachFeature((feature) => {
        const postcode = feature.getProperties().Name;
        feature.setStyle(crimeColour(postcode));
      });
      map.render();
    })
    .catch((error) => console.error(error));
}

function educationColour(postcode) {
  const educationScore = scores[postcode];
  if (educationScore < 0.1) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 0, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (educationScore <= 0.125) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 128, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (educationScore < 0.2) {
    return new Style({
      fill: new Fill({
        color: `rgba(255, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (educationScore <= 0.25) {
    return new Style({
      fill: new Fill({
        color: `rgba(128, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (educationScore < 0.4) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 0, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (educationScore < 0.5) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 128, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (educationScore < 0.6) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 255, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else if (educationScore <= 1) {
    return new Style({
      fill: new Fill({
        color: `rgba(0, 128, 255, ${opacity})`,
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  } else {
    return new Style({
      fill: new Fill({
        color: 'rgba(127, 127, 127, 0.8)',
      }),
      stroke: new Stroke({
        color: 'black',
        width: 1,
      }),
    });
  }
}
function getEducation() {
  /* Fetching livability data from back-end server in show_data.js */
  fetch('http://localhost:3000/education/')
    .then((response) => response.json())
    .then((educationScoresResp) => {
      /* Use livabilityScores to style your map */
      scores = educationScoresResp;
      vector.getSource().forEachFeature((feature) => {
        const postcode = feature.getProperties().Name;
        feature.setStyle(educationColour(postcode));
      });
      map.render();
    })
    .catch((error) => console.error(error));
}

function getCookie(cname) {
  const name = cname + '=';
  const decodedCookie = decodeURIComponent(document.cookie);
  const ca = decodedCookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) == ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length);
    }
  }
  return '';
}
cookieStore.addEventListener('change', (event) => {
  const index = getCookie('index');
  if (index == '0') {
    getLivability();
  } else if (index == '1') {
    getAirpol();
  } else if (index == '2') {
    getTransport();
  } else if (index == '3') {
    getCrime();
  } else if (index == '4') {
    getEducation();
  }
});

/* Colour the map as soon as the postcode districts have loaded */
vector.getSource().on('featuresloadend', () => {
  const index = getCookie('index');
  if (index == '0') {
    getLivability();
  } else if (index == '1') {
    getAirpol();
  } else if (index == '2') {
    getTransport();
  } else if (index == '3') {
    getCrime();
  } else if (index == '4') {
    getEducation();
  }
});

/* --- DYNAMIC CODE --- */

/* Map attributes saved between page refreshes */
map.addInteraction(new Link());

/* initializing selected postcode */
let selected = null;

/* WHEN HOVER */
map.on('pointermove', function (e) {
  /* This certifies only one postcode is highlighted at one time  */
  if (selected !== null) {
    const index = getCookie('index');
    if (index == '0') {
      selected.setStyle(livabilityColour(selected.values_.Name));
      selected = null;
    } else if (index == '1') {
      selected.setStyle(airpolColour(selected.values_.Name));
      selected = null;
    } else if (index == '2') {
      selected.setStyle(transportColour(selected.values_.Name));
      selected = null;
    } else if (index == '3') {
      selected.setStyle(crimeColour(selected.values_.Name));
      selected = null;
    } else if (index == '4') {
      selected.setStyle(educationColour(selected.values_.Name));
      selected = null;
    }
  }

  /* Selecting each pixel in the postcode area */
  map.forEachFeatureAtPixel(e.pixel, function (f) {
    selected = f;
    f.setStyle(hoverStyle); /* Changing colour when hover */
    return true; /* Confirming that a postcode is highlighted */
  });

  /* If something has been hovered on, change status bar */
  if (selected) {
    /* Displaying name when hover */
    status.innerHTML = 'Postcode: ' + selected.values_.Name;
  } else {
    /* Default text in status bar */
    status.innerHTML = 'Select a postcode district';
  }
});

/* WHEN CLICK */
map.on('singleclick', function (e) {
  /* If something has been clicked on, change the page's appearance */
  if (selected) {
    showSidebar(); /* When postcode district is clicked on */
  } else {
    hideSidebar(); /* This is default, return to this when rest of map is clicked on */
  }
});

function showSidebar() {
  document.getElementById('side-title').innerHTML =
    'Postcode: ' + selected.values_.Name;
  if (timeline) {
    timeline.style.width = 'calc(100% - 550px)';
  }
  sidebar.style.right = '0px';
  sidebar.style.opacity = '0.8';

  fetchData(selected.values_.Name);
}

export function hideSidebar() {
  if (timeline) {
    timeline.style.width = 'calc(100% - 250px)';
  }
  sidebar.style.right = '-300px';
  sidebar.style.opacity = '0';
}

/* IF DEFAULT DARK-MODE */
if (
  window.matchMedia &&
  window.matchMedia('(prefers-color-scheme: dark)').matches
) {
  // set dark mode
  input.checked = true;
  map.removeLayer(osm);
  map.getLayers().insertAt(0, darkldn);
  opacity = 0.2;
}

/* WHEN DARK-MODE TOGGLED */
input.addEventListener('change', function (e) {
  if (this.checked) {
    // set dark mode
    map.removeLayer(osm);
    map.getLayers().insertAt(0, darkldn);

    opacity = 0.2;
    const index = getCookie('index');
    if (index == '0') {
      getLivability();
    } else if (index == '1') {
      getAirpol();
    } else if (index == '2') {
      getTransport();
    } else if (index == '3') {
      getCrime();
    } else if (index == '4') {
      getEducation();
    }
  } else {
    // set light mode
    map.removeLayer(darkldn);
    map.getLayers().insertAt(0, osm);

    opacity = 0.5;
    const index = getCookie('index');
    if (index == '0') {
      getLivability();
    } else if (index == '1') {
      getAirpol();
    } else if (index == '2') {
      getTransport();
    } else if (index == '3') {
      getCrime();
    } else if (index == '4') {
      getEducation();
    }
  }
});

const closeSideBar = document.getElementById('close-side-bar');
closeSideBar.addEventListener('click', hideSidebar);

function fetchData(postcode) {
  /* Fetching livability data from back-end server in show_data.js */
  fetch('http://localhost:3000/all/')
    .then((response) => response.json())
    .then((scoresResp) => {
      const scores = scoresResp[postcode];

      if (scores) {
        document.getElementById('livability-score').innerHTML =
          'Livability: ' + scores.livability;
        document.getElementById('education-score').innerHTML =
          'Education: ' + scores.education;
        document.getElementById('airpol-score').innerHTML =
          'Air Pollution: ' + parseFloat((1 - scores.airpol).toFixed(4));
        document.getElementById('transport-score').innerHTML =
          'Transport: ' + scores.transport;
        document.getElementById('crime-score').innerHTML =
          'Crime: ' + parseFloat((1 - scores.crime).toFixed(4));

        // calculate the rank of this postcode in comparison to the rest
        const scoresArray = Object.values(scoresResp);
        const livabilityRank =
          scoresArray
            .map((score) => score.livability)
            .sort((a, b) => b - a)
            .indexOf(scores.livability) + 1;
        const educationRank =
          scoresArray
            .map((score) => score.education)
            .sort((a, b) => b - a)
            .indexOf(scores.education) + 1;
        const airpolRank =
          scoresArray
            .map((score) => score.airpol)
            .sort((a, b) => b - a)
            .indexOf(scores.airpol) + 1;
        const transportRank =
          scoresArray
            .map((score) => score.transport)
            .sort((a, b) => b - a)
            .indexOf(scores.transport) + 1;
        const crimeRank =
          scoresArray
            .map((score) => score.crime)
            .sort((a, b) => b - a)
            .indexOf(scores.crime) + 1;

        // display the rank of this postcode in comparison to the rest
        document.getElementById(
          'livability-rank'
        ).innerHTML = `Ranked ${livabilityRank} out of ${scoresArray.length}`;
        document.getElementById(
          'education-rank'
        ).innerHTML = `Ranked ${educationRank} out of ${scoresArray.length}`;
        document.getElementById(
          'airpol-rank'
        ).innerHTML = `Ranked ${airpolRank} out of ${scoresArray.length}`;
        document.getElementById(
          'transport-rank'
        ).innerHTML = `Ranked ${transportRank} out of ${scoresArray.length}`;
        document.getElementById(
          'crime-rank'
        ).innerHTML = `Ranked ${crimeRank} out of ${scoresArray.length}`;
      } else {
        document.getElementById('livability-score').innerHTML =
          'Livability: N/A';
        document.getElementById('education-score').innerHTML = 'Education: N/A';
        document.getElementById('airpol-score').innerHTML =
          'Air Pollution: N/A';
        document.getElementById('transport-score').innerHTML = 'Transport: N/A';
        document.getElementById('crime-score').innerHTML = 'Crime: N/A';

        document.getElementById('livability-rank').innerHTML = `Ranking N/A`;
        document.getElementById('education-rank').innerHTML = `Ranking N/A`;
        document.getElementById('airpol-rank').innerHTML = `Ranking N/A`;
        document.getElementById('transport-rank').innerHTML = `Ranking N/A`;
        document.getElementById('crime-rank').innerHTML = `Ranking N/A`;
      }
    })
    .catch((error) => console.error(error));
}
