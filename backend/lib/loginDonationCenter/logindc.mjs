import mysql from 'mysql2'

// define OUTSIDE so it closes automatically
const pool = mysql.createPool({
      host: 	process.env.RDS_HOST,
      user: 	process.env.RDS_USER,
      password: process.env.RDS_PASSWORD,
      database: process.env.RDS_DATABASE
  })

export const handler = async (event) => {
  let result
  let code

  let CheckValidUsername = (name) => {
    return new Promise((resolve, reject) => {
      pool.query("SELECT username FROM donationCenters WHERE username=?", [name], (error, rows) => {
        if (error) { return reject(error.sqlMessage) }
        if ((rows) && (rows.length == 1)) {
          return resolve(rows[0].value)
        } else {
          return reject("unable to find username '" + name + "'")
        }
      })
    })
  }

  try {
    await CheckValidUsername(event.DCUsername)
    let username = event.DCUsername
    result = "login '" + username + "' success"
    code = 200
  } catch (error) {
    result = "SQL error:" + error
    code = 400
  }

  const response = {
    statusCode: code,
    body: JSON.stringify(result),
  };
  
  return response
}
