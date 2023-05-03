/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const fetch = require('node-fetch');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

function cleanCSV() {
    const inputCsvPath = 'just_london_postcodes_population.csv';
    const outputCsvPath = 'population_by_postcode_prefix.csv';

    const header = [
        { id: 'Postcode', title: 'Postcode' },
        { id: 'Population', title: 'Population' },
    ];

    const csvWriter = createCsvWriter({
        path: outputCsvPath,
        header: header,
    });

    const postcodeMap = {};

    fs.createReadStream(inputCsvPath)
        .pipe(csv())
        .on('data', (row) => {
            const postcode = row.Postcode.split(' ')[0];
            const population = parseInt(row.Population);
            postcodeMap[postcode] = (postcodeMap[postcode] || 0) + population;
        })
        .on('end', () => {
            const rows = Object.entries(postcodeMap).map(([postcode, population]) => ({ Postcode: postcode, Population: population }));
            csvWriter.writeRecords(rows)
                .then(() => {
                    console.log(`Population by postcode prefix written to ${outputCsvPath}`);
                });
        });
}
cleanCSV();