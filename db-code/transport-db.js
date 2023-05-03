/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const fetch = require('node-fetch');

async function convertLatLonToPostcode(latitude, longitude) {
  const url = `https://api.postcodes.io/postcodes?lon=${longitude}&lat=${latitude}`;
  const response = await fetch(url);
  const data = await response.json();

  if (data.result === null) {
    return null
  }
  
  if (data.status === 200 && data.result.length > 0) {
    const postcode = data.result[0].postcode;
    if (
      postcode.startsWith('EC') ||
      postcode.startsWith('WC') ||
      postcode.startsWith('SE') ||
      postcode.startsWith('SW') ||
      postcode.startsWith('W') ||
      postcode.startsWith('N') ||
      postcode.startsWith('E')
    ) {
      return postcode.split(' ')[0];
    }
  }

  return null;
}

async function convertEastngNorthingToLatLong(easting, northing) {
  const response = await fetch(`https://api.getthedata.com/bng2latlong/${easting}/${northing}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      'easting': easting,
      'northing': northing
    }),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  const { latitude, longitude } = data;

  return {latitude: latitude, longitude: longitude};
}

async function readstationCSVFile(filename) {
  return new Promise((resolve, reject) => {
    fs.readFile(filename, 'utf8', async (err, file) => {
        const rows = file.split('\n');

        const data = [];

        // Loop through all rows and extract the data
        for (let i = 1; i < rows.length; i++) {
          const stationName = rows[i].split(',')[0];
          const zone = rows[i].split(',')[3];
          
          const easting = rows[i].split(',')[4];
          const northing = rows[i].split(',')[5];
          const {latitude, longitude} = await convertEastngNorthingToLatLong(easting, northing);
          const postcode = await convertLatLonToPostcode(latitude, longitude);
         
          let lines = rows[i].split(',')[1];
          const semiColonNum = (lines.match(/;/g) || []).length + 1;
          const lineNo = lines === 'n/a' ? 1 : semiColonNum;
          const network = rows[i].split(',')[2];
          if (lines === 'n/a') {lines = network}


          const rowData = {
            'stationName': stationName,
            'lines': lines,
            'lineNo': lineNo,
            'zone': zone,
            'latitude': latitude,
            'longitude': longitude,
            'postcode': postcode
          };
          
          if (postcode === null) {
            console.log(`\nROW ${i} OF ${rows.length} NOT PROCESSED:`);
            console.log(
              `stationName: ${stationName}, postcode: ${postcode}`
            );
            continue;
          }

          console.log(`\nROW ${i} OF ${rows.length} PROCESSED:`);
          console.log(`stationName: ${stationName}, postcode: ${postcode}`);

          data.push({
            'stationName': stationName,
            'lines': lines,
            'lineNo': lineNo,
            'zone': zone,
            'latitude': latitude,
            'longitude': longitude,
            'postcode': postcode
          });
        }

        // Return to "callback" function
        resolve(handlestationCSVData(data));
      });
    });
}

function handlestationCSVData(data) {
  const stations = [];
  let i = 0;
  for (const row of data) {
    i += 1;
    const {stationName, lines, lineNo, zone, latitude, longitude, postcode} = row;

    const station = {
      stationName: stationName,
      lines: lines,
      lineNo: lineNo,
      zone: zone,
      latitude: latitude,
      longitude: longitude,
      postcode: postcode,
    };
    stations.push(station);
  }
  return stations;
}

async function insertValues(filename) {
    // Insert values into station table by calling data-cleaning.js readstationCSVFile function with the parameters of the `data/2019_POLICE_DATA/2019-01/2019-01-city-of-london-street.csv` and the callback function
    const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the transport database in order to insert.');
    });


    console.log("Adding", filename, "to the database")
    const stationsList = await readstationCSVFile(filename);
    console.log(filename, "successfully added to the database")
    for (const station of stationsList) {
        const {stationName, lines, lineNo, zone, latitude, longitude, postcode} = station;
        db.run('INSERT INTO stations2 (stationName, lines, lineNo, zone, latitude, longitude, postcode) \
                VALUES (?, ?, ?, ?, ?, ?, ?)',
                [stationName, lines, lineNo, zone, latitude, longitude, postcode], (err) => {
          if (err) {return console.error(err.message);}
        });
    }

    db.close((err) => { if (err) {return console.error(err.message);}});
}

function renameTable() {
  const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
      if (err) {return console.error(err.message);}
      console.log('Connected to the transport database in order to rename table.');
  });
  db.run('ALTER TABLE stations2 RENAME TO stations', (err) => { // change bus_stops to stations
      if (err) {return console.error(err.message);}
      console.log('Renamed stations2 table to stations');
  });
  db.close((err) => { if (err) {return console.error(err.message);}});
}

function createDB() {
  const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
      if (err) {return console.error(err.message);}
      console.log('Connected to the transport database in order to create db.');
  });

  db.run('CREATE TABLE stations2 (\
          id INTEGER PRIMARY KEY AUTOINCREMENT, \
          stationName TEXT, \
          lines TEXT, \
          lineNo INTEGER, \
          zone  TEXT, \
          latitude TEXT, \
          longitude TEXT, \
          postcode TEXT)', 
          (err, x) => {
      if (err) {return console.error(err.message);}
      console.log('Initiated stations2 table');
  });

  db.close((err) => { if (err) {return console.error(err.message);}});
}

function deleteDB() {
  const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
      if (err) {return console.error(err.message);}
      console.log('Connected to the transport database in order to delete db.');
  });
  db.run('DROP TABLE IF EXISTS stations', (err) => { // change bus_stops to stations
      if (err) {return console.error(err.message);}
      console.log('Dropped stations table');
  });
  db.close((err) => { if (err) {return console.error(err.message);}});
}

function resetDB() {
  deleteDB();
  setTimeout(function(){}, 1000);
  createDB();
  setTimeout(function(){}, 1000);
  insertValues('stations2018.csv');
}


// write a function that has SQL to remove all rows not starting with EC, WC, SE, SW, W, N, E 
function removeRows() {
    const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the transport database in order to remove rows.');
    });
    db.run('DELETE FROM stations2 WHERE postcode LIKE "EN%" OR postcode LIKE "WD%"', (err) => {
      if (err) {return console.error(err.message);}
        console.log('Removed rows');
    });
    db.close((err) => { if (err) {return console.error(err.message);}});
}
// removeRows();

//write a function to output a dictionary of how many times each postcode appears in ascending order of number of times
function outputDictCount() {
    const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the transport database in order to output dictionary.');
    });
    db.all('SELECT postcode, COUNT(postcode) AS count FROM stations GROUP BY postcode ORDER BY count', (err, rows) => {
        if (err) {return console.error(err.message);}
        rows.forEach((row) => {
            console.log(row.postcode, row.count);
        });
    });
    db.close((err) => { if (err) {return console.error(err.message);}});
}
// console.log("Dictionary of how many times each postcode appears in ascending order of number of times:");
// outputDictCount();

// write a function to output all postcodes in alphabetical order, only once per postcode
function outputPostcodes() {
    const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the transport database in order to output postcodes.');
    });
    db.all('SELECT DISTINCT postcode FROM bus_stops ORDER BY postcode', (err, rows) => {
        if (err) {return console.error(err.message);}
        rows.forEach((row) => {
            console.log(row.postcode);
        });
    });
    db.close((err) => { if (err) {return console.error(err.message);}});
}
// console.log("Postcodes in alphabetical order, only once per postcode:");
// outputPostcodes();

//write an sql statement to get the a dictionary of how many times each postcode appears in ascending order of number of times in the bus_stops table 
function getDictCount() {
    const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the transport database in order to get dictionary.');
    });
    db.all('SELECT postcode, COUNT(postcode) AS count FROM bus_stops GROUP BY postcode ORDER BY count', (err, rows) => {
        if (err) {return console.error(err.message);}
        rows.forEach((row) => {
            console.log(row.postcode, row.count);
        });
    });
    db.close((err) => { if (err) {return console.error(err.message);}});
}
// console.log("Dictionary of how many times each postcode appears in ascending order of number of times:");
// getDictCount();

//write a function to get all postcodes in alphabetical order, only once per postcode from station2
function getPostcodes() {
    const db = new sqlite3.Database('./transport.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the transport database in order to get postcodes.');
    });
    db.all('SELECT DISTINCT postcode FROM stations2 ORDER BY postcode', (err, rows) => {
        if (err) {return console.error(err.message);}
        rows.forEach((row) => {
            console.log(row.postcode);
        });
    });
    db.close((err) => { if (err) {return console.error(err.message);}});
}
// console.log("Postcodes in alphabetical order, only once per postcode:");
// getPostcodes();
