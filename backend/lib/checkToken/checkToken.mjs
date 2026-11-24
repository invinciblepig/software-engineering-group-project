import mysql from 'mysql2'

// define OUTSIDE so it closes automatically
const pool = mysql.createPool({
      host: 	process.env.RDS_HOST,
      user: 	process.env.RDS_USER,
      password: process.env.RDS_PASSWORD,
      database: process.env.RDS_DATABASE,
      dateStrings: true
  })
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
  
export const handler = async (event) => {
  let result
  let code

  try {
    const tokenSearchResults = await searchToken(event.token)
    const [dcIDResults] = await pool.promise().query(
      "SELECT * FROM donationCenters WHERE dcID=?", [tokenSearchResults])


    result = {"username": dcIDResults[0].username,
            "dcID": tokenSearchResults} 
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
