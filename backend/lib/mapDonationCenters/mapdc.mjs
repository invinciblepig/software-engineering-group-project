import mysql from 'mysql2'

export const handler = async (event) => {
  let result
  let code

  var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
  })

  let CheckValidDCID = (id) => {
    return new Promise((resolve, reject) => {
      pool.query("SELECT dcID FROM donationCenters WHERE dcID=?", [id], (error, rows) => {
        if (error) { return reject(error.sqlMessage) }
        if ((rows) && (rows.length == 1)) {
          return resolve(rows[0].value)
        } else {
          return reject("unable to find dcID '" + id + "'")
        }
      })
    })
  }

  try {
    const [results] = await pool.promise().query(
      "SELECT * from donationCenters WHERE latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ? ORDER BY dcID", [event.latitude - event.radius, event.latitude + event.radius, event.longitude - event.radius, event.longitude + event.radius])

    result = 
      {"DonationCenters": results}


    code = 200
  } catch (error) {
    result = "SQL error:" + error
    code = 400
  }

  const response = {
    statusCode: code,
    body: result
  };
  
  return response;
};