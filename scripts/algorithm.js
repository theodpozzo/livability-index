/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const sqlite3 = require('sqlite3').verbose();

function getPostcodes() {
    const db_transport = new sqlite3.Database('../databases/transport.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) { return console.error(err.message); }
        console.log('Connected to the transport database in order to create db.');
    });
    
    // get dictionary of keyvalue pair of postcodes and how many bus stops are in that postcode
    const postcodes_bus = new Promise((resolve, reject) => {
        db_transport.all('SELECT postcode, COUNT(*) as count FROM bus_stops GROUP BY postcode', (err, rows) => {
            if (err) { return reject(err); }
            const postcodes = {};
            for (const row of rows) {
                postcodes[row.postcode] = row.count;
            }
            resolve(postcodes);
        });
    });
    const postcodes_train = new Promise((resolve, reject) => {
        db_transport.all('SELECT postcode, lineNo, COUNT(*) as count FROM stations GROUP BY postcode, lineNo', (err, rows) => {
            if (err) { return reject(err); }
            const postcodes = {};
            for (const row of rows) {
                postcodes[row.postcode] = row.count;
            }
            resolve(postcodes);
        });
    });

    db_transport.close((err) => { if (err) { return console.error(err.message); } });

    return postcodes_train.then((postcodes_train) => {
        return postcodes_bus.then((postcodes_bus) => {
            const postcodes = {};
            for (const postcode in postcodes_train) {
                postcodes[postcode] = postcodes_train[postcode];
            }
            for (const postcode in postcodes_bus) {
                if (postcode in postcodes) {
                    postcodes[postcode] += postcodes_bus[postcode];
                } else {
                    postcodes[postcode] = postcodes_bus[postcode];
                }
            }
            return postcodes;
        });
    });
}

getPostcodes()
    .then((postcodes) => {
        console.log(postcodes);
    })
    .catch((err) => {
        console.error(err);
    }
);