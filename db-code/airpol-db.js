/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const fetch = require('node-fetch');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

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
            postcode.startsWith('E') &&
            (!postcode.startsWith('EN') &&
                !postcode.startsWith('WD'))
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

    return { latitude: latitude, longitude: longitude };
}

async function readmeasureCSVFile(filename) {
    return new Promise((resolve, reject) => {
        fs.readFile(filename, 'utf8', async (err, file) => {
            const rows = file.split('\n');

            const data = [];

            // Loop through all rows and extract the data
            for (let i = 1; i < rows.length; i++) {
                // const latitude = rows[i].split(',')[0];
                // const longitude = rows[i].split(',')[1];
                const easting = rows[i].split(',')[0];
                const northing = rows[i].split(',')[1];
                const concentration = rows[i].split(',')[2];

                const { latitude, longitude } = await convertEastngNorthingToLatLong(easting, northing);
                const postcode = await convertLatLonToPostcode(latitude, longitude);

                const rowData = {
                    'postcode': postcode,
                    'latitude': latitude,
                    'longitude': longitude,
                    'concentration': concentration
                };

                if (postcode === null) {
                    // console.log(`ROW ${i} OF ${rows.length - 1} NOT PROCESSED`);
                    continue;
                }

                // console.log(`ROW ${i} OF ${rows.length - 1} PROCESSED: postcode is ${postcode}`);

                data.push({
                    'postcode': postcode,
                    'latitude': latitude,
                    'longitude': longitude,
                    'concentration': concentration
                });
            }

            // Return to "callback" function
            resolve(handlemeasureCSVData(data));
        });
    });
}

function handlemeasureCSVData(data) {
    const measures = [];
    let i = 0;
    for (const row of data) {
        i += 1;
        const { concentration, latitude, longitude, postcode } = row;

        const measure = {
            postcode: postcode,
            latitude: latitude,
            longitude: longitude,
            concentration: concentration,
        };
        measures.push(measure);
    }
    return measures;
}

async function insertValues(filename) {
    // Insert values into measure table by calling data-cleaning.js readmeasureCSVFile function with the parameters of the `data/2019_POLICE_DATA/2019-01/2019-01-city-of-london-street.csv` and the callback function
    const db = new sqlite3.Database('./airpol.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) { return console.error(err.message); }
        // console.log('Connected to the airpol database in order to insert.');
    });


    const measureList = await readmeasureCSVFile(filename);
    for (const measure of measureList) {
        const { postcode, latitude, longitude, concentration } = measure;
        db.run('INSERT INTO airpol (postcode, latitude, longitude, concentration) \
                VALUES (?, ?, ?, ?)',
            [postcode, latitude, longitude, concentration], (err) => {
                if (err) { return console.error(err.message); }
            });
    }

    db.close((err) => { if (err) { return console.error(err.message); } });
}

function cleanCSV() {
    const inputCsvPath = 'output.csv';
    const outputCsvPath = 'output2.csv';

    // const inputParameter = 549742; // Currently southernmost point in LDN

    const header = [
        { id: 'easting', title: 'easting' },
        { id: 'northing', title: 'northing' },
        { id: 'concentration', title: 'concentration' },
    ];

    const csvWriter = createCsvWriter({
        path: outputCsvPath,
        header: header,
    });
    let count = 1;
    fs.createReadStream(inputCsvPath)
        .pipe(csv())
        .on('data', (row) => {
            count++;
            console.log(`Processing row ${count} of 1489474 rows `)
            // const value = parseFloat(row.easting);

            if (count % 2 === 0) {
                csvWriter.writeRecords([row]);
            }
        })
        .on('end', () => {
            console.log('CSV file successfully filtered and written to output.csv');
        }
        );
}

function createDB() {
    const db = new sqlite3.Database('./airpol.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) { return console.error(err.message); }
        console.log('Connected to the airpol database in order to create db.');
    });

    db.run('CREATE TABLE IF NOT EXISTS airpol (\
            id INTEGER PRIMARY KEY AUTOINCREMENT, \
            postcode TEXT, \
            latitude REAL, \
            longitude REAL, \
            concentration REAL)',
        (err, x) => {
            if (err) { return console.error(err.message); }
            console.log('Initiated airpol table');
        });

    db.close((err) => { if (err) { return console.error(err.message); } });
}
createDB();

function deleteDB() {
    const db = new sqlite3.Database('./airpol.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) { return console.error(err.message); }
        console.log('Connected to the airpol database in order to delete db.');
    });
    db.run('DROP TABLE IF EXISTS airpol', (err) => { // change bus_stops to airpol
        if (err) { return console.error(err.message); }
        console.log('Dropped airpol table');
    });
    db.close((err) => { if (err) { return console.error(err.message); } });
}

function resetDB() {
    deleteDB();
    // wait for 1 second to allow the delete to complete
    createDB();
    insertValues(`test_csv_split/airpol_1.csv`);
    console.log(`Inserted airpol_1.csv into database`);
}

async function processFile(file) {
    // console.log(`Processing file ${file}`); // log a message indicating which file is being processed

    await insertValues(file); // wait for the file to be processed before moving to the next one

    // console.log(`Finished processing file ${file}`); // log a message indicating that the file has been processed
}

//const csvFile = process.argv[2];
//processFile(csvFile);