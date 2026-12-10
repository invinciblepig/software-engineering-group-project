import mysql from 'mysql2'

// define OUTSIDE so it closes automatically
const pool = mysql.createPool({
      host: 	process.env.RDS_HOST,
      user: 	process.env.RDS_USER,
      password: process.env.RDS_PASSWORD,
      database: process.env.RDS_DATABASE
  })

  let expireMins = 30

  let CheckValidUsername = (name) => {
    return new Promise((resolve, reject) => {
      pool.query("SELECT username FROM donationCenters WHERE username=?", [name], (error, rows) => {
        if (error) { return reject(error.sqlMessage) }
        if ((rows) && (rows.length == 1)) {
          return resolve(rows[0])
        } else {
          return reject("unable to find username '" + name + "'")
        }
      })
    })
  }
  

  let createNewToken = async (dcID) => {
    const token = Math.random().toString(36).substring(2, 10)

      const now = new Date();
      const futureDate = new Date(now.getTime());

      futureDate.setUTCMinutes(futureDate.getUTCMinutes() + expireMins);

      await pool.promise().query(
        `INSERT INTO tokens (dcID, token, expiration)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE
         token = VALUES(token),
         expiration = VALUES(expiration)`,
        [dcID, token, futureDate]
      )

      return token
    } 
    
export const handler = async (event) => {
  let result
  let code

  try {
    let username = event.DCUsername
    await CheckValidUsername(username)
    const [donationCenters] = await pool.promise().query(
      "SELECT * FROM donationCenters WHERE username=?", [username])

    let id = donationCenters[0].dcID

    const [tokens] = await pool.promise().query(
      "SELECT * FROM tokens WHERE dcID=?", [id])
    let newToken = await createNewToken(id)

    result = {"dcID": donationCenters[0].dcID,
              "token": newToken}
    code = 200
  } catch (error) {
    result = "SQL error:" + error
    code = 400
  }

  const response = {
    statusCode: code,
    body: result,
  };
  
  return response
}
