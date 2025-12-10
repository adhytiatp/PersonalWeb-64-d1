const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.listen(1080, () => {
  console.log('listening to port 1080');
});
