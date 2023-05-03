/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const sqlite3 = require('sqlite3').verbose();
const fs = require("fs");
const { post } = require("jquery");

function createDB() {
    const db = new sqlite3.Database('./crimes.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the crime database in order to create db.');
    });

    db.run('CREATE TABLE IF NOT EXISTS crimes (\
            id INTEGER PRIMARY KEY AUTOINCREMENT, \
            postcode TEXT, \
            crimetype TEXT, \
            month INTEGER, \
            latitude REAL, \
            longitude REAL)', 
            (err, x) => {
        if (err) {return console.error(err.message);}
        console.log('Initiated crimes table');
    });

    db.close((err) => { if (err) {return console.error(err.message);}});
}

function deleteDB() {
    const db = new sqlite3.Database('./crimes.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the crime database in order to delete db.');
    });
    db.run('DROP TABLE IF EXISTS crimes', (err) => {
        if (err) {return console.error(err.message);}
        console.log('Dropped crimes table');
    });
    db.close((err) => { if (err) {return console.error(err.message);}});
}

async function insertValues(filename, month) {
    // Insert values into crime table by calling data-cleaning.js readCrimeCSVFile function with the parameters of the `data/2019_POLICE_DATA/2019-01/2019-01-city-of-london-street.csv` and the callback function
    const db = new sqlite3.Database('./crimes.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) {return console.error(err.message);}
        console.log('Connected to the crime database in order to insert.');
    });


    const crimesList = await crimeToDB(filename);
    console.log(filename, "successfully added to the database")
    for (const crime of crimesList) {
        const {postcode, crimetype, latitude, longitude} = crime;
        db.run('INSERT INTO crimes (postcode, latitude, longitude, crimetype, month) VALUES (?, ?, ?, ?, ?)', 
            [postcode, latitude, longitude, crimetype, month], 
            (err) => {if (err) {return console.error(err.message);}
        });
    }

    db.close((err) => { if (err) {return console.error(err.message);}});
}

async function convertLatLonToPostcode(latitude, longitude, crimetype) {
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

function readCrimeCSVFile(filename) {
  return new Promise((resolve, reject) => {
    fs.readFile(filename, 'utf8', async (err, file) => {
        const rows = file.split('\n');
        const headers = rows[0].split(',');

        headers.forEach(header => {
          header = header.toLowerCase();
        });

        const data = [];

        // Loop through all rows and extract the data
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i].split(',');
          const rowData = {'latitude': row[1], 'longitude': row[0], 'crimetype': row[2]};

          data.push({
            latitude: rowData['latitude'],
            longitude: rowData['longitude'],
            crimetype: rowData['crimetype'],
          });
        }

        // Return to callback function
        const idk = await handleCrimeCSVData(data);
        resolve(idk);
      });
    });
}

async function handleCrimeCSVData(data) {
  const crimes = [];
  let i = 0;
  for (const row of data) {
    i += 1;
    const {latitude, longitude, crimetype} = row;
    const postcode = await convertLatLonToPostcode(latitude, longitude, crimetype);
    console.log(`Row ${i} of ${data.length} processed, postcode: ${postcode}`)
    if (postcode === null) {
      continue;
    };

    const crime = {
      latitude: latitude,
      longitude: longitude,
      crimetype: crimetype,
      postcode: postcode,
    };
    crimes.push(crime);
  }

  return crimes;
}

function crimeToDB(filename) {
  return readCrimeCSVFile(filename);
}

// for (let i = 12; i < 13; i++) { 
//     const month = i < 10 ? `0${i}` : i;
//     const filename = `./2019-${month}-metropolitan-street.csv`;
//     insertValues(filename, month);
// }
