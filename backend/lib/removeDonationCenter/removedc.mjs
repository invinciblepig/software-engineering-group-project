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
    await CheckValidDCID(event.DCID)
    const [results] = await pool.promise().query(
      "SELECT * FROM donationCenters WHERE dcID=?", [event.DCID])

    result = 
      {"donationCenter":
        {"username": results[0].username, 
        "address": results[0].address, 
        "gpsLocation": {"long": results[0].longitude, "lat": results[0].latitude}}}

    code = 200
    pool.query("DELETE FROM donationCenters WHERE dcID=?", [event.DCID]) // deletes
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
