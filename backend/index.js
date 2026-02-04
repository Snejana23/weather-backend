// require('dotenv').config()
// const app = require('./src/app.js');

// const port = process.env.PORT || 3000

// app().listen(port, () => {
//     console.log(`Listening on port ${port}`);
// })

require('dotenv').config()
const app = require('./src/app.js');

const port = process.env.PORT || 3000
const host = '0.0.0.0'  // bind to all network interfaces

app().listen(port, host, () => {
    console.log(`Listening on ${host}:${port}`);
})
