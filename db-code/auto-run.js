/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const fs = require('fs');
const child_process = require('child_process');

const csvListFile = 'csv_list.txt'; // File containing list of CSV file names
const csvList = fs.readFileSync(csvListFile, 'utf8').split('\n').filter(Boolean); // Read CSV file names from file and remove any empty lines

function delLine(){
    fs.readFile(csvListFile, 'utf8', function (err, data) {
        if (err) {
            return console.log(err);
        }
        let result = data.split("\n");
        result.splice(0, 1);
        result = result.join("\n");
        fs.writeFile(csvListFile, result, 'utf8', function (err) {
            if (err) {return console.log(err);}
        });
    });
}

async function processFiles() {
    const successfulCSVs = []; // array to store successfully processed CSV files
    for (let i = 0; i < csvList.length; i++) {
        const csvFile = csvList[i];
        console.log('Processing CSV file: ' + csvFile);
        const child = child_process.spawn('node', ['./airpol-db.js', csvFile]);

        child.stdout.on('data', function (data) {
            console.log('stdout: ' + data.toString());
        });
        child.stderr.on('data', function (data) {
            console.log('stderr: ' + data.toString());
        });

        await new Promise((resolve, reject) => {
            child.on('exit', (code) => {
                if (code === 0) {
                    console.log('CSV file processed successfully: ' + csvFile);
                    delLine();
                    resolve();
                } else {
                    console.log('CSV file processing failed: ' + csvFile);
                    reject();
                }
            });

            child.on('error', (err) => {
                console.log('child process encountered an error: ' + err.toString());
                reject(err);
            });
        }).catch((err) => {
            console.log('error encountered while processing CSV file: ' + csvFile);
            console.log('retrying CSV file processing: ' + csvFile);
            csvList.unshift(csvFile);
        });
    }
}

processFiles();
