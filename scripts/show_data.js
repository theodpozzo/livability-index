/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-unused-vars */

const express = require('express');
const sqlite3 = require('sqlite3');

const app = express();
const db = new sqlite3.Database('./databases/livability.db');

// Allow CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// API endpoint to fetch livability scores
app.get('/livability', (req, res) => {
  db.all('SELECT postcode, livability_score FROM livability', (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).send('Error fetching livability scores');
      return;
    }
    
    const livabilityScores = {};
    
    rows.forEach(row => {
      livabilityScores[row.postcode] = row.livability_score;
    });
    
    res.json(livabilityScores);
  });
});

// API endpoint to fetch crime scores
app.get('/crime', (req, res) => {
  db.all('SELECT postcode, crime_score FROM livability', (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).send('Error fetching crime scores');
      return;
    }
    
    const crimeScores = {};
    
    rows.forEach(row => {
      crimeScores[row.postcode] = 1 - row.crime_score;
    });
    
    res.json(crimeScores);
  });
});

// API endpoint to fetch airpol scores
app.get('/airpol', (req, res) => {
  db.all('SELECT postcode, pollution_score FROM livability', (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).send('Error fetching airpol scores');
      return;
    }
    
    const airpolScores = {};
    
    rows.forEach(row => {
      airpolScores[row.postcode] = 1 - row.pollution_score;
    });
    
    res.json(airpolScores);
  });
});

// API endpoint to fetch education scores
app.get('/education', (req, res) => {
  db.all('SELECT postcode, education_score FROM livability', (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).send('Error fetching education scores');
      return;
    }
    
    const educationScores = {};
    
    rows.forEach(row => {
      educationScores[row.postcode] = row.education_score;
    });
    
    res.json(educationScores);
  });
});

// API endpoint to fetch transport scores
app.get('/transport', (req, res) => {
  db.all('SELECT postcode, transport_score FROM livability', (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).send('Error fetching transport scores');
      return;
    }
    
    const transportScores = {};
    
    rows.forEach(row => {
      transportScores[row.postcode] = row.transport_score;
    });
    
    res.json(transportScores);
  });
});

// API endpoint to fetch all scores
app.get('/all', (req, res) => {
  db.all('SELECT * FROM livability', (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).send('Error fetching all scores');
      return;
    }
    
    const allScores = {};
    
    rows.forEach(row => {
      const postcode = row.postcode;
      const livabilityScore = row.livability_score;
      const airpolScore = 1 - row.pollution_score;
      const transportScore = row.transport_score;
      const crimeScore = 1 - row.crime_score;
      const educationScore = row.education_score;
      
      if (!allScores[postcode]) {
        allScores[postcode] = {};
      }
      
      allScores[postcode].livability = livabilityScore;
      allScores[postcode].airpol = airpolScore;
      allScores[postcode].transport = transportScore;
      allScores[postcode].crime = crimeScore;
      allScores[postcode].education = educationScore;
    });
    
    res.json(allScores);
  });
});

app.listen(3000, () => {
  console.log('Server started on port 3000');
});
