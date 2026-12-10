import { config } from './config.mjs'
import mysql from 'mysql2'

export const handler = async (event) => {
  let result
  let code

  var pool = mysql.createPool({
    host: config.host,
    user: config.user,
    password: config.password,
    database: config.database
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

  let searchToken = (token) => {
    return new Promise((resolve, reject) => {
        pool.query("SELECT * FROM tokens WHERE token=?", [token], (error, rows) => {
            if (error) {
                return reject(error.sqlMessage)
            }
            if (rows.length == 1) {
              const expiration = new Date(rows[0].expiration)
              const now = new Date()
              if (expiration > now) {
                return resolve(rows[0].dcID)
              }
            }
            return reject("unable to locate token '" + token + "'")
        })
    })
}

  try {
    await CheckValidDCID(event.DCID)
    // This returns the DCID associated with the token
    let tokenResponse = await searchToken(event.token)

    if (tokenResponse != event.DCID) {
      throw new Error("Invalid Token")
    }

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
