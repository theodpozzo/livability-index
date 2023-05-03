/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const sqlite3 = require('sqlite3').verbose();
const csv = require('csv-parser');
const fs = require('fs');

function deleteEmptys() {
  // Replace "filename.csv" with the name of your CSV file
  fs.createReadStream('2018-2019_england_school_information.csv')
    .pipe(csv())
    .on('data', (row) => {
      // Replace "column_name" with the name of the column you want to check for empty values
      if (row['OFSTEDRATING'] !== '') {
        // Write the row to a new CSV file
        fs.appendFile('new_filename.csv', Object.values(row).join(',') + '\n', (err) => {
          if (err) { throw err; }
        });
      }
    })
    .on('end', () => {
      console.log('CSV file successfully processed.');
    });

}

function justLondon() {
  // Replace "filename.csv" with the name of your CSV file
  fs.createReadStream('2018-2019_england_school_information.csv')
    .pipe(csv())
    .on('data', (row) => {
      // Filter out any rows where the postcode doesn't start with EC, WC, SE, SW, W, N, or E
      if (row['POSTCODE'].startsWith('EC') ||
        row['POSTCODE'].startsWith('WC') ||
        row['POSTCODE'].startsWith('SE') ||
        row['POSTCODE'].startsWith('SW') ||
        row['POSTCODE'].startsWith('W') ||
        row['POSTCODE'].startsWith('N') ||
        row['POSTCODE'].startsWith('E')) {
        // Delete the rows that have a postcode starting with EN or WD
        if (!row['POSTCODE'].startsWith('EH') &&
          !row['POSTCODE'].startsWith('EN') &&
          !row['POSTCODE'].startsWith('EX') &&

          !row['POSTCODE'].startsWith('NE') &&
          !row['POSTCODE'].startsWith('NG') &&
          !row['POSTCODE'].startsWith('NN') &&
          !row['POSTCODE'].startsWith('NP') &&
          !row['POSTCODE'].startsWith('NR') &&

          !row['POSTCODE'].startsWith('WA') &&
          !row['POSTCODE'].startsWith('WD') &&
          !row['POSTCODE'].startsWith('WF') &&
          !row['POSTCODE'].startsWith('WN') &&
          !row['POSTCODE'].startsWith('WR') &&
          !row['POSTCODE'].startsWith('WS') &&
          !row['POSTCODE'].startsWith('WV')) {
          // Write the row to a new CSV file
          fs.appendFile('2018-2019_england_school_information2.csv', Object.values(row).join(',') + '\n', (err) => {
            if (err) { throw err; }
          });
        }
      }
    })
    .on('end', () => {
      console.log('CSV file successfully processed.');
    });

}

function createDB() {
  const db = new sqlite3.Database('./education.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) { return console.error(err.message); }
    console.log('Connected to the schools database in order to create db.');
  });

  db.run('CREATE TABLE IF NOT EXISTS schools (\
          id INTEGER PRIMARY KEY AUTOINCREMENT, \
          schoolName TEXT, \
          postcode TEXT, \
          ratingOFSTED TEXT)',
    (err, x) => {
      if (err) { return console.error(err.message); }
      console.log('Initiated schools table');
    });

  db.close((err) => { if (err) { return console.error(err.message); } });
}

// write a function to add the data to the database
function dataToDB() {
  // Replace "filename.csv" with the name of your CSV file
  fs.createReadStream('school-info.csv')
    .pipe(csv())
    .on('data', (row) => {
      // Replace "./education.db" with the path to your SQLite database file
      const db = new sqlite3.Database('./education.db', sqlite3.OPEN_READWRITE, (err) => {
        if (err) { return console.error(err.message); }
        console.log('Connected to the schools database in order to add data.');
      });
      db.serialize(() => {
        db.run('INSERT INTO schools (schoolName, postcode, ratingOFSTED) VALUES (?, ?, ?)',
          [row['schoolName'], row['postcode'].split(' ')[0], row['ratingOFSTED']],
          (err) => {
            if (err) { return console.error(err.message); }
            console.log('Added data to schools table');
          });
      });
    })
    .on('end', () => {
      console.log('CSV file successfully processed.');
    });

  // Replace "./education.db" with the path to your SQLite database file
  const db = new sqlite3.Database('./education.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) { return console.error(err.message); }
    console.log('Connected to the schools database in order to add data.');
  });

  db.on('error', (err) => {
    console.error(err.message);
  });

  db.on('close', () => {
    console.log('Database connection closed.');
  });

  process.on('SIGINT', () => {
    db.close((err) => {
      if (err) { return console.error(err.message); }
      console.log('Database connection closed due to application termination.');
      process.exit(0);
    });
  });
}

//function to clear table
function clearTable() {
  const db = new sqlite3.Database('./education.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) { return console.error(err.message); }
    console.log('Connected to the schools database in order to clear table.');
  });
  db.run('DELETE FROM schools', (err) => {
    if (err) { return console.error(err.message); }
    console.log('Cleared schools table');
  });
  db.close((err) => { if (err) { return console.error(err.message); } });
}

// delete table
function deleteTable() {
  const db = new sqlite3.Database('./education.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) { return console.error(err.message); }
    console.log('Connected to the schools database in order to delete table.');
  });
  db.run('DROP TABLE schools', (err) => {
    if (err) { return console.error(err.message); }
    console.log('Deleted schools table');
  });
  db.close((err) => { if (err) { return console.error(err.message); } });
}


//function to output number of schools in each rating, outstanding, good, requires improvement, inadequate
function countRating() {
  const db = new sqlite3.Database('./education.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) { return console.error(err.message); }
    console.log('Connected to the schools database in order to count ratings.');
  });
  db.all('SELECT ratingOFSTED, COUNT(*) AS count FROM schools GROUP BY ratingOFSTED', (err, rows) => {
    if (err) { throw err; }
    rows.forEach((row) => {
      console.log(row.ratingOFSTED, row.count);
    });
  });
  db.close((err) => { if (err) { return console.error(err.message); } });
}

//write a fucntion to output all postcodes in database, once per distinct postcode
function countPostcode() {
  const db = new sqlite3.Database('./education.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) { return console.error(err.message); }
    console.log('Connected to the schools database in order to count postcodes.');
  });
  db.all('SELECT DISTINCT postcode FROM schools', (err, rows) => {
    if (err) { throw err; }
    rows.forEach((row) => {
      console.log(row.postcode);
    });
  });
  db.close((err) => { if (err) { return console.error(err.message); } });
}

//function to remove 1st column in csv file
function removeFirstColumn() {
  fs.createReadStream('correct-schools.csv')
    .pipe(csv())
    .on('data', (row) => {
      delete row['id'];
      fs.appendFile('correct-schools2.csv', Object.values(row).join(',') + '\n', (err) => {
        if (err) { throw err; }
      });
    })
    .on('end', () => {
      console.log('CSV file successfully processed.');
    });
}
